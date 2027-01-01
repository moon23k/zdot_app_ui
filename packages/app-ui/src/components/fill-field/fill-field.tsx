import { useState, type ComponentRef, type Ref } from 'react';
import {
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type FillFieldProps = Omit<TextInputProps, 'style'> & {
  ref?: Ref<ComponentRef<typeof TextInput>>;
  label?: string;
  lines?: number;
  editing?: boolean;
  style?: StyleProp<ViewStyle>;
};

const EDGE = 1.5;
const LABEL = 64;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.controlSize.lg,
    paddingHorizontal: t.space[4] - EDGE,
    borderRadius: t.radius.xl,
    borderWidth: EDGE,
    borderColor: 'transparent',
    backgroundColor: t.colors.recess,
    boxShadow: t.shadow.softIn,
  },
  multi: {
    alignItems: 'flex-start',
    paddingVertical: t.space[3] - EDGE,
  },
  on: { borderColor: t.colors.primary, backgroundColor: t.colors.surface },
  label: { minWidth: LABEL },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 0,
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    lineHeight: t.typography.body.lineHeight,
    color: t.colors.foreground,
  },
  top: { textAlignVertical: 'top' },
}));

export function FillField({
  ref,
  label,
  lines,
  editing,
  style,
  onFocus,
  onBlur,
  ...input
}: FillFieldProps) {
  const t = useTheme();
  const s = useStyles();
  const [focused, setFocused] = useState(false);
  const multi = !!lines && lines > 1;
  const on = editing ?? focused;
  return (
    <View style={[s.root, multi && s.multi, on && s.on, style]}>
      {label ? (
        <Text variant="label" tone="muted" style={s.label}>
          {label}
        </Text>
      ) : null}
      <TextInput
        ref={ref}
        accessibilityLabel={input.accessibilityLabel ?? label}
        placeholderTextColor={t.colors.secondaryForeground}
        maxFontSizeMultiplier={t.maxFontScale}
        multiline={multi}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        {...input}
        style={[
          s.input,
          multi && s.top,
          multi && {
            minHeight: t.typography.body.lineHeight * (lines ?? 1),
          },
        ]}
      />
    </View>
  );
}
