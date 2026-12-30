import { forwardRef } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { t } from '../i18n';
import { MAX_COMMENT_LENGTH } from '../constants/types';
import CharCounter from './form/CharCounter';
import FormSectionHeader from './form/FormSectionHeader';
import { CONTROL_BORDER_RADIUS } from './componentStyles';
import CommentSuggestionsPanel from './comments/CommentSuggestionsPanel';
import { useCommentSuggestions } from '../hooks/useCommentSuggestions';
import { ICONS } from '../constants/icons';
import { FONT_SIZES } from '../constants/fontSizes';
import { SPACING } from '../constants/spacing';

interface Props {
  comment: string;
  onChange: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

const CommentInput = forwardRef<TextInput, Props>(({ comment, onChange, onFocus, onBlur }, ref) => {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = t();
  const {
    suggestions,
    setInputRef,
    handleFocus,
    handleBlur,
    handleSelectSuggestion,
    handleSuggestionPressIn,
    handleSuggestionPressOut,
    webSuggestionPressProps,
  } = useCommentSuggestions({ comment, onChange, onFocus, onBlur, ref });

  return (
    <View style={styles.container}>
      <FormSectionHeader
        title={labels.add_comment}
        icon={ICONS.comments}
        right={<CharCounter value={comment.length} maxLength={MAX_COMMENT_LENGTH} />}
      />
      <CommentSuggestionsPanel
        suggestions={suggestions}
        onSelect={handleSelectSuggestion}
        onPressIn={handleSuggestionPressIn}
        onPressOut={handleSuggestionPressOut}
        webPressProps={webSuggestionPressProps}
      />
      <TextInput
        ref={setInputRef}
        style={[styles.input, { backgroundColor: c.surface, color: c.text, fontSize: fs(FONT_SIZES.body) }]}
        placeholder={labels.add_comment}
        placeholderTextColor={c.textSecondary}
        value={comment}
        onChangeText={onChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        multiline
        maxLength={Math.max(MAX_COMMENT_LENGTH, comment.length)}
        textAlignVertical="top"
        accessibilityLabel={labels.a11y_comment}
      />
    </View>
  );
});

export default CommentInput;

CommentInput.displayName = 'CommentInput';
const INPUT_MIN_HEIGHT = 80;

const styles = StyleSheet.create({
  container: {},
  input: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.smMid,
    borderRadius: CONTROL_BORDER_RADIUS,
    minHeight: INPUT_MIN_HEIGHT,
  },
});
