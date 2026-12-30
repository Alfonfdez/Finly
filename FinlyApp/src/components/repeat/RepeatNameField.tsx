import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { t } from '../../i18n';
import { REPEAT_NAME_MAX_LENGTH, type RecurringNameError } from '../../constants/types';
import { TEST_IDS } from '../../constants/testIds';
import CharCounter from '../form/CharCounter';
import { BUTTON_BORDER_RADIUS, BORDER_WIDTH } from '../componentStyles';
import { FONT_SIZES } from '../../constants/fontSizes';
import { SPACING } from '../../constants/spacing';
import { FONT_WEIGHTS } from '../../constants/fontWeights';

interface Props {
  name: string;
  onChangeName: (value: string) => void;
  /** Type-aware example shown while the name is empty. */
  namePlaceholder?: string;
  nameError: RecurringNameError | null;
  onFocus?: () => void;
  onBlur?: () => void;
}

export default function RepeatNameField({
  name,
  onChangeName,
  namePlaceholder,
  nameError,
  onFocus,
  onBlur,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();

  return (
    <>
      <View style={styles.nameLabelRow}>
        <Text style={[styles.firstLabel, { color: c.textSecondary, fontSize: fs(FONT_SIZES.small) }]}>
          {labels.repeat_name}
        </Text>
        <CharCounter value={name.length} maxLength={REPEAT_NAME_MAX_LENGTH} />
      </View>
      <TextInput
        testID={TEST_IDS.repeatName}
        style={[
          styles.nameInput,
          { backgroundColor: c.background, borderColor: nameError ? c.red : c.border, color: c.text, fontSize: fs(FONT_SIZES.body) },
        ]}
        placeholder={namePlaceholder ?? labels.repeat_name_placeholder_expense}
        placeholderTextColor={c.textSecondary}
        value={name}
        onChangeText={onChangeName}
        onFocus={onFocus}
        onBlur={onBlur}
        // A name already longer than the limit (legacy/imported data) stays intact:
        // it can only be shortened, and the counter flags it in red.
        maxLength={Math.max(REPEAT_NAME_MAX_LENGTH, name.length)}
        accessibilityLabel={labels.repeat_name}
      />
    </>
  );
}

const styles = StyleSheet.create({
  nameLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  firstLabel: {
    fontWeight: FONT_WEIGHTS.medium,
  },
  nameInput: {
    borderWidth: BORDER_WIDTH.hairline,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.smMid,
    marginTop: SPACING.sm,
    fontWeight: FONT_WEIGHTS.medium,
  },
});
