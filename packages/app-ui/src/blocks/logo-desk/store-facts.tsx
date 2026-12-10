import { Image, Text, View, type ImageSourcePropType } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph } from './desk-icons';
import { FloatingCard } from './floating-card';
import { PaletteBands } from './palette-bands';
import { scaled, useUnit } from './stage';

export type StoreFactsProps = {
  name: string;
  palette: readonly string[];
  fontFamily?: string;
  industry?: ImageSourcePropType;
};

const STAGE = { width: 390, height: 590 };
const FRAMES = {
  name: { x: 75, y: 99, width: 240, height: 156, rotate: -2 },
  industry: { x: 35, y: 282, width: 154, height: 154, rotate: 3, z: 1 },
  palette: { x: 202, y: 268, width: 154, height: 154, rotate: -4, z: 2 },
  font: { x: 118, y: 448, width: 172, height: 128, rotate: 2, z: 3 },
};

const ART_SCALE = 1.7;

const useStyles = makeStyles((t) => ({
  stage: { alignSelf: 'center' },
  name: {
    fontFamily: t.fontFamily,
    fontWeight: t.weight.regular,
    color: t.colors.point,
    fontSize: t.typography.hero.fontSize * ART_SCALE,
    lineHeight: t.typography.hero.lineHeight * ART_SCALE,
    paddingHorizontal: t.space[5],
  },
  sample: {
    fontFamily: t.fontFamily,
    fontWeight: t.weight.regular,
    color: t.colors.point,
    fontSize: t.typography.display.fontSize * ART_SCALE,
    lineHeight: t.typography.display.lineHeight * ART_SCALE,
  },
  pad: { flex: 1, alignSelf: 'stretch', padding: t.space[4] },
  art: { width: '62%', height: '62%' },
}));

export function StoreFacts({
  name,
  palette,
  fontFamily,
  industry,
}: StoreFactsProps) {
  const t = useTheme();
  const s = useStyles();
  const u = useUnit();
  const main = palette[0] ?? null;
  return (
    <View
      style={[s.stage, { width: STAGE.width * u, height: STAGE.height * u }]}
    >
      <FloatingCard
        frame={scaled(u, FRAMES.name)}
        tint={main}
        accessibilityLabel={name}
      >
        <Text
          maxFontSizeMultiplier={1}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[s.name, fontFamily ? { fontFamily } : null]}
        >
          {name}
        </Text>
      </FloatingCard>
      <FloatingCard
        frame={scaled(u, FRAMES.industry)}
        accessibilityLabel="업종"
      >
        {industry ? (
          <Image source={industry} resizeMode="contain" style={s.art} />
        ) : (
          <DeskGlyph
            icon="store"
            color={t.icon.strong}
            size={t.iconSize.lg * 3}
          />
        )}
      </FloatingCard>
      <FloatingCard
        frame={scaled(u, FRAMES.palette)}
        tint={main}
        accessibilityLabel="사이트 색"
      >
        <View style={s.pad}>
          <PaletteBands colors={palette} />
        </View>
      </FloatingCard>
      <FloatingCard
        frame={scaled(u, FRAMES.font)}
        accessibilityLabel="사이트 서체"
      >
        <Text
          maxFontSizeMultiplier={1}
          style={[s.sample, fontFamily ? { fontFamily } : null]}
        >
          가 Aa
        </Text>
      </FloatingCard>
    </View>
  );
}
