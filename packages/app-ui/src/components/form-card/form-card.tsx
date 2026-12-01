import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import {
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { FlushRowContext } from '../../internal/flush-row';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type FormCardProps = {
  title?: string;
  count?: number | string;
  aside?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export type FormRowProps = {
  label: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export type QuickChip = { label: string; onPress: () => void };

export type QuickChipsProps = {
  items: readonly QuickChip[];
  style?: StyleProp<ViewStyle>;
};

export type InlineFieldProps = Omit<TextInputProps, 'style'> & {
  ref?: Ref<ComponentRef<typeof TextInput>>;
  label: string;
  unit?: string;
  quick?: readonly QuickChip[];
  error?: string;
  style?: StyleProp<ViewStyle>;
};

const BOX_WIDTH = 112;
const BOX_HEIGHT = 40;
const CHIP = 30;
const EDGE = 1.5;

const useStyles = makeStyles((t) => ({
  card: {
    padding: t.space[4] + t.space[1] / 2,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[2],
    paddingBottom: t.space[1] + t.space[1] / 2,
  },
  heading: { flexShrink: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingVertical: t.space[2] + 1,
  },
  label: { flex: 1 },
  box: {
    minWidth: BOX_WIDTH,
    maxWidth: '60%',
    height: BOX_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: t.space[3] - EDGE,
    borderRadius: t.radius.lg - t.space[1] / 2,
    borderWidth: EDGE,
    borderColor: 'transparent',
    backgroundColor: t.colors.background,
  },
  focused: {
    borderColor: t.colors.primary,
    backgroundColor: t.colors.surface,
  },
  invalid: { borderColor: t.colors.danger },
  off: { opacity: t.opacity.disabled },
  input: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: t.space[8],
    paddingVertical: 0,
    paddingHorizontal: 0,
    textAlign: 'right',
    fontFamily: t.fontFamily,
    fontSize: t.typography.bodyLg.fontSize - 1,
    letterSpacing: t.typography.body.letterSpacing,
    fontWeight: '500',
    color: t.colors.title,
  },
  unit: {
    marginLeft: t.space[1] - 1,
    fontFamily: t.fontFamily,
    fontSize: t.typography.eyebrow.fontSize,
    lineHeight: t.typography.eyebrow.lineHeight,
    color: t.colors.faint,
  },
  quick: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: t.space[1] + t.space[1] / 2,
    paddingTop: t.space[1] / 2,
    paddingBottom: t.space[2],
  },
  chip: {
    height: CHIP,
    justifyContent: 'center',
    paddingHorizontal: t.space[3] - 1,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
  },
  chipLabel: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.eyebrow.fontSize,
    lineHeight: t.typography.eyebrow.lineHeight,
    fontWeight: '500',
    color: t.colors.mutedForeground,
  },
  error: { alignSelf: 'flex-end', paddingBottom: t.space[1] },
}));

export function FormCard({
  title,
  count,
  aside,
  children,
  style,
}: FormCardProps) {
  const s = useStyles();
  return (
    <View style={[s.card, style]}>
      {title || aside ? (
        <View style={s.head}>
          {title ? (
            <Text
              weight="semibold"
              accessibilityRole="header"
              style={s.heading}
            >
              {title}
              {count !== undefined ? (
                <Text weight="semibold" tone="primary">{` ${count}`}</Text>
              ) : null}
            </Text>
          ) : (
            <View />
          )}
          {aside}
        </View>
      ) : null}
      <FlushRowContext.Provider value>{children}</FlushRowContext.Provider>
    </View>
  );
}

export function FormRow({ label, children, style }: FormRowProps) {
  const s = useStyles();
  return (
    <View style={[s.row, style]}>
      <Text numberOfLines={2} style={s.label}>
        {label}
      </Text>
      {children}
    </View>
  );
}

export function QuickChips({ items, style }: QuickChipsProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.quick, style]}>
      {items.map((item) => (
        <PressableBase
          key={item.label}
          onPress={item.onPress}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          feedback="small"
          touchHeight={t.minTouchSize}
          style={s.chip}
        >
          <Text maxFontSizeMultiplier={t.maxFontScale} style={s.chipLabel}>
            {item.label}
          </Text>
        </PressableBase>
      ))}
    </View>
  );
}

export function InlineField({
  ref,
  label,
  unit,
  quick,
  error,
  style,
  editable = true,
  keyboardType = 'number-pad',
  onFocus,
  onBlur,
  accessibilityLabel,
  ...input
}: InlineFieldProps) {
  const t = useTheme();
  const s = useStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View style={style}>
      <FormRow label={label}>
        <View
          testID="inline-field-box"
          style={[
            s.box,
            focused && s.focused,
            !!error && s.invalid,
            !editable && s.off,
          ]}
        >
          <TextInput
            ref={ref}
            placeholderTextColor={t.colors.faint}
            selectionColor={t.colors.primary}
            cursorColor={t.colors.primary}
            maxFontSizeMultiplier={t.maxFontScale}
            accessibilityLabel={accessibilityLabel ?? label}
            accessibilityHint={error}
            keyboardType={keyboardType}
            editable={editable}
            {...input}
            style={s.input}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
          />
          {unit && input.value ? (
            <Text maxFontSizeMultiplier={t.maxFontScale} style={s.unit}>
              {unit}
            </Text>
          ) : null}
        </View>
      </FormRow>
      {error ? (
        <Text
          variant="label"
          tone="danger"
          accessibilityLiveRegion="polite"
          style={s.error}
        >
          {error}
        </Text>
      ) : null}
      {focused && quick?.length ? <QuickChips items={quick} /> : null}
    </View>
  );
}
