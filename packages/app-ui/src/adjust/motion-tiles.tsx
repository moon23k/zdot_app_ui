import {
  Image,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
  type TransformsStyle,
} from 'react-native';
import { Text } from '../components/text/text';
import { PressableBase } from '../internal/pressable-base';
import { makeStyles } from '../utils/styles';

export type MotionTileEffect =
  'none' | 'fade' | 'push' | 'stack' | 'zoom' | 'coverflow' | 'flip';

export type MotionTileItem = { key: MotionTileEffect; label: string };

export type MotionTilesProps = {
  items: readonly MotionTileItem[];
  selected: MotionTileEffect;
  front: string;
  back: string;
  onSelect: (key: MotionTileEffect) => void;
  style?: StyleProp<ViewStyle>;
};

const W = 46;
const H = 58;
const CARD_W = 28;
const CARD_H = 38;

const useStyles = makeStyles((t) => ({
  row: { gap: t.space[3], paddingHorizontal: t.layout.screenX },
  item: { alignItems: 'center', gap: t.space[1], width: W },
  tile: {
    width: W,
    height: H,
    borderRadius: t.radius.md,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.recess,
    overflow: 'hidden',
  },
  on: { borderColor: t.colors.primary, borderWidth: 1.5 },
  card: {
    position: 'absolute',
    left: (W - CARD_W) / 2 - 1,
    top: (H - CARD_H) / 2 - 1,
    width: CARD_W,
    height: CARD_H,
    borderRadius: t.radius.sm,
  },
}));

type Pose = { opacity?: number; transform?: TransformsStyle['transform'] };

const POSE: Record<MotionTileEffect, { front: Pose; back: Pose }> = {
  none: { front: {}, back: { opacity: 0 } },
  fade: { front: { opacity: 0.5 }, back: {} },
  push: {
    front: { transform: [{ translateX: 16 }] },
    back: { transform: [{ translateX: -16 }] },
  },
  stack: {
    front: { transform: [{ translateY: 14 }, { rotate: '6deg' }] },
    back: {},
  },
  zoom: { front: { transform: [{ scale: 0.6 }] }, back: { opacity: 0.6 } },
  coverflow: {
    front: {
      transform: [
        { perspective: 120 },
        { translateX: 10 },
        { rotateY: '-40deg' },
      ],
    },
    back: { transform: [{ translateX: -12 }, { scale: 0.8 }], opacity: 0.6 },
  },
  flip: {
    front: { transform: [{ perspective: 120 }, { rotateY: '60deg' }] },
    back: { opacity: 0 },
  },
};

export function MotionTiles({
  items,
  selected,
  front,
  back,
  onSelect,
  style,
}: MotionTilesProps) {
  const s = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.row}
      style={style}
    >
      {items.map((item) => {
        const on = item.key === selected;
        const pose = POSE[item.key];
        return (
          <PressableBase
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(item.key)}
            style={s.item}
          >
            <View style={[s.tile, on && s.on]}>
              <Image source={{ uri: back }} style={[s.card, pose.back]} />
              <Image source={{ uri: front }} style={[s.card, pose.front]} />
            </View>
            <Text
              variant="caption"
              tone={on ? 'primary' : 'muted'}
              numberOfLines={1}
            >
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </ScrollView>
  );
}
