import { Image, View } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph } from './desk-icons';
import { FloatingCard } from './floating-card';
import { RequestStrip, type RequestStripProps } from './request-strip';
import { useUnit } from './stage';

export type PileLogo = { uri?: string; tint?: string | null };

export type TurnPileProps = {
  logos: readonly PileLogo[];
  label: string;
  onPress?: () => void;
};

const PILE = 60;
const PILE_BEHIND = [
  { dx: 4, dy: 4, rotate: 4 },
  { dx: 0, dy: 0, rotate: -3 },
];

const useStyles = makeStyles((t) => ({
  pile: { width: PILE + t.space[2], height: PILE + t.space[2] },
  layer: { position: 'absolute' },
  image: { width: '100%', height: '100%' },
  pad: { flex: 1, alignSelf: 'stretch', padding: t.space[1] },
  row: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: 'row',
    gap: t.space[5],
    paddingHorizontal: t.space[5],
    paddingTop: t.space[6],
  },
}));

function Logo({ logo }: { logo?: PileLogo }) {
  const s = useStyles();
  return (
    <View style={s.pad}>
      {logo?.uri ? (
        <Image
          source={{ uri: logo.uri }}
          resizeMode="contain"
          style={s.image}
        />
      ) : null}
    </View>
  );
}

export function TurnPile({ logos, label, onPress }: TurnPileProps) {
  const s = useStyles();
  const u = useUnit();
  const side = PILE * u;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={label}
      feedback="small"
      onPress={onPress}
      style={s.pile}
    >
      {PILE_BEHIND.map((layer, i) => {
        const logo = i === PILE_BEHIND.length - 1 ? logos[0] : logos[1];
        return (
          <FloatingCard
            key={i}
            width={side}
            rotate={layer.rotate}
            tint={logo?.tint}
            radius="lg"
            style={[s.layer, { left: layer.dx * u, top: layer.dy * u }]}
          >
            <Logo logo={logo} />
          </FloatingCard>
        );
      })}
    </PressableBase>
  );
}

export function PileRow({ children }: { children: React.ReactNode }) {
  const s = useStyles();
  return <View style={s.row}>{children}</View>;
}

export type BoardPile = {
  key: string;
  logos: readonly PileLogo[];
  request: RequestStripProps;
  current: boolean;
  label: string;
};

export type PileBoardProps = {
  piles: readonly BoardPile[];
  onRestore: (key: string) => void;
  onRollback: (key: string) => void;
  rollbackLabel: string;
};

const MINI = 70;
const MINI_SPOTS = [
  { x: 0, y: 0, rotate: -4, z: 1 },
  { x: 64, y: 4, rotate: 4, z: 0 },
  { x: 2, y: 64, rotate: 3, z: 2 },
  { x: 62, y: 66, rotate: -4, z: 3 },
];
const CELL = 182;
const BOX = 140;

const useBoardStyles = makeStyles((t) => ({
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
    rowGap: t.space[6],
    paddingTop: t.space[10],
  },
  cell: { alignItems: 'center', gap: t.space[6] },
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius['2xl'],
  },
  current: { borderWidth: t.lineWidth.selected, borderColor: t.colors.primary },
  undo: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9,
  },
  undoFace: {
    width: t.buttonSize.sm,
    height: t.buttonSize.sm,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.float,
  },
  pad: { flex: 1, alignSelf: 'stretch', padding: t.space[1] },
  image: { width: '100%', height: '100%' },
}));

export function PileBoard({
  piles,
  onRestore,
  onRollback,
  rollbackLabel,
}: PileBoardProps) {
  const t = useTheme();
  const s = useBoardStyles();
  const u = useUnit();
  const cell = CELL * u;
  const box = BOX * u;
  return (
    <View style={[s.board, { width: cell * 2 }]}>
      {piles.map((pile) => (
        <View key={pile.key} style={[s.cell, { width: cell }]}>
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={pile.label}
            accessibilityState={{ selected: pile.current }}
            feedback="small"
            onPress={() => onRestore(pile.key)}
            style={[
              s.box,
              { width: box + t.space[6], height: box + t.space[6] },
              pile.current && s.current,
            ]}
          >
            <View style={{ width: box, height: box }}>
              {MINI_SPOTS.map((spot, i) => {
                const logo = pile.logos[i];
                if (!logo) return null;
                return (
                  <FloatingCard
                    key={i}
                    frame={{
                      x: spot.x * u,
                      y: spot.y * u,
                      width: MINI * u,
                      rotate: spot.rotate,
                      z: spot.z,
                    }}
                    tint={logo.tint}
                    radius="lg"
                  >
                    <View style={s.pad}>
                      {logo.uri ? (
                        <Image
                          source={{ uri: logo.uri }}
                          resizeMode="contain"
                          style={s.image}
                        />
                      ) : null}
                    </View>
                  </FloatingCard>
                );
              })}
            </View>
          </PressableBase>
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={rollbackLabel}
            feedback="small"
            onPress={() => onRollback(pile.key)}
            style={[
              s.undo,
              {
                width: t.minTouchSize,
                height: t.minTouchSize,
                right: 0,
                top: -t.space[6],
              },
            ]}
          >
            <View style={s.undoFace}>
              <DeskGlyph
                icon="undo"
                color={t.icon.strong}
                size={t.iconSize.md}
              />
            </View>
          </PressableBase>
          <RequestStrip {...pile.request} wrap />
        </View>
      ))}
    </View>
  );
}
