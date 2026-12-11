import type { ReactNode } from 'react';
import { Image, View } from 'react-native';
import { Text } from '../../components/text/text';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph } from './desk-icons';
import { FloatingCard } from './floating-card';
import { RuleGlyph } from './harmony-wheel';
import { PaletteBands } from './palette-bands';
import type { PileLogo } from './turn-pile';
import { useUnit } from './stage';

export type EditKind = 'again' | 'swap' | 'similar';

export type EditChoicesProps = {
  value: EditKind | null;
  onChange: (value: EditKind) => void;
  current: readonly PileLogo[];
  styles: readonly string[];
  colors: readonly string[];
  base?: PileLogo;
};

const OPTION = { width: 106, height: 132 };
const LABELS: Record<EditKind, string> = {
  again: '다시',
  swap: '하나 바꾸기',
  similar: '비슷하게',
};

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: t.space[3],
  },
  option: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingTop: t.space[4],
    gap: t.space[3],
  },
  vis: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: t.space[2],
    paddingBottom: t.space[3],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: t.space[1],
  },
  stack: { flexDirection: 'row', alignItems: 'center' },
  image: { width: '100%', height: '100%' },
  mini: {
    overflow: 'hidden',
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.liftSm,
  },
  small: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    padding: t.space[2],
  },
  badge: {
    position: 'absolute',
    right: t.space[1],
    bottom: t.space[1],
    width: BADGE,
    height: BADGE,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.liftSm,
  },
}));

export function ThumbStack({
  uris,
  side,
  round = false,
}: {
  uris: readonly string[];
  side: number;
  round?: boolean;
}) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.stack}>
      {uris.slice(0, 3).map((uri, i) => (
        <Image
          key={`${uri}-${i}`}
          source={{ uri }}
          style={{
            width: side,
            height: side,
            borderRadius: round ? side / 2 : t.radius.lg,
            marginLeft: i ? -side * 0.4 : 0,
            borderWidth: t.lineWidth.focus,
            borderColor: t.colors.surface,
          }}
        />
      ))}
    </View>
  );
}

function MiniLogo({ logo, side }: { logo?: PileLogo; side: number }) {
  const s = useStyles();
  return (
    <View style={[s.mini, { width: side, height: side }]}>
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

export function EditChoices({
  value,
  onChange,
  current,
  styles,
  colors,
  base,
}: EditChoicesProps) {
  const t = useTheme();
  const s = useStyles();
  const u = useUnit();
  const w = OPTION.width * u;
  const h = OPTION.height * u;
  const visuals: Record<EditKind, ReactNode> = {
    again: (
      <View style={[s.grid, { width: w * 0.66 }]}>
        {current.slice(0, 4).map((logo, i) => (
          <MiniLogo key={i} logo={logo} side={w * 0.3} />
        ))}
      </View>
    ),
    swap: (
      <View style={s.stack}>
        <ThumbStack uris={styles} side={w * 0.4} />
        <View
          style={{ width: w * 0.3, height: w * 0.4, marginLeft: -w * 0.08 }}
        >
          <PaletteBands colors={colors.slice(0, 3)} gap={1} />
        </View>
      </View>
    ),
    similar: <MiniLogo logo={base} side={w * 0.6} />,
  };
  return (
    <View accessibilityRole="radiogroup" style={s.row}>
      {(['again', 'swap', 'similar'] as const).map((kind) => (
        <FloatingCard
          key={kind}
          width={w}
          height={h}
          radius="2xl"
          selected={value === kind}
          faded={kind === 'similar' && !base}
          onPress={
            kind === 'similar' && !base ? undefined : () => onChange(kind)
          }
          accessibilityLabel={LABELS[kind]}
        >
          <View style={s.option}>
            <DeskGlyph icon={kind} color={t.icon.strong} size={t.iconSize.lg} />
            <View style={s.vis}>{visuals[kind]}</View>
          </View>
        </FloatingCard>
      ))}
    </View>
  );
}

export type ChoiceItem = {
  key: string;
  label: string;
  uris?: readonly string[];
  colors?: readonly string[];
  sample?: { text: string; fontFamily?: string };
  logo?: PileLogo;
  wheel?: readonly number[];
  round?: boolean;
};

export type ChoiceRowProps = {
  items: readonly ChoiceItem[];
  selected: readonly string[];
  onPress: (key: string) => void;
  tall?: boolean;
};

const CHOICE = { width: 72, height: 80, tall: 96 };
const BADGE = 28;

export function ChoiceRow({
  items,
  selected,
  onPress,
  tall = false,
}: ChoiceRowProps) {
  const t = useTheme();
  const s = useStyles();
  const u = useUnit();
  const w = CHOICE.width * u;
  const h = (tall ? CHOICE.tall : CHOICE.height) * u;
  return (
    <View style={s.row}>
      {items.map((item) => (
        <FloatingCard
          key={item.key}
          width={w}
          height={h}
          radius="xl"
          selected={selected.includes(item.key)}
          onPress={() => onPress(item.key)}
          accessibilityLabel={item.label}
        >
          <View style={s.small}>
            {item.logo ? (
              <MiniLogo logo={item.logo} side={w * 0.7} />
            ) : item.colors ? (
              <PaletteBands
                colors={item.colors}
                direction={tall ? 'column' : 'row'}
                gap={1}
              />
            ) : item.sample ? (
              <Text
                variant="display"
                tone="title"
                style={
                  item.sample.fontFamily
                    ? { fontFamily: item.sample.fontFamily }
                    : null
                }
              >
                {item.sample.text}
              </Text>
            ) : item.uris && item.uris.length > 1 ? (
              <ThumbStack uris={item.uris} side={w * 0.5} round={item.round} />
            ) : item.uris?.[0] ? (
              <Image
                source={{ uri: item.uris[0] }}
                resizeMode="cover"
                style={[s.image, s.mini]}
              />
            ) : null}
          </View>
          {item.wheel ? (
            <View pointerEvents="none" style={s.badge}>
              <RuleGlyph
                angles={item.wheel}
                size={BADGE * 0.7}
                color={t.colors.mutedForeground}
              />
            </View>
          ) : null}
        </FloatingCard>
      ))}
    </View>
  );
}
