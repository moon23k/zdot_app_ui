import {
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { haptic } from '../../internal/haptics';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { IconTip, useIconTip } from '../../internal/icon-tip';
import { useSwitch } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { SteadyText } from '../../internal/steady-text';
import { useSlide } from '../../internal/use-slide';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type SegmentedPillItem<T extends string> =
  | { value: T; label: string; icon?: undefined; note?: undefined }
  | { value: T; label: string; icon: IconSlot; note?: string };

export type SegmentedPillProps<T extends string> = {
  variant: 'pill';
  items: readonly SegmentedPillItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
};

const ROOMY = 3;

const useStyles = makeStyles((t) => ({
  root: {
    height: t.space[10],
    flexDirection: 'row',
    padding: t.space[1],
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
    boxShadow: t.shadow.softIn,
  },
  lgRoot: { height: t.controlSize.sm },
  thumb: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUpSm,
  },
  word: {
    minWidth: t.space[16],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: t.space[3],
    borderRadius: t.radius.full,
  },
  tight: {
    minWidth: t.space[10],
    paddingHorizontal: t.space[2],
  },
  mark: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    minWidth: t.space[12],
    paddingHorizontal: t.space[3],
    borderRadius: t.radius.full,
  },
  label: {
    fontFamily: t.fontFamily,
    fontSize: t.typography.label.fontSize,
    letterSpacing: t.typography.label.letterSpacing,
    lineHeight: t.typography.label.lineHeight,
    fontWeight: t.weight.medium,
    color: t.colors.secondaryForeground,
  },
  strong: { fontWeight: t.weight.medium },
}));

type SegmentProps = {
  label: string;
  selected: boolean;
  touchHeight: number;
  onPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
};

function WordSegment({
  label,
  selected,
  tight,
  ...press
}: SegmentProps & { tight: boolean }) {
  const t = useTheme();
  const s = useStyles();
  const on = useSwitch(selected, 'base');
  const idle = t.colors.secondaryForeground;
  const ink = t.colors.title;
  const tone = useAnimatedStyle(() => ({
    color: interpolateColor(on.value, [0, 1], [idle, ink]),
  }));
  return (
    <PressableBase
      {...press}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      feedback="none"
      style={[s.word, tight && s.tight]}
    >
      <SteadyText
        selected={selected}
        style={s.label}
        strongStyle={s.strong}
        animatedStyle={tone}
      >
        {label}
      </SteadyText>
    </PressableBase>
  );
}

function MarkSegment({
  label,
  icon,
  note,
  selected,
  tip,
  ...press
}: SegmentProps & {
  icon: IconSlot;
  note?: string;
  tip: boolean;
  onLongPress: () => void;
}) {
  const t = useTheme();
  const s = useStyles();
  return (
    <PressableBase
      {...press}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={note ? `${label} ${note}` : label}
      feedback="none"
      style={s.mark}
    >
      {renderIcon(icon, {
        color: selected ? t.colors.title : t.colors.mutedForeground,
        size: t.iconSize.sm,
      })}
      {note ? (
        <Text
          variant="eyebrow"
          tone={selected ? 'primary' : 'secondary'}
          numberOfLines={1}
        >
          {note}
        </Text>
      ) : null}
      {tip ? <IconTip label={label} /> : null}
    </PressableBase>
  );
}

export function SegmentedPill<T extends string>({
  items,
  value,
  onValueChange,
  size = 'md',
  style,
}: SegmentedPillProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const slide = useSlide(value);
  const held = useIconTip();
  const lg = size === 'lg';
  const touchHeight = (lg ? t.controlSize.sm : t.space[10]) - t.space[2];
  return (
    <View accessibilityRole="tablist" style={[s.root, lg && s.lgRoot, style]}>
      <Animated.View pointerEvents="none" style={[s.thumb, slide.box]} />
      {items.map((item) => {
        const selected = item.value === value;
        const shared = {
          label: item.label,
          selected,
          touchHeight,
          onPress: () => {
            if (selected) return;
            haptic('select');
            onValueChange(item.value);
          },
          onLayout: slide.measure(item.value),
        };
        return item.icon ? (
          <MarkSegment
            key={item.value}
            {...shared}
            icon={item.icon}
            note={item.note}
            tip={held.tip === item.value}
            onLongPress={() => held.show(item.value)}
          />
        ) : (
          <WordSegment
            key={item.value}
            {...shared}
            tight={items.length > ROOMY}
          />
        );
      })}
    </View>
  );
}
