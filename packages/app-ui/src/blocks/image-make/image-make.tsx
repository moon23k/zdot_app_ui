import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Image,
  Keyboard,
  TextInput,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { Button } from '../../components/button/button';
import { CreditCost } from '../../components/credit/credit';
import { Skeleton } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { useBackdrop } from '../../internal/backdrop';
import { FlowBar } from '../../internal/flow-bar';
import {
  CheckGlyph,
  ChevronGlyph,
  ImagePlusGlyph,
  ImagesGlyph,
} from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { PreviewTile } from '../../internal/preview-tile';
import { RatioGlyphRow } from '../ratio-glyph-row/ratio-glyph-row';
import { RetryGlyph } from '../../internal/retry-glyph';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type MakeFrameProps = {
  ratio: number;
  ratioLabel: string;
  onRatioPress?: () => void;
  ratioTitle?: string;
  uri?: string | null;
  pending?: boolean;
  outline?: boolean;
  onAdd?: () => void;
  addLabel?: string;
  onPhotoPress?: () => void;
  photoLabel?: string;
  pendingLabel?: string;
  showRatio?: boolean;
  fill?: 'contain' | 'cover';
  align?: 'center' | 'top';
};

export type DescribeRatio = {
  label: string;
  value: number;
  onPress: () => void;
  open?: boolean;
  title?: string;
};

export type DescribeBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  inputLabel?: string;
  attachment?: string | null;
  onAttach?: () => void;
  attachLabel?: string;
  doneLabel?: string;
  maxLength?: number;
  disabled?: boolean;
  onFocusChange?: (focused: boolean) => void;
  autoFocus?: boolean;
  variant?: 'pill' | 'row';
  ratio?: DescribeRatio;
};

export type CostActionProps = {
  label: string;
  onPress: () => void;
  cost?: number | null;
  short?: boolean;
  disabled?: boolean;
  loading?: boolean;
};

export type ResultBarAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export type ResultBarProps = {
  again?: {
    label: string;
    onPress: () => void;
    cost?: number | null;
    disabled?: boolean;
  };
  secondary?: ResultBarAction;
  primary: ResultBarAction;
};

export type RatioPopoverItem = { key: string; label: string; ratio: number };

export type RatioPopoverProps = {
  open: boolean;
  items: readonly RatioPopoverItem[];
  value: string;
  onValueChange: (key: string) => void;
  onClose: () => void;
  closeLabel?: string;
};

export type ResultThumbsItem = { key: string; uri: string | null };

export type ResultThumbsProps = {
  items: readonly ResultThumbsItem[];
  value: string | null;
  onValueChange: (key: string) => void;
  pending?: boolean;
  count?: number;
  retry?: {
    label: string;
    onPress: () => void;
    cost?: number | null;
    disabled?: boolean;
  };
};

const CLEAR = { backgroundColor: 'transparent' } as const;

const useStyles = makeStyles((t) => ({
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
  },
  box: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
  },
  dashed: {
    borderWidth: t.lineWidth.hairline,
    borderStyle: 'dashed',
    borderColor: t.colors.faint,
  },
  fill: { width: '100%', height: '100%' },
  top: { justifyContent: 'flex-start' },
  flow: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  chip: {
    position: 'absolute',
    top: t.space[3],
    right: t.space[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: t.space[8],
    paddingLeft: t.space[3],
    paddingRight: t.space[2],
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  down: { transform: [{ rotate: '90deg' }] },
  add: {
    width: t.space[12],
    height: t.space[12],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    minHeight: t.controlSize.sm,
    paddingHorizontal: t.space[1],
    borderRadius: t.radius.full,
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  focused: {
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.primary,
  },
  plain: {
    borderWidth: 0,
    borderRadius: 0,
    paddingHorizontal: 0,
    minHeight: t.controlSize.md,
  },
  attach: {
    width: t.space[10],
    height: t.space[10],
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.muted,
  },
  ratio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: t.space[8],
    paddingHorizontal: t.space[3],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.muted,
  },
  ratioOn: { backgroundColor: t.colors.primaryTint },
  shape: {
    borderWidth: t.lineWidth.focus,
    borderRadius: t.radius.sm / 2,
  },
  blur: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  bar2: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
  },
  again: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    height: t.controlSize.lg,
    paddingHorizontal: t.space[4],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.muted,
  },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  pop: {
    position: 'absolute',
    left: t.space[4],
    right: t.space[4],
    bottom: t.radius['2xl'] + t.space[2],
    padding: t.space[2],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  round: {
    width: t.space[8],
    height: t.space[8],
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.muted,
  },
  thumb: { borderRadius: t.radius.sm },
  input: {
    flex: 1,
    paddingHorizontal: 0,
    paddingVertical: t.space[2],
    fontFamily: t.fontFamily,
    fontSize: t.typography.body.fontSize,
    letterSpacing: t.typography.body.letterSpacing,
    color: t.colors.title,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
  },
  grow: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
  },
  thumbs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    paddingHorizontal: t.space[3],
    paddingTop: t.space[1],
    paddingBottom: t.space[2] + t.typography.caption.lineHeight,
  },
  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    minHeight: t.minTouchSize,
    marginLeft: t.space[1],
  },
}));

function fit(room: { width: number; height: number }, ratio: number) {
  if (!room.width || !room.height) {
    return null;
  }
  const width = Math.min(room.width, room.height * ratio);
  return { width, height: width / ratio };
}

export function MakeFrame({
  ratio,
  ratioLabel,
  onRatioPress,
  ratioTitle = '비율',
  uri,
  pending = false,
  outline = true,
  onAdd,
  addLabel = '사진 추가',
  onPhotoPress,
  photoLabel = '사진 바꾸기',
  pendingLabel = '만드는 중',
  showRatio = true,
  fill = 'contain',
  align = 'center',
}: MakeFrameProps) {
  const t = useTheme();
  const s = useStyles();
  const desk = useBackdrop() === 'desk';
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const measure = (e: LayoutChangeEvent) =>
    setRoom({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    });
  const box = fit(room, ratio);
  let inner = null;
  if (pending) {
    inner = (
      <>
        {uri ? (
          <Image
            source={{ uri }}
            resizeMode="cover"
            blurRadius={t.space[3]}
            style={s.blur}
          />
        ) : (
          <Skeleton width="100%" height="100%" radius={0} sheen />
        )}
        <View style={s.flow}>
          <FlowBar label={pendingLabel} />
        </View>
      </>
    );
  } else if (uri) {
    const photo = <Image source={{ uri }} resizeMode={fill} style={s.fill} />;
    inner = onPhotoPress ? (
      <PressableBase
        onPress={onPhotoPress}
        accessibilityRole="button"
        accessibilityLabel={photoLabel}
        style={s.fill}
      >
        {photo}
      </PressableBase>
    ) : (
      photo
    );
  } else if (onAdd) {
    inner = (
      <PressableBase
        onPress={onAdd}
        feedback="small"
        accessibilityRole="button"
        accessibilityLabel={addLabel}
        style={s.add}
      >
        <ImagePlusGlyph color={t.icon.default} size={t.iconSize.lg} />
      </PressableBase>
    );
  }
  return (
    <View
      style={[s.stage, desk && CLEAR, align === 'top' && s.top]}
      onLayout={measure}
    >
      {box ? (
        <View style={[s.box, box, outline && !pending && s.dashed]}>
          {inner}
          {showRatio ? (
            <PressableBase
              onPress={onRatioPress}
              disabled={!onRatioPress}
              disabledStyle={{}}
              feedback="small"
              accessibilityRole="button"
              accessibilityLabel={`${ratioTitle}, ${ratioLabel}`}
              style={s.chip}
            >
              <Text variant="label" tone="title" weight="medium">
                {ratioLabel}
              </Text>
              <View style={s.down}>
                <ChevronGlyph color={t.icon.default} size={t.iconSize.sm} />
              </View>
            </PressableBase>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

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

export function DescribeBar({
  value,
  onChangeText,
  placeholder,
  inputLabel,
  attachment,
  onAttach,
  attachLabel = '참고 이미지',
  doneLabel = '입력 완료',
  maxLength = 200,
  disabled = false,
  onFocusChange,
  autoFocus,
  variant = 'pill',
  ratio,
}: DescribeBarProps) {
  const t = useTheme();
  const s = useStyles();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const focus = (next: boolean) => {
    setFocused(next);
    onFocusChange?.(next);
  };
  const done = () => {
    input.current?.blur();
    Keyboard.dismiss();
  };
  useEffect(() => {
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      input.current?.blur()
    );
    return () => hide.remove();
  }, []);
  const row = variant === 'row';
  return (
    <View style={[s.bar, row ? s.plain : focused && s.focused]}>
      {onAttach ? (
        <PressableBase
          onPress={onAttach}
          disabled={disabled}
          feedback="small"
          accessibilityRole="button"
          accessibilityLabel={attachLabel}
          style={row ? s.attach : [s.round, attachment ? s.thumb : null]}
        >
          {attachment ? (
            <Image
              source={{ uri: attachment }}
              resizeMode="cover"
              style={s.fill}
            />
          ) : (
            <ImagesGlyph color={t.icon.default} size={t.iconSize.md} />
          )}
        </PressableBase>
      ) : null}
      <TextInput
        ref={input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.colors.faint}
        selectionColor={t.colors.primary}
        cursorColor={t.colors.primary}
        accessibilityLabel={inputLabel ?? placeholder}
        maxLength={maxLength}
        editable={!disabled}
        autoFocus={autoFocus}
        returnKeyType="done"
        submitBehavior="blurAndSubmit"
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
        maxFontSizeMultiplier={t.maxFontScale}
        style={s.input}
      />
      {ratio && !focused ? (
        <PressableBase
          onPress={ratio.onPress}
          disabled={disabled}
          feedback="small"
          accessibilityRole="button"
          accessibilityLabel={`${ratio.title ?? '비율'}, ${ratio.label}`}
          accessibilityState={{ expanded: !!ratio.open }}
          style={[s.ratio, ratio.open && s.ratioOn]}
        >
          <RatioShape
            ratio={ratio.value}
            color={ratio.open ? t.colors.primary : t.icon.default}
          />
          <Text variant="label" tone={ratio.open ? 'primary' : 'title'}>
            {ratio.label}
          </Text>
        </PressableBase>
      ) : null}
      {focused ? (
        <PressableBase
          onPress={done}
          feedback="small"
          accessibilityRole="button"
          accessibilityLabel={doneLabel}
          style={s.round}
        >
          <CheckGlyph color={t.icon.default} size={t.iconSize.md} />
        </PressableBase>
      ) : null}
    </View>
  );
}

export function CostAction({
  label,
  onPress,
  cost,
  short = false,
  disabled = false,
  loading = false,
}: CostActionProps) {
  return (
    <Button
      size="lg"
      steady
      disabled={disabled}
      loading={loading}
      onPress={onPress}
      cost={short ? null : cost}
    >
      {label}
    </Button>
  );
}

export function ResultBar({ again, secondary, primary }: ResultBarProps) {
  const t = useTheme();
  const s = useStyles();
  const off = !!again?.disabled;
  return (
    <View style={s.bar2}>
      {again ? (
        <PressableBase
          onPress={again.onPress}
          disabled={off}
          feedback="small"
          accessibilityRole="button"
          accessibilityLabel={again.label}
          accessibilityState={{ disabled: off }}
          style={s.again}
        >
          <RetryGlyph
            color={off ? t.icon.disabled : t.icon.default}
            size={t.iconSize.md}
          />
          {again.cost != null ? (
            <CreditCost value={again.cost} tone={off ? 'disabled' : 'muted'} />
          ) : null}
        </PressableBase>
      ) : null}
      {secondary ? (
        <Button
          size="lg"
          variant="secondary"
          disabled={secondary.disabled}
          loading={secondary.loading}
          onPress={secondary.onPress}
        >
          {secondary.label}
        </Button>
      ) : null}
      <Button
        size="lg"
        steady
        disabled={primary.disabled}
        loading={primary.loading}
        onPress={primary.onPress}
        style={s.grow}
      >
        {primary.label}
      </Button>
    </View>
  );
}

export function RatioPopover({
  open,
  items,
  value,
  onValueChange,
  onClose,
  closeLabel = '닫기',
}: RatioPopoverProps) {
  const s = useStyles();
  if (!open) {
    return null;
  }
  return (
    <>
      <PressableBase
        onPress={onClose}
        feedback="none"
        accessibilityRole="button"
        accessibilityLabel={closeLabel}
        style={s.scrim}
      />
      <View style={s.pop}>
        <RatioGlyphRow
          fit
          items={items.map((item) => ({
            key: item.key,
            label: item.label,
            ratio: item.ratio,
          }))}
          value={value}
          onValueChange={onValueChange}
        />
      </View>
    </>
  );
}

export function ResultThumbs({
  items,
  value,
  onValueChange,
  pending = false,
  count = 4,
  retry,
}: ResultThumbsProps) {
  const t = useTheme();
  const s = useStyles();
  const shown = items.find((item) => item.key === value) ?? items[0];
  const off = !!retry && (retry.disabled || pending);
  return (
    <View accessibilityRole="radiogroup" style={s.thumbs}>
      {pending
        ? Array.from({ length: count }, (_, i) => (
            <PreviewTile key={i} kind="wait" />
          ))
        : items.map((item, index) => (
            <PreviewTile
              key={item.key}
              kind="image"
              uri={item.uri}
              label={`결과 ${index + 1}`}
              showLabel={false}
              on={item.key === shown?.key}
              onPress={() => onValueChange(item.key)}
            />
          ))}
      {retry && !pending ? (
        <PressableBase
          onPress={retry.onPress}
          disabled={off}
          feedback="small"
          accessibilityRole="button"
          accessibilityLabel={retry.label}
          accessibilityState={{ disabled: off }}
          style={s.retry}
        >
          <RetryGlyph
            color={off ? t.icon.disabled : t.icon.default}
            size={t.iconSize.md}
          />
          {retry.cost != null ? (
            <CreditCost value={retry.cost} tone={off ? 'disabled' : 'muted'} />
          ) : null}
        </PressableBase>
      ) : null}
    </View>
  );
}
