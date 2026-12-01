import { useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, View } from 'react-native';
import { Text } from '../../components/text/text';
import { CheckGlyph, CloseGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { useOverlayTransition } from '../../internal/overlay';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';
import {
  FoldVerticalGlyph,
  ResetGlyph,
  UnfoldVerticalGlyph,
} from './studio-glyphs';

export type StepSliderProps = {
  value: number;
  steps: number;
  onChange: (value: number) => void;
  accessibilityLabel: string;
  start?: IconSlot;
  end?: IconSlot;
};

export type SpaceSheetProps = {
  open: boolean;
  value: number;
  steps?: number;
  onChange: (value: number) => void;
  onCancel: () => void;
  onDone: () => void;
  bottomInset?: number;
  label?: string;
};

export type SpaceValueItem = {
  key: string;
  icon: IconSlot;
  label: string;
  value: string;
};

export type SpaceValueBarProps = {
  items: readonly SpaceValueItem[];
  onReset: () => void;
  resetLabel?: string;
  bottomInset?: number;
};

const DOT_ALPHA = 0.7;

const useStyles = makeStyles((t) => ({
  sheet: {
    paddingTop: t.space[2],
    borderTopLeftRadius: t.radius.xl,
    borderTopRightRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.space[2],
  },
  icon: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
  },
  slider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[4],
    paddingHorizontal: t.space[5],
    paddingTop: t.space[3],
  },
  area: { flex: 1, height: t.minTouchSize },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: (t.minTouchSize - t.space[1]) / 2,
    height: t.space[1],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.border,
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: (t.minTouchSize - t.space[1]) / 2,
    height: t.space[1],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primary,
  },
  dot: {
    position: 'absolute',
    top: (t.minTouchSize - t.space[1]) / 2,
    width: t.space[1],
    height: t.space[1],
    borderRadius: t.radius.full,
  },
  thumb: {
    position: 'absolute',
    top: (t.minTouchSize - t.space[6]) / 2,
    width: t.space[6],
    height: t.space[6],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.md,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: t.space[4],
    height: t.controlSize.lg,
    paddingLeft: t.space[5],
    paddingRight: t.space[1],
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  number: { color: t.colors.title, fontVariant: ['tabular-nums'] },
  divider: { width: 1, height: t.space[5], backgroundColor: t.colors.border },
  reset: {
    width: t.space[10],
    height: t.space[10],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
  },
}));

export function StepSlider({
  value,
  steps,
  onChange,
  accessibilityLabel,
  start,
  end,
}: StepSliderProps) {
  const t = useTheme();
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const knob = t.space[6];
  const last = Math.max(1, steps - 1);
  const latest = useRef({ value, onChange, width, last, knob });
  latest.current = { value, onChange, width, last, knob };
  const origin = useRef(0);
  const pick = (x: number) => {
    const now = latest.current;
    const room = now.width - now.knob;
    if (room <= 0) return;
    const at = Math.max(0, Math.min(room, x - now.knob / 2));
    const next = Math.round((at / room) * now.last);
    if (next === now.value) return;
    haptic('select');
    now.onChange(next);
  };
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          origin.current = e.nativeEvent.locationX;
          pick(origin.current);
        },
        onPanResponderMove: (_, g) => pick(origin.current + g.dx),
      }),
    []
  );
  const room = Math.max(0, width - knob);
  const at = (i: number) => (i / last) * room + knob / 2;
  const current = Math.max(0, Math.min(last, value));
  return (
    <View style={s.slider}>
      {start
        ? renderIcon(start, {
            color: t.colors.mutedForeground,
            size: t.space[6],
          })
        : null}
      <View
        {...pan.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ min: 1, max: steps, now: current + 1 }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => {
          const next =
            current + (e.nativeEvent.actionName === 'increment' ? 1 : -1);
          if (next >= 0 && next <= last) onChange(next);
        }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={s.area}
      >
        <View pointerEvents="none" style={s.track} />
        {width > 0 ? (
          <>
            <View
              pointerEvents="none"
              testID="step-slider-fill"
              style={[s.fill, { width: at(current) }]}
            />
            {Array.from({ length: steps }, (_, i) => (
              <View
                key={i}
                pointerEvents="none"
                style={[
                  s.dot,
                  {
                    left: at(i) - t.space[1] / 2,
                    backgroundColor:
                      i < current
                        ? withAlpha(t.colors.surface, DOT_ALPHA)
                        : t.colors.input,
                  },
                ]}
              />
            ))}
            <View
              pointerEvents="none"
              style={[s.thumb, { left: at(current) - knob / 2 }]}
            />
          </>
        ) : null}
      </View>
      {end
        ? renderIcon(end, { color: t.colors.mutedForeground, size: t.space[6] })
        : null}
    </View>
  );
}

export function SpaceSheet({
  open,
  value,
  steps = 5,
  onChange,
  onCancel,
  onDone,
  bottomInset = 0,
  label = '간격',
}: SpaceSheetProps) {
  const t = useTheme();
  const s = useStyles();
  const { mounted, progress } = useOverlayTransition(open);
  if (!mounted) return null;
  return (
    <Animated.View
      style={[
        s.sheet,
        {
          paddingBottom: bottomInset + t.space[5],
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [t.space[6], 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={s.head}>
        <PressableBase
          onPress={onCancel}
          accessibilityLabel="닫기"
          style={s.icon}
        >
          <CloseGlyph color={t.colors.title} size={t.iconSize.md} />
        </PressableBase>
        <PressableBase
          onPress={onDone}
          accessibilityLabel="완료"
          style={s.icon}
        >
          <CheckGlyph color={t.colors.primary} size={t.iconSize.md} />
        </PressableBase>
      </View>
      <StepSlider
        value={value}
        steps={steps}
        onChange={onChange}
        accessibilityLabel={label}
        start={FoldVerticalGlyph}
        end={UnfoldVerticalGlyph}
      />
    </Animated.View>
  );
}

export function SpaceValueBar({
  items,
  onReset,
  resetLabel = '되돌리기',
  bottomInset = 0,
}: SpaceValueBarProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      pointerEvents="box-none"
      style={{ paddingBottom: Math.max(bottomInset, t.space[4]) }}
    >
      <View style={s.bar}>
        {items.map((item) => (
          <View
            key={item.key}
            accessible
            accessibilityLabel={`${item.label} ${item.value}`}
            style={s.item}
          >
            {renderIcon(item.icon, {
              color: t.colors.mutedForeground,
              size: t.iconSize.sm,
            })}
            <Text variant="body" weight="medium" style={s.number}>
              {item.value}
            </Text>
          </View>
        ))}
        <View style={s.divider} />
        <PressableBase
          onPress={onReset}
          accessibilityLabel={resetLabel}
          feedback="small"
          style={s.reset}
        >
          <ResetGlyph color={t.colors.title} size={t.iconSize.md} />
        </PressableBase>
      </View>
    </View>
  );
}
