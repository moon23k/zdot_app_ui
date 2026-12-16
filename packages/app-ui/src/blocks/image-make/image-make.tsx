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
};

export type CostActionProps = {
  label: string;
  onPress: () => void;
  cost?: number | null;
  short?: boolean;
  disabled?: boolean;
  loading?: boolean;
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
  tile: {
    width: t.space[12],
    height: t.space[12],
    overflow: 'hidden',
    borderRadius: t.radius.md,
    backgroundColor: t.colors.muted,
  },
  ring: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primary,
    borderRadius: t.radius.md,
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
        <Skeleton width="100%" height="100%" radius={0} sheen />
        <View style={s.flow}>
          <FlowBar label={pendingLabel} />
        </View>
      </>
    );
  } else if (uri) {
    const photo = (
      <Image source={{ uri }} resizeMode="contain" style={s.fill} />
    );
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
    <View style={[s.stage, desk && CLEAR]} onLayout={measure}>
      {box ? (
        <View style={[s.box, box, outline && !pending && s.dashed]}>
          {inner}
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
        </View>
      ) : null}
    </View>
  );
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
  return (
    <View style={[s.bar, focused && s.focused]}>
      {onAttach ? (
        <PressableBase
          onPress={onAttach}
          disabled={disabled}
          feedback="small"
          accessibilityRole="button"
          accessibilityLabel={attachLabel}
          style={[s.round, attachment ? s.thumb : null]}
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
  const s = useStyles();
  return (
    <View style={s.action}>
      <Button
        size="lg"
        steady
        disabled={disabled}
        loading={loading}
        onPress={onPress}
        style={s.grow}
      >
        {label}
      </Button>
      {cost != null ? (
        <CreditCost value={cost} tone={short ? 'danger' : 'muted'} />
      ) : null}
    </View>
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
    <View accessibilityRole="radiogroup" style={s.row}>
      {pending
        ? Array.from({ length: count }, (_, i) => (
            <View key={i} style={s.tile}>
              <Skeleton width="100%" height="100%" radius={t.radius.md} sheen />
            </View>
          ))
        : items.map((item, index) => {
            const on = item.key === shown?.key;
            return (
              <PressableBase
                key={item.key}
                onPress={() => onValueChange(item.key)}
                feedback="small"
                accessibilityRole="radio"
                accessibilityLabel={`결과 ${index + 1}`}
                accessibilityState={{ checked: on }}
                style={s.tile}
              >
                {item.uri ? (
                  <Image
                    source={{ uri: item.uri }}
                    resizeMode="cover"
                    style={s.fill}
                  />
                ) : null}
                {on ? <View pointerEvents="none" style={s.ring} /> : null}
              </PressableBase>
            );
          })}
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
