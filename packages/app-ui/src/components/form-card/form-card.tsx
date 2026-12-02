import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useRef,
  useState,
  type ComponentRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import {
  FlushRowContext,
  GroupRowContext,
  RowEdgeContext,
  type RowEdge,
} from '../../internal/flush-row';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { CloseGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { Text } from '../text/text';
import { TextActions } from '../text-actions/text-actions';

export type FormCardProps = {
  title?: string;
  count?: number | string;
  aside?: ReactNode;
  divided?: boolean;
  fill?: 'surface' | 'background';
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

export type InlineFieldVariant = 'box' | 'plain';

export type InlineFieldProps = Omit<TextInputProps, 'style'> & {
  ref?: Ref<ComponentRef<typeof TextInput>>;
  label: string;
  unit?: string;
  variant?: InlineFieldVariant;
  quick?: readonly QuickChip[];
  onClear?: () => void;
  clearLabel?: string;
  error?: string;
  style?: StyleProp<ViewStyle>;
};

const BOX_WIDTH = 112;
const BOX_HEIGHT = 40;
const EDGE = 1.5;
const CARD_Y = 18;
const CARD_X = 18;
const HEAD_TOP = 14;
const PLAIN_ROW = 56;
const PLAIN_MIN = 64;
const UNIT_GAP = 3;

const useStyles = makeStyles((t) => ({
  card: {
    paddingHorizontal: CARD_X,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  sunken: { backgroundColor: t.colors.background },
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
    fontWeight: t.weight.regular,
    color: t.colors.title,
  },
  unit: { marginLeft: t.space[1] - 1 },
  clear: { marginLeft: t.space[2] },
  quick: {
    paddingTop: t.space[1],
    paddingBottom: t.space[3],
  },
  error: { alignSelf: 'flex-end', paddingBottom: t.space[1] },
  line: {
    height: 1,
    marginHorizontal: -CARD_X,
    backgroundColor: t.colors.muted,
  },
  plainRow: { minHeight: PLAIN_ROW },
  plainBox: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: PLAIN_MIN,
    maxWidth: '60%',
    minHeight: t.minTouchSize,
  },
  plainInput: {
    flexGrow: 1,
    flexShrink: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
    textAlign: 'right',
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    fontWeight: t.weight.regular,
    color: t.colors.title,
  },
  plainFocused: { color: t.colors.primary },
  plainInvalid: { color: t.colors.danger },
  plainUnit: { marginLeft: UNIT_GAP },
}));

type Slot = { rows: number; skips: number; inset: number };

const NO_SLOT: Slot = { rows: 0, skips: 0, inset: 0 };

function useSlots() {
  const [slots, setSlots] = useState<Record<string, Slot>>({});
  const marks = useRef<Record<string, RowEdge>>({});
  const mark = useCallback((key: string) => {
    marks.current[key] ??= (inset) => {
      const change = (by: number) =>
        setSlots((all) => {
          const slot = all[key] ?? NO_SLOT;
          return {
            ...all,
            [key]:
              inset === null
                ? { ...slot, skips: slot.skips + by }
                : { ...slot, rows: slot.rows + by, inset },
          };
        });
      change(1);
      return () => change(-1);
    };
    return marks.current[key];
  }, []);
  return { slots, mark };
}

function flatten(
  children: ReactNode,
  prefix = ''
): { key: string; node: ReactNode }[] {
  return Children.toArray(children).flatMap((child, i) => {
    const key = `${prefix}${isValidElement(child) && child.key !== null ? child.key : i}`;
    return isValidElement(child) && child.type === Fragment
      ? flatten(
          (child as ReactElement<{ children?: ReactNode }>).props.children,
          `${key}/`
        )
      : [{ key, node: child }];
  });
}

export function FormCard({
  title,
  count,
  aside,
  divided = false,
  fill = 'surface',
  children,
  style,
}: FormCardProps) {
  const s = useStyles();
  const { slots, mark } = useSlots();
  const items = flatten(children);
  const shown = items.filter((item) => {
    const slot = slots[item.key];
    return !slot || slot.rows > 0 || slot.skips === 0;
  });
  const edgeOf = (key: string | undefined) => {
    const slot = key ? slots[key] : undefined;
    return slot?.rows === 1 ? slot.inset : null;
  };
  const top = edgeOf(shown[0]?.key);
  const bottom = edgeOf(shown[shown.length - 1]?.key);
  const head = !!(title || aside);
  const paddingTop = head
    ? top === null && !divided
      ? CARD_Y
      : HEAD_TOP
    : divided
      ? 0
      : (top ?? CARD_Y);
  const paddingBottom = divided ? 0 : (bottom ?? CARD_Y);
  const firstShown = shown[0]?.key;
  const shownKeys = new Set(shown.map((item) => item.key));
  return (
    <View
      style={[
        s.card,
        fill === 'background' && s.sunken,
        { paddingTop, paddingBottom },
        style,
      ]}
    >
      {head ? (
        <View style={s.head}>
          {title ? (
            <Text weight="medium" accessibilityRole="header" style={s.heading}>
              {title}
              {count !== undefined ? (
                <Text weight="medium" tone="primary">{` ${count}`}</Text>
              ) : null}
            </Text>
          ) : (
            <View />
          )}
          {aside}
        </View>
      ) : null}
      <FlushRowContext.Provider value>
        <GroupRowContext.Provider value={divided}>
          {items.map((item) => (
            <RowEdgeContext.Provider key={item.key} value={mark(item.key)}>
              {divided &&
              shownKeys.has(item.key) &&
              (item.key !== firstShown || head) ? (
                <View style={s.line} />
              ) : null}
              {item.node}
            </RowEdgeContext.Provider>
          ))}
        </GroupRowContext.Provider>
      </FlushRowContext.Provider>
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

function ClearButton({
  shown,
  label,
  onPress,
}: {
  shown: boolean;
  label: string;
  onPress?: () => void;
}) {
  const t = useTheme();
  const s = useStyles();
  if (!onPress || !shown) return null;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={label}
      touchHeight={t.iconSize.md}
      hitSlop={t.space[3]}
      onPress={onPress}
      style={s.clear}
    >
      <CloseGlyph color={t.icon.default} size={t.iconSize.sm} />
    </PressableBase>
  );
}

function PlainField({
  ref,
  label,
  unit,
  onClear,
  clearLabel = '지우기',
  error,
  style,
  editable = true,
  keyboardType = 'number-pad',
  onFocus,
  onBlur,
  accessibilityLabel,
  ...input
}: Omit<InlineFieldProps, 'quick' | 'variant'>) {
  const t = useTheme();
  const s = useStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View style={style}>
      <View style={[s.row, s.plainRow]}>
        <Text numberOfLines={2} tone="title" style={s.label}>
          {label}
        </Text>
        <View
          testID="inline-field-box"
          style={[s.plainBox, !editable && s.off]}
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
            style={[
              s.plainInput,
              focused && s.plainFocused,
              !!error && s.plainInvalid,
            ]}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
          />
          {unit ? (
            <Text tone="muted" style={s.plainUnit}>
              {unit}
            </Text>
          ) : null}
          <ClearButton
            shown={!!input.value && editable}
            label={clearLabel}
            onPress={onClear}
          />
        </View>
      </View>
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
    </View>
  );
}

export function QuickChips({ items, style }: QuickChipsProps) {
  const s = useStyles();
  return <TextActions align="end" items={items} style={[s.quick, style]} />;
}

export function InlineField({
  variant = 'box',
  quick,
  ...props
}: InlineFieldProps) {
  if (variant === 'plain') return <PlainField {...props} />;
  return <BoxField {...props} quick={quick} />;
}

function BoxField({
  ref,
  label,
  unit,
  quick,
  onClear,
  clearLabel = '지우기',
  error,
  style,
  editable = true,
  keyboardType = 'number-pad',
  onFocus,
  onBlur,
  accessibilityLabel,
  ...input
}: Omit<InlineFieldProps, 'variant'>) {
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
            <Text variant="eyebrow" tone="muted" style={s.unit}>
              {unit}
            </Text>
          ) : null}
          <ClearButton
            shown={!!input.value && editable}
            label={clearLabel}
            onPress={onClear}
          />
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
