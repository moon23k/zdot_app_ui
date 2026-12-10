import { View } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { FloatingCard, type CardFrame } from './floating-card';
import { LogoArt, useLogoStage, type LogoShape } from './logo-art';
import { scaled, useUnit } from './stage';

export type DeskLogo = {
  key: string;
  uri?: string;
  tint?: string | null;
  palette: readonly string[];
  shape: LogoShape;
  pending?: boolean;
  label: string;
};

export type LogoSpreadProps = {
  items: readonly DeskLogo[];
  lifted?: string | null;
  chosen?: string | null;
  onLift?: (key: string | null) => void;
  lower?: boolean;
  focus?: 'edit' | 'input' | null;
};

const STAGE = { width: 390, height: 520 };
const SPREAD = [
  { x: 27, y: 141, width: 168, rotate: -4, z: 2 },
  { x: 188, y: 153, width: 168, rotate: 5, z: 1 },
  { x: 35, y: 314, width: 170, rotate: 3, z: 3 },
  { x: 184, y: 326, width: 170, rotate: -5, z: 4 },
];
const BACK = [
  { x: 12, y: 150, width: 150, rotate: -6, z: 1 },
  { x: 222, y: 154, width: 148, rotate: 5, z: 1 },
  { x: 31, y: 333, width: 150, rotate: 3, z: 2 },
  { x: 210, y: 346, width: 152, rotate: -6, z: 2 },
];
const LIFT = { x: 68, y: 186, width: 254, rotate: 0, z: 10 };
const FOCUS = {
  edit: { x: 90, y: 54, width: 210, rotate: 0, z: 10 },
  input: { x: 120, y: 30, width: 150, rotate: 0, z: 10 },
};
const LOWER = 35;

const useStyles = makeStyles(() => ({
  stage: { alignSelf: 'center' },
}));

function Card({
  item,
  index,
  frame,
  selected,
  onPress,
}: {
  item: DeskLogo;
  index: number;
  frame: CardFrame;
  selected: boolean;
  onPress?: () => void;
}) {
  const stage = useLogoStage(!!item.pending || !item.uri, index);
  return (
    <FloatingCard
      frame={frame}
      tint={stage === 'done' ? item.tint : item.palette[0]}
      selected={selected}
      onPress={item.pending ? undefined : onPress}
      accessibilityLabel={item.label}
    >
      <LogoArt
        stage={stage}
        uri={item.uri}
        palette={item.palette}
        shape={item.shape}
      />
    </FloatingCard>
  );
}

export function LogoSpread({
  items,
  lifted,
  chosen,
  onLift,
  lower = false,
  focus = null,
}: LogoSpreadProps) {
  const s = useStyles();
  const u = useUnit();
  const down = lower ? LOWER : 0;
  return (
    <View
      style={[s.stage, { width: STAGE.width * u, height: STAGE.height * u }]}
    >
      {items.slice(0, SPREAD.length).map((item, i) => {
        const up = lifted === item.key;
        const base = up
          ? focus
            ? FOCUS[focus]
            : LIFT
          : lifted
            ? BACK[i]!
            : SPREAD[i]!;
        const frame = scaled(u, {
          ...base,
          y: base.y + (up && focus ? 0 : down),
        });
        const hidden = focus && lifted && !up;
        if (hidden) return null;
        return (
          <Card
            key={item.key}
            item={item}
            index={i}
            frame={frame}
            selected={chosen === item.key}
            onPress={onLift ? () => onLift(up ? null : item.key) : undefined}
          />
        );
      })}
    </View>
  );
}
