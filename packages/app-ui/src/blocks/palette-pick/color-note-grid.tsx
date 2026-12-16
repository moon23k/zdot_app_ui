import { Text as RNText, View } from 'react-native';
import { CheckDisc } from '../../internal/check-disc';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { pickForeground } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type ColorNote = {
  key: string;
  color: string;
  code: string;
  name: string;
  nameKo: string;
};

export type ColorNoteGridProps = {
  items: readonly ColorNote[];
  value: string | null;
  onValueChange: (key: string) => void;
};

const WHITE = '#FFFFFF';
const CARD = 3 / 4;

const useStyles = makeStyles((t) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[2] },
  cell: { width: '31.6%', aspectRatio: CARD },
  card: {
    flex: 1,
    borderRadius: t.radius.lg,
    padding: t.space[2],
    justifyContent: 'space-between',
  },
  code: { ...t.typography.micro, fontFamily: t.fontFamily },
  nameKo: { ...t.typography.label, fontFamily: t.fontFamily },
  name: { ...t.typography.micro, fontFamily: t.fontFamily },
  soft: { opacity: 0.8 },
  ring: {
    position: 'absolute',
    top: -t.space[1],
    right: -t.space[1],
    bottom: -t.space[1],
    left: -t.space[1],
    borderRadius: t.radius.lg + t.space[1],
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.primary,
  },
  check: { position: 'absolute', top: t.space[2], right: t.space[2] },
}));

export function ColorNoteGrid({
  items,
  value,
  onValueChange,
}: ColorNoteGridProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View accessibilityRole="radiogroup" style={s.grid}>
      {items.map((item) => {
        const on = item.key === value;
        const ink = {
          color: pickForeground(item.color, t.colors.title, WHITE),
        };
        return (
          <View key={item.key} style={s.cell}>
            <PressableBase
              accessibilityRole="radio"
              accessibilityLabel={item.nameKo}
              accessibilityState={{ checked: on }}
              feedback="small"
              onPress={() => {
                if (!on) haptic('select');
                onValueChange(item.key);
              }}
              style={[s.card, { backgroundColor: item.color }]}
            >
              <RNText
                maxFontSizeMultiplier={t.maxFontScale}
                style={[s.code, ink, s.soft]}
              >
                {item.code}
              </RNText>
              <View>
                <RNText
                  maxFontSizeMultiplier={t.maxFontScale}
                  numberOfLines={1}
                  style={[s.nameKo, ink]}
                >
                  {item.nameKo}
                </RNText>
                <RNText
                  maxFontSizeMultiplier={t.maxFontScale}
                  numberOfLines={1}
                  style={[s.name, ink, s.soft]}
                >
                  {item.name}
                </RNText>
              </View>
              {on ? (
                <>
                  <View pointerEvents="none" style={s.ring} />
                  <CheckDisc size={t.space[5]} style={s.check} />
                </>
              ) : null}
            </PressableBase>
          </View>
        );
      })}
    </View>
  );
}
