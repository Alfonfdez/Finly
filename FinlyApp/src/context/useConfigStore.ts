import { useEffect, useRef, useState, useCallback } from 'react';
import { configRepository } from '../database';
import { setLanguage } from '../i18n';
import { ERROR_PREFIXES, logError, showErrorAlert } from '../utils/errors';
import { DEFAULT_CONFIG } from '../database/configDefaults';
import { type Config } from '../database/types';

export interface UpdateConfigOptions {
  /** Show the generic save-failure alert. Defaults to true. */
  notifyOnError?: boolean;
}

export function useConfigStore() {
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);
  const configRef = useRef<Config>(DEFAULT_CONFIG);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const updateSeq = useRef(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const loaded = await configRepository.get();
        if (!active) return;
        configRef.current = loaded;
        setConfig(loaded);
        setLanguage(loaded.language);
      } catch (error) {
        if (!active) return;
        logError(ERROR_PREFIXES.configLoad, error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const updateConfig = useCallback(async (partial: Partial<Config>, options: UpdateConfigOptions = {}) => {
    const notifyOnError = options.notifyOnError ?? true;
    const seq = ++updateSeq.current;
    const previous = configRef.current;
    const updated = { ...previous, ...partial };
    configRef.current = updated;
    if (partial.language) setLanguage(partial.language);
    setConfig(updated);

    // Serialize saves so a slow earlier write cannot land after a newer one.
    const save = saveQueue.current.then(() => configRepository.save(partial));
    saveQueue.current = save.catch(() => {});

    const rollbackFailedFields = () => {
      // Roll back only fields that still hold this update's optimistic value,
      // preserving any newer updates.
      const rolledBack = { ...configRef.current };
      for (const key of Object.keys(partial) as (keyof Config)[]) {
        if (rolledBack[key] === updated[key]) {
          (rolledBack as Record<string, unknown>)[key] = previous[key];
        }
      }
      configRef.current = rolledBack;
      setConfig(rolledBack);
      setLanguage(rolledBack.language);
    };

    try {
      await save;
      return true;
    } catch (error) {
      logError(ERROR_PREFIXES.configSave, error);
      // A failed write may belong to an older update while a newer one is still
      // queued. Wait for the queue, then trust the DB instead of leaving an
      // optimistic value that was never persisted.
      await saveQueue.current.catch(() => {});
      if (seq !== updateSeq.current) {
        // A newer update owns the recovery now; reloading here could overwrite
        // its optimistic value with an older snapshot, but this update's failed
        // fields still need to be rolled back.
        rollbackFailedFields();
        if (notifyOnError) showErrorAlert();
        return false;
      }
      try {
        const persisted = await configRepository.get();
        configRef.current = persisted;
        setConfig(persisted);
        setLanguage(persisted.language);
      } catch (reloadError) {
        logError(ERROR_PREFIXES.configLoad, reloadError);
        rollbackFailedFields();
      }
      if (notifyOnError) showErrorAlert();
      return false;
    }
  }, []);

  return { config, loading, updateConfig };
}
