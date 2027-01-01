import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type Ref,
} from 'react';
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  TextInput,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { creditText } from '../../components/credit/credit';
import { IconButton } from '../../components/icon-button/icon-button';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import {
  CaretDownGlyph,
  CloseGlyph,
  ImagesGlyph,
  PlusGlyph,
  WandGlyph,
} from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { RetryGlyph } from '../../internal/retry-glyph';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { ArrowUpGlyph } from '../detail-studio/studio-glyphs';
import { imageSource } from '../image-tile-grid/image-tile-grid';

export type PromptBarAttachment = {
  key: string;
  label: string;
  uri?: string | null;
  source?: ImageSourcePropType;
  onRemove?: () => void;
};

export type PromptBarRatio = {
  label: string;
  value: number;
  onPress: () => void;
  open?: boolean;
  title?: string;
};

export type PromptBarCount = {
  label: string;
  onPress: () => void;
  open?: boolean;
  title?: string;
};

export type PromptBarHandle = { focus: () => void; blur: () => void };

export type PromptBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  ref?: Ref<PromptBarHandle>;
  placeholder?: string;
  inputLabel?: string;
  attachments?: readonly PromptBarAttachment[];
  onAttach?: () => void;
  attachLabel?: string;
  removeLabel?: string;
  ratio?: PromptBarRatio;
  count?: PromptBarCount;
  look?: PromptBarCount;
  cost?: number | null;
  again?: boolean;
  ready?: boolean;
  sendLabel?: string;
  disabled?: boolean;
  loading?: boolean;
  maxLength?: number;
  autoFocus?: boolean;
  onFocusChange?: (focused: boolean) => void;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
};

const REST_LINES = 3;
const TYPING_LINES = 6;

const useStyles = makeStyles((t) => ({
  root: { paddingHorizontal: t.space[3], paddingTop: t.space[2] },
  card: {
    gap: t.space[3],
    padding: t.space[3],
    paddingLeft: t.space[4],
    borderRadius: t.radius.xl,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  focused: { borderColor: t.colors.primary },
  input: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    lineHeight: t.typography.body.lineHeight,
    letterSpacing: t.typography.body.letterSpacing,
    color: t.colors.title,
    textAlignVertical: 'top',
  },
  hidden: { opacity: 0 },
  clamp: { position: 'absolute', top: 0, left: 0, right: 0 },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
  },
  thumb: { width: t.space[10], height: t.space[10] },
  remove: {
    position: 'absolute',
    top: -t.space[1] - t.space[1] / 2,
    right: -t.space[1] - t.space[1] / 2,
    width: t.space[5],
    height: t.space[5],
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  pills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingBottom: t.space[2],
  },
  pillRow: { alignItems: 'center', gap: t.space[1] },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: t.buttonSize.sm,
    paddingHorizontal: t.space[2],
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  pillOn: { borderColor: t.colors.primary },
  shape: {
    borderWidth: t.lineWidth.focus,
    borderRadius: t.radius.sm / 2,
  },
  grow: { flex: 1 },
  cost: { flexShrink: 0 },
  send: {
    width: t.space[10],
    height: t.space[10],
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ready: { backgroundColor: t.colors.primary },
  rest: { backgroundColor: t.colors.disabledSurface },
}));

function RatioShape({ ratio, color }: { ratio: number; color: string }) {
  const t = useTheme();
  const s = useStyles();
  const long = t.space[3] + t.space[1] / 2;
  const size =
    ratio >= 1
      ? { width: long, height: long / ratio }
      : { width: long * ratio, height: long };
  return <View style={[s.shape, size, { borderColor: color }]} />;
}

function Pill({
  label,
  title,
  icon,
  open,
  disabled,
  onPress,
}: {
  label: string;
  title: string;
  icon: ReactNode;
  open?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      onPress={onPress}
      disabled={disabled}
      feedback="small"
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${label}`}
      accessibilityState={{ expanded: !!open }}
      style={[s.pill, open && s.pillOn]}
    >
      {icon}
      <Text variant="eyebrow" tone={open ? 'primary' : 'title'}>
        {label}
      </Text>
      <CaretDownGlyph
        color={open ? t.colors.primary : t.icon.muted}
        size={t.iconSize.sm}
      />
    </PressableBase>
  );
}

export function PromptBar({
  value,
  onChangeText,
  onSend,
  ref,
  placeholder,
  inputLabel,
  attachments = [],
  onAttach,
  attachLabel = '사진 추가',
  removeLabel = '첨부 삭제',
  ratio,
  count,
  look,
  cost,
  again = false,
  ready,
  sendLabel,
  disabled = false,
  loading = false,
  maxLength = 200,
  autoFocus,
  onFocusChange,
  bottomInset = 0,
  style,
}: PromptBarProps) {
  const t = useTheme();
  const s = useStyles();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const off = disabled || loading || !(ready ?? !!value.trim());
  const line = t.typography.body.lineHeight;
  const clamped = !focused && !!value;
  useImperativeHandle(ref, () => ({
    focus: () => input.current?.focus(),
    blur: () => input.current?.blur(),
  }));
  useEffect(() => {
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      input.current?.blur()
    );
    return () => hide.remove();
  }, []);
  const focus = (next: boolean) => {
    setFocused(next);
    onFocusChange?.(next);
  };
  const send = () => {
    if (!off) {
      input.current?.blur();
      onSend();
    }
  };
  const glyph = off ? t.colors.disabledForeground : t.colors.primaryForeground;
  return (
    <View style={[s.root, { paddingBottom: t.space[2] + bottomInset }, style]}>
      {ratio || count || look || cost ? (
        <View style={s.pills}>
          {ratio || count || look ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={s.pillRow}
              style={s.grow}
            >
              {ratio ? (
                <Pill
                  label={ratio.label}
                  title={ratio.title ?? '비율'}
                  open={ratio.open}
                  disabled={disabled}
                  onPress={ratio.onPress}
                  icon={
                    <RatioShape
                      ratio={ratio.value}
                      color={ratio.open ? t.colors.primary : t.icon.default}
                    />
                  }
                />
              ) : null}
              {count ? (
                <Pill
                  label={count.label}
                  title={count.title ?? '장수'}
                  open={count.open}
                  disabled={disabled}
                  onPress={count.onPress}
                  icon={
                    <ImagesGlyph
                      color={count.open ? t.colors.primary : t.icon.default}
                      size={t.iconSize.sm}
                    />
                  }
                />
              ) : null}
              {look ? (
                <Pill
                  label={look.label}
                  title={look.title ?? '스타일'}
                  open={look.open}
                  disabled={disabled}
                  onPress={look.onPress}
                  icon={
                    <WandGlyph
                      color={look.open ? t.colors.primary : t.icon.default}
                      size={t.iconSize.sm}
                    />
                  }
                />
              ) : null}
            </ScrollView>
          ) : (
            <View style={s.grow} />
          )}
          {cost && !off ? (
            <Text
              variant="eyebrow"
              tone="muted"
              numberOfLines={1}
              style={s.cost}
            >
              {`${creditText(cost)} 크레딧`}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View style={[s.card, focused && s.focused]}>
        <View>
          <TextInput
            ref={input}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={t.colors.secondaryForeground}
            selectionColor={t.colors.primary}
            cursorColor={t.colors.primary}
            accessibilityLabel={inputLabel ?? placeholder}
            maxLength={maxLength}
            autoFocus={autoFocus}
            editable={!disabled}
            multiline
            onFocus={() => focus(true)}
            onBlur={() => focus(false)}
            maxFontSizeMultiplier={t.maxFontScale}
            style={[
              s.input,
              {
                minHeight: line,
                maxHeight: line * (focused ? TYPING_LINES : REST_LINES),
              },
              clamped && s.hidden,
            ]}
          />
          {clamped ? (
            <PressableBase
              onPress={() => input.current?.focus()}
              disabled={disabled}
              disabledStyle={{}}
              feedback="none"
              accessible={false}
              style={s.clamp}
            >
              <Text variant="body" tone="title" numberOfLines={REST_LINES}>
                {value}
              </Text>
            </PressableBase>
          ) : null}
        </View>
        <View style={s.foot}>
          {onAttach ? (
            <IconButton
              icon={PlusGlyph}
              accessibilityLabel={attachLabel}
              disabled={disabled}
              onPress={onAttach}
            />
          ) : null}
          {attachments.map((item) => (
            <View key={item.key} style={s.thumb}>
              <Photo
                source={imageSource(item)}
                radius={t.radius.md}
                seed={item.label}
                accessibilityLabel={item.label}
              />
              {item.onRemove ? (
                <PressableBase
                  accessibilityRole="button"
                  accessibilityLabel={`${item.label} ${removeLabel}`}
                  hitSlop={t.space[2]}
                  disabled={disabled}
                  onPress={item.onRemove}
                  style={s.remove}
                >
                  <CloseGlyph
                    color={t.colors.mutedForeground}
                    size={t.space[3]}
                  />
                </PressableBase>
              ) : null}
            </View>
          ))}
          <View style={s.grow} />
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={sendLabel ?? (again ? '다시 만들기' : '보내기')}
            accessibilityState={{ disabled: off, busy: loading }}
            disabled={off}
            disabledStyle={{}}
            feedback="small"
            onPress={send}
            style={[s.send, off && !loading ? s.rest : s.ready]}
          >
            {loading ? (
              <ActivityIndicator color={t.colors.primaryForeground} />
            ) : again ? (
              <RetryGlyph color={glyph} size={t.iconSize.md} />
            ) : (
              <ArrowUpGlyph color={glyph} size={t.iconSize.md} />
            )}
          </PressableBase>
        </View>
      </View>
    </View>
  );
}
