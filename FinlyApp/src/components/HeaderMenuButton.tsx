import { memo } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { tFor } from '../i18n';
import DrawerMenuButton from './DrawerMenuButton';

/**
 * The drawer hamburger rendered in stack headers. It reads the language from the
 * config (not the module-level `t()`) so a runtime language switch relabels it.
 */
export default memo(function HeaderMenuButton() {
  const language = useLanguage();
  return <DrawerMenuButton accessibilityLabel={tFor(language).home_open_menu} />;
});
