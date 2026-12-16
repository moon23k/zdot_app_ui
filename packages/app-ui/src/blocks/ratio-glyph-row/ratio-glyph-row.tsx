import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type RatioGlyphShape = 'rect' | 'round' | 'arch' | 'circle';

export type RatioGlyphItem = {
  key: string;
  label: string;
  ratio?: number | 'original';
  shape?: RatioGlyphShape;
};

export type RatioGlyphRowProps = {
  items: readonly RatioGlyphItem[];
  value: string;
  onValueChange: (key: string) => void;
  originalRatio?: number;
  fit?: boolean;
  style?: StyleProp<ViewStyle>;
};

const CELL = 76;
const GLYPH = 58;
const BOX = 44;
const SQUARE = 28;
const LONG = 34;
const ORIGINAL = 32;
const CORNER = 2;
const ROUND = 8;
const DASH = '3 2.5';

const useStyles = makeStyles((t) => ({
  row: { gap: t.space[2], paddingHorizontal: t.space[4] },
  item: { width: CELL, alignItems: 'center', gap: t.space[2] },
  cell: {
    width: CELL,
    height: CELL,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.xl,
  },
  fitRow: { flexDirection: 'row', gap: t.space[1] },
  fitItem: { flex: 1, alignItems: 'center', gap: t.space[2] },
  fitCell: {
    width: '100%',
    maxWidth: CELL,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.xl,
  },
  on: { backgroundColor: t.colors.background },
  label: { fontVariant: ['tabular-nums'] },
}));

export function ratioGlyphSize(ratio: number, long = LONG) {
  if (Math.abs(ratio - 1) < 0.01) return { width: SQUARE, height: SQUARE };
  return ratio > 1
    ? { width: long, height: long / ratio }
    : { width: long * ratio, height: long };
}

function Figure({
  item,
  stroke,
  width,
  originalRatio,
}: {
  item: RatioGlyphItem;
  stroke: string;
  width: number;
  originalRatio: number;
}) {
  const mid = BOX / 2;
  const half = SQUARE / 2;
  let body;
  if (item.shape === 'circle') {
    body = <Circle cx={mid} cy={mid} r={half} />;
  } else if (item.shape === 'arch') {
    body = (
      <Path
        d={`M${mid - half} ${mid + half}V${mid}a${half} ${half} 0 0 1 ${SQUARE} 0V${mid + half}Z`}
      />
    );
  } else if (item.shape === 'round' || item.shape === 'rect') {
    body = (
      <Rect
        x={mid - half}
        y={mid - half}
        width={SQUARE}
        height={SQUARE}
        rx={item.shape === 'round' ? ROUND : 0}
      />
    );
  } else {
    const original = item.ratio === 'original';
    const ratio =
      typeof item.ratio === 'number' && item.ratio > 0 ? item.ratio : 1;
    const size = original
      ? ratioGlyphSize(originalRatio, ORIGINAL)
      : ratioGlyphSize(ratio);
    body = (
      <Rect
        x={mid - size.width / 2}
        y={mid - size.height / 2}
        width={size.width}
        height={size.height}
        rx={CORNER}
        strokeDasharray={original ? DASH : undefined}
      />
    );
  }
  return (
    <Svg
      width={GLYPH}
      height={GLYPH}
      viewBox={`0 0 ${BOX} ${BOX}`}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
    >
      {body}
    </Svg>
  );
}

export function RatioGlyphRow({
  items,
  value,
  onValueChange,
  originalRatio = 3 / 2,
  fit = false,
  style,
}: RatioGlyphRowProps) {
  const t = useTheme();
  const s = useStyles();
  const cells = items.map((item) => {
    const on = item.key === value;
    return (
      <PressableBase
        key={item.key}
        onPress={() => onValueChange(item.key)}
        feedback="small"
        accessibilityRole="radio"
        accessibilityLabel={item.label}
        accessibilityState={{ checked: on }}
        style={fit ? s.fitItem : s.item}
      >
        <View style={[fit ? s.fitCell : s.cell, on && s.on]}>
          <Figure
            item={item}
            stroke={on ? t.colors.title : t.colors.faint}
            width={on ? t.lineWidth.selected : t.iconStroke.md}
            originalRatio={originalRatio}
          />
        </View>
        <Text
          variant="label"
          tone={on ? 'title' : 'muted'}
          weight={on ? 'strong' : 'regular'}
          numberOfLines={1}
          style={s.label}
        >
          {item.label}
        </Text>
      </PressableBase>
    );
  });
  if (fit) {
    return (
      <View accessibilityRole="radiogroup" style={[s.fitRow, style]}>
        {cells}
      </View>
    );
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      contentContainerStyle={s.row}
      style={style}
    >
      {cells}
    </ScrollView>
  );
}
