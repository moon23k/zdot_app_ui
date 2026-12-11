import { Image, View } from 'react-native';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { DeskGlyph } from './desk-icons';
import { FloatingCard } from './floating-card';
import { useUnit } from './stage';
import { TintedLogo, type Recolor } from './tinted-logo';

export type ColorShiftProps = {
  uri: string;
  tint?: string | null;
  to: Recolor;
  label: string;
};

const FROM = { width: 78, height: 52 };
const TO = { width: 126, height: 84 };

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[4],
    paddingVertical: t.space[4],
  },
  pad: { flex: 1, alignSelf: 'stretch', padding: t.space[2] },
  image: { width: '100%', height: '100%' },
  fill: { flex: 1, alignSelf: 'stretch' },
}));

export function ColorShift({ uri, tint, to, label }: ColorShiftProps) {
  const t = useTheme();
  const s = useStyles();
  const u = useUnit();
  return (
    <View accessibilityLabel={label} style={s.row}>
      <FloatingCard
        width={FROM.width * u}
        height={FROM.height * u}
        radius="lg"
        tint={tint}
      >
        <View style={s.pad}>
          <Image source={{ uri }} resizeMode="contain" style={s.image} />
        </View>
      </FloatingCard>
      <DeskGlyph
        icon="arrow"
        color={t.colors.mutedForeground}
        size={t.iconSize.lg}
      />
      <FloatingCard
        width={TO.width * u}
        height={TO.height * u}
        radius="xl"
        tint={to.ground}
        ground={to.ground}
      >
        <TintedLogo
          uri={uri}
          mark={tint}
          ink={to.ink}
          ground={to.ground}
          style={s.fill}
        />
      </FloatingCard>
    </View>
  );
}
