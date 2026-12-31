import { useState, useCallback, useMemo, useRef } from 'react';
import { t } from '../i18n';
import { matchesAllTerms } from '../utils/search';
import { DEBOUNCE_MS, MAX_TAGS } from '../constants/types';
import { countAtLimit } from '../utils/limits';
import { useDebouncedCallback } from './useDebouncedCallback';
import type { Tag } from '../database/types';

interface Options {
  tags: Tag[];
  onCreate: (name: string) => Promise<boolean>;
}

export function useTagSection({ tags, onCreate }: Options) {
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const creatingRef = useRef(false);
  const labels = t();

  const filteredTags = useMemo(() => tags.filter(tag =>
    matchesAllTerms(search, tag.name),
  ), [tags, search]);

  const checkDuplicate = useCallback((value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setError('');
      return;
    }
    const exists = tags.some(t => t.name.toLowerCase() === trimmed.toLowerCase());
    setError(exists ? labels.add_tag_error_duplicate : '');
  }, [tags, labels.add_tag_error_duplicate]);

  const debouncedCheck = useDebouncedCallback(checkDuplicate, DEBOUNCE_MS);

  const handleNameChange = (text: string) => {
    setNewTag(text);
    setError('');
    debouncedCheck(text);
  };

  const handleCreate = async () => {
    const name = newTag.trim();
    if (!name || error || creatingRef.current) return;
    if (tags.some(tag => tag.name.toLowerCase() === name.toLowerCase())) {
      setError(labels.add_tag_error_duplicate);
      return;
    }
    creatingRef.current = true;
    setCreating(true);
    try {
      const success = await onCreate(name);
      if (success) {
        setNewTag('');
        setError('');
        setModalVisible(false);
      }
    } finally {
      creatingRef.current = false;
      setCreating(false);
    }
  };

  const handleCancel = () => {
    setNewTag('');
    setError('');
    setModalVisible(false);
  };

  const toggleSearch = () => {
    if (showSearch) setSearch('');
    setShowSearch(!showSearch);
  };

  const clearSearch = () => {
    setSearch('');
    setShowSearch(false);
  };

  const openModal = () => setModalVisible(true);

  const isDisabled = !newTag.trim() || !!error || creating;
  const atTagLimit = countAtLimit(tags.length, MAX_TAGS);

  return {
    search,
    setSearch,
    showSearch,
    filteredTags,
    modalVisible,
    newTag,
    error,
    handleNameChange,
    handleCreate,
    handleCancel,
    toggleSearch,
    clearSearch,
    openModal,
    isDisabled,
    atTagLimit,
  };
}
