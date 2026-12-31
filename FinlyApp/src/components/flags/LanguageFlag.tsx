import type { ComponentType } from 'react';
import { Text } from 'react-native';
import { LANGUAGES, type Language } from '../../utils/language';
import { isWeb } from '../../utils/platform';
import { ICON_SIZES } from '../../constants/icons';
import {
  BasqueFlag,
  FranceFlagWeb,
  GalicianFlag,
  GermanyFlagWeb,
  ItalyFlagWeb,
  PortugalFlagWeb,
  SenyeraIcon,
  SpainFlagWeb,
  UKFlagWeb,
} from './FlagGlyphs';

const SVG_FLAGS: Record<Language, ComponentType<{ size?: number }>> = {
  [LANGUAGES.en]: UKFlagWeb,
  [LANGUAGES.es]: SpainFlagWeb,
  [LANGUAGES.ca]: SenyeraIcon,
  [LANGUAGES.gl]: GalicianFlag,
  [LANGUAGES.eu]: BasqueFlag,
  [LANGUAGES.fr]: FranceFlagWeb,
  [LANGUAGES.de]: GermanyFlagWeb,
  [LANGUAGES.pt]: PortugalFlagWeb,
  [LANGUAGES.it]: ItalyFlagWeb,
};

const FLAG_EMOJI: Partial<Record<Language, string>> = {
  [LANGUAGES.en]: '\u{1F1EC}\u{1F1E7}',
  [LANGUAGES.es]: '\u{1F1EA}\u{1F1F8}',
  [LANGUAGES.fr]: '\u{1F1EB}\u{1F1F7}',
  [LANGUAGES.de]: '\u{1F1E9}\u{1F1EA}',
  [LANGUAGES.pt]: '\u{1F1F5}\u{1F1F9}',
  [LANGUAGES.it]: '\u{1F1EE}\u{1F1F9}',
};

interface Props {
  code: Language;
  size?: number;
}

/** Language flag: SVG on web and for ca/gl/eu; native emoji for the rest. */
export default function LanguageFlag({ code, size = ICON_SIZES.body }: Props) {
  if (isWeb || code === LANGUAGES.ca || code === LANGUAGES.gl || code === LANGUAGES.eu) {
    const Flag = SVG_FLAGS[code];
    return <Flag size={size} />;
  }
  return <Text style={{ fontSize: size }}>{FLAG_EMOJI[code] ?? ''}</Text>;
}
