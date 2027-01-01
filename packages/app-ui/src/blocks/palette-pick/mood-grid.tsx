import {
  Image,
  ScrollView,
  Text as RNText,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { Text } from '../../components/text/text';
import { CheckDisc } from '../../internal/check-disc';
import { PlusGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type MoodTile = {
  key: string;
  label: string;
  photos: readonly ImageSourcePropType[];
};

export type MoodGridProps = {
  items: readonly MoodTile[];
  value?: string | null;
  onValueChange: (key: string) => void;
  custom?: { label: string; onPress: () => void };
};

export type MoodStripProps = {
  items: readonly MoodTile[];
  value: string | null;
  onValueChange: (key: string) => void;
};

const WHITE = '#FFFFFF';
const TILE = 1.15;
const LEAD = 1.35;
const STRIP_W = 64;
const STRIP_H = 48;
const PLUS = 44;

const useStyles = makeStyles((t) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[2] },
  cell: { width: '48.5%', aspectRatio: TILE },
  tile: { flex: 1, borderRadius: t.radius.lg, overflow: 'hidden' },
  collage: { flex: 1, flexDirection: 'row', gap: t.space[1] / 2 },
  lead: { flex: LEAD },
  side: { flex: 1, gap: t.space[1] / 2 },
  part: { flex: 1, backgroundColor: t.colors.skeleton },
  img: { width: '100%', height: '100%' },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: t.space[3],
    paddingTop: t.space[6],
    paddingBottom: t.space[2],
    experimental_backgroundImage: `linear-gradient(to bottom, transparent, ${t.colors.scrim})`,
  },
  name: { ...t.typography.label, fontFamily: t.fontFamily, color: WHITE },
  ring: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: t.radius.lg,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primary,
  },
  check: { position: 'absolute', top: t.space[2], right: t.space[2] },
  custom: {
    flex: 1,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUp,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: t.space[3],
  },
  plus: {
    width: PLUS,
    height: PLUS,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
  },
  customLabel: { marginTop: 'auto' },
  strip: { gap: t.space[2] },
  chip: {
    width: STRIP_W,
    height: STRIP_H,
    borderRadius: t.radius.md,
    overflow: 'hidden',
  },
  chipRing: { borderRadius: t.radius.md },
}));

function Part({ source }: { source?: ImageSourcePropType }) {
  const s = useStyles();
  return (
    <View style={s.part}>
      {source ? (
        <Image source={source} resizeMode="cover" style={s.img} />
      ) : null}
    </View>
  );
}

function Collage({ photos }: { photos: MoodTile['photos'] }) {
  const s = useStyles();
  return (
    <View style={s.collage}>
      <View style={s.lead}>
        <Part source={photos[0]} />
      </View>
      <View style={s.side}>
        <Part source={photos[1]} />
        <Part source={photos[2]} />
      </View>
    </View>
  );
}

export function MoodGrid({
  items,
  value,
  onValueChange,
  custom,
}: MoodGridProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View accessibilityRole="radiogroup" style={s.grid}>
      {custom ? (
        <View style={s.cell}>
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={custom.label}
            feedback="small"
            onPress={custom.onPress}
            style={s.custom}
          >
            <View style={s.plus}>
              <PlusGlyph color={t.icon.strong} size={t.iconSize.md} />
            </View>
            <Text variant="label" style={s.customLabel}>
              {custom.label}
            </Text>
          </PressableBase>
        </View>
      ) : null}
      {items.map((item) => {
        const on = item.key === value;
        return (
          <View key={item.key} style={s.cell}>
            <PressableBase
              accessibilityRole="radio"
              accessibilityLabel={item.label}
              accessibilityState={{ checked: on }}
              feedback="small"
              onPress={() => {
                if (!on) haptic('select');
                onValueChange(item.key);
              }}
              style={s.tile}
            >
              <Collage photos={item.photos} />
              <View pointerEvents="none" style={s.fade}>
                <RNText
                  maxFontSizeMultiplier={t.maxFontScale}
                  numberOfLines={1}
                  style={s.name}
                >
                  {item.label}
                </RNText>
              </View>
              {on ? (
                <>
                  <View pointerEvents="none" style={s.ring} />
                  <CheckDisc size={t.space[6]} style={s.check} />
                </>
              ) : null}
            </PressableBase>
          </View>
        );
      })}
    </View>
  );
}

export function MoodStrip({ items, value, onValueChange }: MoodStripProps) {
  const s = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      contentContainerStyle={s.strip}
    >
      {items.map((item) => {
        const on = item.key === value;
        return (
          <PressableBase
            key={item.key}
            accessibilityRole="radio"
            accessibilityLabel={item.label}
            accessibilityState={{ checked: on }}
            feedback="small"
            onPress={() => {
              if (!on) haptic('select');
              onValueChange(item.key);
            }}
            style={s.chip}
          >
            <Collage photos={item.photos} />
            {on ? (
              <View pointerEvents="none" style={[s.ring, s.chipRing]} />
            ) : null}
          </PressableBase>
        );
      })}
    </ScrollView>
  );
}
