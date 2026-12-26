import { CaretDownGlyph } from '../../internal/glyphs';
import { Field } from '../field/field';

export type PickFieldProps = {
  label?: string;
  accessibilityLabel?: string;
  value: string;
  placeholder?: string;
  error?: string;
  readOnly?: boolean;
  onPress: () => void;
};

const START = { start: 0, end: 0 };

export function PickField({
  label,
  accessibilityLabel,
  value,
  placeholder,
  error,
  readOnly = false,
  onPress,
}: PickFieldProps) {
  return (
    <Field
      label={label}
      accessibilityLabel={accessibilityLabel}
      value={value}
      placeholder={placeholder}
      error={error}
      readOnly={readOnly}
      showSoftInputOnFocus={false}
      caretHidden
      selection={START}
      contextMenuHidden
      trailing={readOnly ? undefined : CaretDownGlyph}
      trailingLabel={`${label ?? accessibilityLabel ?? ''} 선택`.trim()}
      onTrailingPress={readOnly ? undefined : onPress}
      onPressIn={readOnly ? undefined : onPress}
    />
  );
}
