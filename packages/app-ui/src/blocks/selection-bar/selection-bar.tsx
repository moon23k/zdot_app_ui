import { useEffect, useRef, useState } from 'react';
import {
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { IconButton } from '../../components/icon-button/icon-button';
import { Text } from '../../components/text/text';
import { CloseGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { timing } from '../../internal/motion';
import { TextActionButton } from '../../internal/text-action';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type SelectionBarAction = {
  label: string;
  onPress: () => void;
  tone?: 'default' | 'danger';
  icon?: IconSlot;
};

export type SelectionBarProps = {
  count: number;
  max?: number;
  actionLabel?: string;
  onAction?: () => void;
  actions?: readonly SelectionBarAction[];
  onClear: () => void;
  clearLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const BUMP = 6;

const useStyles = makeStyles((t) => ({
  clip: { overflow: 'hidden' },
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[5],
    minHeight: t.controlSize.lg + t.space[4],
    paddingVertical: t.space[2],
    paddingHorizontal: t.layout.screenX,
    borderTopWidth: t.lineWidth.hairline,
    borderTopColor: t.colors.line,
    backgroundColor: t.colors.background,
  },
  info: { flex: 1, gap: t.space[1] },
  tools: { paddingHorizontal: 0, gap: 0 },
  tool: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    minHeight: t.controlSize.lg,
  },
  count: { fontVariant: ['tabular-nums'] },
}));

export function SelectionBar({
  count,
  max,
  actionLabel,
  onAction,
  actions,
  onClear,
  clearLabel = '선택 취소',
  disabled,
  style,
}: SelectionBarProps) {
  const t = useTheme();
  const s = useStyles();
  const visible = count > 0;
  const last = useRef(count);
  if (visible) last.current = count;
  const shown = visible ? count : last.current;
  const full = max !== undefined && shown >= max;
  const buttons: readonly SelectionBarAction[] =
    actions ??
    (actionLabel && onAction
      ? [{ label: actionLabel, onPress: onAction }]
      : []);

  const [height, setHeight] = useState(0);
  const rise = useSharedValue(visible ? 1 : 0);
  const bump = useSharedValue(0);
  const seen = useRef(count);

  useEffect(() => {
    rise.value = withTiming(
      visible ? 1 : 0,
      visible
        ? timing(t, 'long', 'decelerate')
        : timing(t, 'base', 'accelerate')
    );
  }, [visible, rise, t]);

  useEffect(() => {
    if (count > 0 && seen.current > 0 && count !== seen.current) {
      bump.value = withSequence(
        withTiming(1, { duration: 0 }),
        withTiming(0, timing(t, 'long', 'spring'))
      );
    }
    seen.current = count;
  }, [count, bump, t]);

  const frame = useAnimatedStyle(() => ({ height: height * rise.value }));
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: height * (1 - rise.value) }],
  }));
  const roll = useAnimatedStyle(() => ({
    opacity: 1 - bump.value,
    transform: [{ translateY: BUMP * bump.value }],
  }));

  const iconic = buttons.length > 0 && buttons.every((action) => action.icon);
  const off = disabled || count === 0;

  const measure = (event: LayoutChangeEvent) =>
    setHeight(event.nativeEvent.layout.height);

  return (
    <Animated.View
      pointerEvents={visible ? 'box-none' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      style={[s.clip, frame]}
    >
      <Animated.View
        accessibilityRole="toolbar"
        onLayout={measure}
        style={[s.root, iconic && s.tools, style, slide]}
      >
        {iconic ? (
          buttons.map((action) => {
            const color = off
              ? t.icon.disabled
              : action.tone === 'danger'
                ? t.icon.danger
                : t.icon.strong;
            return (
              <PressableBase
                key={action.label}
                onPress={action.onPress}
                disabled={off}
                disabledStyle={{}}
                feedback="small"
                accessibilityRole="button"
                accessibilityLabel={action.label}
                accessibilityState={{ disabled: off }}
                style={s.tool}
              >
                {renderIcon(action.icon!, { color, size: t.iconSize.md })}
                <Text
                  variant="caption"
                  tone={
                    off
                      ? 'disabled'
                      : action.tone === 'danger'
                        ? 'danger'
                        : 'title'
                  }
                  numberOfLines={1}
                >
                  {action.label}
                </Text>
              </PressableBase>
            );
          })
        ) : (
          <>
            <IconButton
              icon={CloseGlyph}
              accessibilityLabel={clearLabel}
              onPress={onClear}
            />
            <View style={s.info} accessibilityLiveRegion="polite">
              <Animated.View style={roll}>
                <Text weight="medium" style={s.count} numberOfLines={1}>
                  {shown}개 선택됨
                </Text>
              </Animated.View>
              {full ? (
                <Text variant="caption" tone="muted" numberOfLines={2}>
                  최대 {max}개
                </Text>
              ) : null}
            </View>
            {buttons.map((action) => (
              <TextActionButton
                key={action.label}
                tone={action.tone === 'danger' ? 'danger' : 'primary'}
                action={{
                  label: action.label,
                  onPress: action.onPress,
                  disabled: disabled || count === 0,
                }}
              />
            ))}
          </>
        )}
      </Animated.View>
    </Animated.View>
  );
}
