import { FlatList, Image, View } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph } from './desk-icons';
import { FloatingCard } from './floating-card';
import {
  HarmonyWheel,
  RuleGlyph,
  type HarmonyWheelProps,
} from './harmony-wheel';
import { useUnit } from './stage';
import { TintedLogo, type Recolor } from './tinted-logo';

export type HarmonyItem = Recolor & { key: string; label: string };

export type HarmonyGroup = {
  key: string;
  label: string;
  angles: readonly number[];
  items: readonly HarmonyItem[];
};

export type HarmonyColumn = { key: string; groups: readonly HarmonyGroup[] };

export type HarmonyBoardProps = {
  uri: string;
  current: { tint?: string | null; label: string };
  wheel: Omit<HarmonyWheelProps, 'size'>;
  columns: readonly HarmonyColumn[];
  onPick: (key: string) => void;
  onEndReached?: () => void;
};

const TOP = { height: 150, card: { width: 150, height: 100 }, wheel: 104 };
const COLUMN = 170;
const GROUP = 168;
const GLYPH = 28;
const CARD = { width: 92, height: 62 };
const SLOTS = [
  { x: 34, y: 4, rotate: -3 },
  { x: 72, y: 54, rotate: 3 },
  { x: 6, y: 104, rotate: -2 },
] as const;
const PIN = 32;

const useStyles = makeStyles((t) => ({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.space[5],
  },
  pin: {
    position: 'absolute',
    top: -t.space[3],
    left: -t.space[3],
    width: PIN,
    height: PIN,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.liftSm,
    zIndex: 2,
  },
  image: { width: '100%', height: '100%' },
  pad: { flex: 1, alignSelf: 'stretch', padding: t.space[3] },
  list: { paddingHorizontal: t.space[3] },
  glyph: { position: 'absolute', left: 0, top: 0 },
  fill: { flex: 1, alignSelf: 'stretch' },
}));

function Group({
  uri,
  mark,
  group,
  onPick,
}: {
  uri: string;
  mark?: string | null;
  group: HarmonyGroup;
  onPick: (key: string) => void;
}) {
  const t = useTheme();
  const s = useStyles();
  const u = useUnit();
  return (
    <View
      accessibilityLabel={group.label}
      style={{ width: COLUMN * u, height: GROUP * u }}
    >
      <View style={s.glyph}>
        <RuleGlyph
          angles={group.angles}
          size={GLYPH * u}
          color={t.colors.mutedForeground}
        />
      </View>
      {group.items.slice(0, SLOTS.length).map((item, i) => {
        const slot = SLOTS[i]!;
        return (
          <FloatingCard
            key={item.key}
            width={CARD.width * u}
            height={CARD.height * u}
            rotate={slot.rotate}
            radius="lg"
            tint={item.ground}
            ground={item.ground}
            onPress={() => onPick(item.key)}
            accessibilityLabel={item.label}
            style={{
              position: 'absolute',
              left: slot.x * u,
              top: slot.y * u,
            }}
          >
            <TintedLogo
              uri={uri}
              mark={mark}
              ink={item.ink}
              ground={item.ground}
              style={s.fill}
            />
          </FloatingCard>
        );
      })}
    </View>
  );
}

export function HarmonyBoard({
  uri,
  current,
  wheel,
  columns,
  onPick,
  onEndReached,
}: HarmonyBoardProps) {
  const t = useTheme();
  const s = useStyles();
  const u = useUnit();
  return (
    <View style={s.fill}>
      <View style={[s.top, { height: TOP.height * u }]}>
        <View>
          <FloatingCard
            width={TOP.card.width * u}
            height={TOP.card.height * u}
            radius="xl"
            tint={current.tint}
            accessibilityLabel={current.label}
          >
            <View style={s.pad}>
              <Image source={{ uri }} resizeMode="contain" style={s.image} />
            </View>
          </FloatingCard>
          <View style={s.pin}>
            <DeskGlyph icon="pin" color={t.icon.strong} size={t.iconSize.sm} />
          </View>
        </View>
        <HarmonyWheel size={TOP.wheel * u} {...wheel} />
      </View>
      <FlatList
        horizontal
        data={columns}
        keyExtractor={(column) => column.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.list}
        onEndReached={onEndReached}
        onEndReachedThreshold={1}
        renderItem={({ item: column }) => (
          <View>
            {column.groups.map((group) => (
              <Group
                key={group.key}
                uri={uri}
                mark={current.tint}
                group={group}
                onPick={onPick}
              />
            ))}
          </View>
        )}
      />
    </View>
  );
}
