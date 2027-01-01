import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type Ref,
} from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { FieldLabel, OPTIONAL_LABEL } from '../../internal/field-label';
import { AlertGlyph, CheckGlyph } from '../../internal/glyphs';
import { PopCheck } from '../../internal/pop-check';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { useShake, useSwitch } from '../../internal/motion';
import { OverlayShown } from '../../internal/overlay';
import { PressableBase } from '../../internal/pressable-base';
import { useReducedMotion } from '../../internal/use-reduced-motion';
import { useTheme } from '../../theme/theme-provider';
import { useEdge } from '../../internal/edge';
import { apart, lead } from '../../theme/rhythm';
import { makeStyles } from '../../utils/styles';
import { haptic } from '../../internal/haptics';
import { Text } from '../text/text';

export type FieldSubmit = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export type FieldProps = Omit<TextInputProps, 'style'> & {
  ref?: Ref<ComponentRef<typeof TextInput>>;
  label?: string;
  readOnly?: boolean;
  error?: string;
  state?: string;
  warning?: string;
  leading?: IconSlot;
  trailing?: IconSlot;
  onTrailingPress?: () => void;
  trailingLabel?: string;
  submit?: FieldSubmit;
  unit?: string;
  unitAlign?: 'end' | 'start';
  valid?: boolean;
  showCount?: boolean;
  required?: boolean;
  optional?: boolean;
  style?: StyleProp<ViewStyle>;
};

const RECESS_HEIGHT = 50;

const useStyles = makeStyles((t) => ({
  labeled: { marginTop: apart(t, t.layout.visible.control, 'body') },
  below: { marginTop: apart(t, t.layout.visible.control, undefined, 'label') },
  frame: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    height: t.controlSize.lg,
    paddingHorizontal: t.space[4],
    borderRadius: t.radius.xl,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: t.colors.recess,
    boxShadow: t.shadow.softIn,
  },
  raised: {
    borderColor: 'transparent',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
    boxShadow: t.shadow.softIn,
  },
  multi: {
    height: 'auto',
    minHeight: t.controlSize.lg * 3,
    alignItems: 'flex-start',
    paddingVertical: t.space[3],
  },
  multiInput: { textAlignVertical: 'top' },
  unitInput: { textAlign: 'right' },
  focused: {
    borderColor: t.colors.primary,
  },
  raisedFocused: {
    borderColor: t.colors.primary,
    boxShadow: t.shadow.softIn,
  },
  recess: {
    height: RECESS_HEIGHT,
    borderRadius: t.radius.full,
    borderColor: 'transparent',
    backgroundColor: t.colors.recess,
  },
  recessFocused: {
    borderColor: t.colors.primary,
    backgroundColor: t.colors.raised,
  },
  invalid: { borderColor: t.colors.danger },
  disabled: { opacity: t.opacity.disabled, backgroundColor: t.colors.muted },
  readOnly: { borderColor: t.colors.muted, backgroundColor: t.colors.muted },
  input: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    paddingVertical: 0,
    fontFamily: t.fontFamily,
    fontSize: t.typography.bodyLg.fontSize,
    letterSpacing: t.typography.bodyLg.letterSpacing,
    color: t.colors.foreground,
  },
  note: { paddingLeft: t.space[1] },
  warned: { borderColor: t.colors.warningText },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space[1],
    paddingLeft: t.space[1],
  },
  grow: { flex: 1 },
  submit: {
    width: t.buttonSize.sm,
    height: t.buttonSize.sm,
    marginRight: -t.space[2],
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitOn: { backgroundColor: t.colors.primary },
  submitOff: { backgroundColor: t.colors.disabledSurface },
}));

const RETRIES = 3;
const REQUIRED_LABEL = '필수';

export function Field(props: FieldProps) {
  return <FieldBase {...props} />;
}

export function FieldBase({
  raised = false,
  recess = false,
  label,
  readOnly = false,
  error,
  state,
  warning,
  leading,
  trailing,
  onTrailingPress,
  trailingLabel,
  submit,
  unit,
  unitAlign = 'end',
  valid,
  showCount = false,
  required = false,
  optional = false,
  style,
  editable = true,
  onFocus,
  onBlur,
  ref,
  autoFocus,
  ...input
}: FieldProps & { raised?: boolean; recess?: boolean }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const s = useStyles();
  const [focused, setFocused] = useState(false);
  const icon = { color: t.icon.default, size: t.iconSize.md };
  const warn = error ? undefined : warning;
  const note = error ?? warn ?? state;
  const thick = useSwitch(!!error || !!warn, 'press');
  const ring = useSwitch(focused, 'short');
  const shake = useShake(error);
  useEffect(() => {
    if (error) haptic('error');
  }, [error]);
  const shown = useContext(OverlayShown);
  const own = useRef<ComponentRef<typeof TextInput> | null>(null);
  const quiet = useRef(false);
  const retryAfter = t.motion.duration.long;
  useEffect(() => {
    const node = own.current;
    if (!autoFocus || !shown || !node) return;
    node.focus();
    if (Platform.OS !== 'android') return;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      quiet.current = false;
      if (Keyboard.isVisible() || !node.isFocused() || tries >= RETRIES) return;
      tries += 1;
      quiet.current = true;
      node.blur();
      node.focus();
      timer = setTimeout(check, retryAfter);
    };
    timer = setTimeout(check, retryAfter);
    const seen = Keyboard.addListener('keyboardDidShow', () =>
      clearTimeout(timer)
    );
    return () => {
      clearTimeout(timer);
      seen.remove();
    };
  }, [autoFocus, shown, retryAfter]);
  const attach = (node: ComponentRef<typeof TextInput> | null) => {
    own.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };
  const inset = t.space[4];
  const hairline = t.lineWidth.hairline;
  const edge = useAnimatedStyle(() => ({
    borderWidth: hairline + Math.max(thick.value, ring.value * 0.5),
    paddingHorizontal: inset - Math.max(thick.value, ring.value / 2),
    transform: [{ translateX: shake.value }],
  }));

  const labeled = !!label || (showCount && input.maxLength !== undefined);
  const noted = !!(error || warn || state);
  useEdge(labeled ? lead(t, 'body') : 0, noted ? lead(t, 'label') : 0, 'field');

  return (
    <Animated.View
      layout={LinearTransition.duration(t.motion.duration.press)}
      style={style}
    >
      <FieldLabel
        label={label}
        count={
          showCount && input.maxLength !== undefined
            ? `${(input.value ?? '').length}/${input.maxLength}`
            : undefined
        }
        error={!!error}
        required={required}
        optional={optional}
      />
      <Animated.View
        style={[
          s.frame,
          labeled && s.labeled,
          input.multiline && s.multi,
          raised && s.raised,
          recess && s.recess,
          focused &&
            (recess ? s.recessFocused : raised ? s.raisedFocused : s.focused),
          !!error && s.invalid,
          !!warn && s.warned,
          readOnly ? s.readOnly : !editable && s.disabled,
          edge,
        ]}
      >
        {leading ? renderIcon(leading, icon) : null}
        <TextInput
          placeholderTextColor={t.colors.secondaryForeground}
          selectionColor={t.colors.primary}
          cursorColor={t.colors.primary}
          maxFontSizeMultiplier={t.maxFontScale}
          accessibilityLabel={
            label && required
              ? `${label}, ${REQUIRED_LABEL}`
              : label && optional
                ? `${label}, ${OPTIONAL_LABEL}`
                : label
          }
          accessibilityHint={note}
          {...input}
          ref={attach}
          autoFocus={autoFocus && shown !== false}
          editable={editable && !readOnly}
          style={[
            s.input,
            input.multiline && s.multiInput,
            !!unit && unitAlign === 'end' && s.unitInput,
          ]}
          onFocus={(e) => {
            setFocused(true);
            if (quiet.current) {
              quiet.current = false;
              return;
            }
            onFocus?.(e);
          }}
          onBlur={(e) => {
            if (quiet.current) return;
            setFocused(false);
            onBlur?.(e);
          }}
        />
        {unit && unitAlign === 'end' ? (
          <Text variant="bodyLg" tone="muted">
            {unit}
          </Text>
        ) : null}
        {valid !== undefined && !error ? (
          <PopCheck on={valid} size={t.iconSize.md} />
        ) : null}
        {trailing && onTrailingPress ? (
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={trailingLabel}
            hitSlop={(t.minTouchSize - t.iconSize.md) / 2}
            onPress={onTrailingPress}
          >
            {renderIcon(trailing, icon)}
          </PressableBase>
        ) : error ? (
          <AlertGlyph
            filled
            color={t.colors.danger}
            onColor={t.colors.dangerForeground}
            size={t.iconSize.md}
          />
        ) : trailing ? (
          renderIcon(trailing, icon)
        ) : unit && unitAlign === 'start' ? (
          <Text variant="body" tone="muted">
            {unit}
          </Text>
        ) : null}
        {submit ? (
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={submit.label}
            accessibilityState={{
              disabled: !!submit.disabled || !!submit.loading,
              busy: !!submit.loading,
            }}
            disabled={!!submit.disabled || !!submit.loading}
            disabledStyle={{}}
            feedback="small"
            onPress={submit.onPress}
            style={[
              s.submit,
              submit.disabled && !submit.loading ? s.submitOff : s.submitOn,
            ]}
          >
            {submit.loading ? (
              <ActivityIndicator color={t.colors.primaryForeground} />
            ) : (
              <CheckGlyph
                color={
                  submit.disabled
                    ? t.colors.disabledForeground
                    : t.colors.primaryForeground
                }
                size={t.iconSize.md}
              />
            )}
          </PressableBase>
        ) : null}
      </Animated.View>
      {error ? (
        <Animated.View
          entering={
            reduced ? undefined : FadeIn.duration(t.motion.duration.press)
          }
          style={s.below}
        >
          <Text
            variant="label"
            tone="danger"
            accessibilityLiveRegion="polite"
            style={s.note}
          >
            {error}
          </Text>
        </Animated.View>
      ) : warn ? (
        <View style={[s.noteRow, s.below]}>
          <AlertGlyph
            filled
            color={t.colors.warningText}
            onColor={t.colors.background}
            size={t.iconSize.sm}
          />
          <Text variant="label" accessibilityLiveRegion="polite" style={s.grow}>
            {warn}
          </Text>
        </View>
      ) : state ? (
        <Text variant="label" tone="muted" style={[s.note, s.below]}>
          {state}
        </Text>
      ) : null}
    </Animated.View>
  );
}
