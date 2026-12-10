import { Image, View } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph } from './desk-icons';
import { FloatingCard } from './floating-card';
import { scaled, useUnit } from './stage';

export type HeaderSlotProps = {
  logo?: string;
  tint?: string | null;
  scenes: readonly { key: string; uri: string; label: string }[];
  applied: boolean;
  label: string;
};

const STAGE = { width: 390, height: 520 };
const SCENES = [
  { x: 22, y: 202, width: 152, height: 152, rotate: -6, z: 1 },
  { x: 216, y: 202, width: 152, height: 152, rotate: 6, z: 1 },
  { x: 97, y: 190, width: 196, height: 180, rotate: 0, z: 2 },
];
const HEADER = { x: 22, y: 367, width: 346, height: 95 };
const SLOT = { width: 154, height: 66 };

const useStyles = makeStyles((t) => ({
  stage: { alignSelf: 'center' },
  scene: {
    flex: 1,
    alignSelf: 'stretch',
    padding: t.space[1] + t.space[1] / 2,
  },
  photo: { flex: 1, borderRadius: t.radius.lg, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  bar: {
    flex: 1,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.space[8],
  },
  slot: { alignItems: 'center', justifyContent: 'center', padding: t.space[2] },
}));

export function HeaderSlot({
  logo,
  tint,
  scenes,
  applied,
  label,
}: HeaderSlotProps) {
  const t = useTheme();
  const s = useStyles();
  const u = useUnit();
  const order =
    scenes.length >= 3
      ? [scenes[1], scenes[2], scenes[0]]
      : scenes.length === 2
        ? [scenes[1], undefined, scenes[0]]
        : [undefined, undefined, scenes[0]];
  return (
    <View
      style={[s.stage, { width: STAGE.width * u, height: STAGE.height * u }]}
    >
      {order.map((scene, i) =>
        scene ? (
          <FloatingCard
            key={scene.key}
            frame={scaled(u, SCENES[i]!)}
            tint={tint}
            radius="2xl"
            accessibilityLabel={scene.label}
          >
            <View style={s.scene}>
              <View style={s.photo}>
                <Image
                  source={{ uri: scene.uri }}
                  resizeMode="cover"
                  style={s.fill}
                />
              </View>
            </View>
          </FloatingCard>
        ) : null
      )}
      <FloatingCard
        frame={scaled(u, { ...HEADER, z: 5 })}
        tint={tint}
        radius="2xl"
        accessibilityLabel={label}
      >
        <View style={s.bar}>
          <DeskGlyph icon="menu" color={t.icon.strong} size={t.iconSize.lg} />
          <FloatingCard
            width={SLOT.width * u}
            height={SLOT.height * u}
            selected={applied}
            radius="xl"
            style={{ boxShadow: 'none' }}
          >
            <View
              style={[
                s.slot,
                { width: SLOT.width * u, height: SLOT.height * u },
              ]}
            >
              {logo ? (
                <Image
                  source={{ uri: logo }}
                  resizeMode="contain"
                  style={s.fill}
                />
              ) : null}
            </View>
          </FloatingCard>
          <DeskGlyph icon="bag" color={t.icon.strong} size={t.iconSize.lg} />
        </View>
      </FloatingCard>
    </View>
  );
}
