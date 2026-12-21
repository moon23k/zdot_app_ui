import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../components/text/text';
import type { IconRenderProps } from '../internal/icon';
import { COPY } from '../internal/lucide-icons';
import { PressableBase } from '../internal/pressable-base';
import { vectorGlyph, type IconNode } from '../internal/vector-glyph';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';

export type AxisGlyph = 'space' | 'mood' | 'depth';

export type AxisTab = { key: string; label: string; glyph?: AxisGlyph };

export type AxisTabsProps = {
  items: readonly AxisTab[];
  selected: string | null;
  onSelect: (key: string) => void;
  style?: StyleProp<ViewStyle>;
};

export const AXIS_TAB_SIZE = 62;

const DOT = 4;
const GLYPH = 20;

const SPACE: IconNode = [
  ['path', { d: 'M4 6v12' }],
  ['path', { d: 'M20 6v12' }],
  ['path', { d: 'M8 12h8' }],
];

const MOOD: IconNode = [['path', { d: 'M5 19v-8a6 6 0 0 1 6-6h8' }]];

const glyphs: Record<AxisGlyph, (p: IconRenderProps) => ReactNode> = {
  space: vectorGlyph(SPACE),
  mood: vectorGlyph(MOOD),
  depth: vectorGlyph(COPY),
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: t.space[8],
  },
  tab: {
    width: AXIS_TAB_SIZE,
    alignItems: 'center',
    gap: t.space[1],
    paddingTop: t.space[3],
    paddingBottom: t.space[1],
  },
  label: { letterSpacing: t.typography.caption.letterSpacing },
  dot: {
    position: 'absolute',
    top: 0,
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: t.colors.primary,
  },
}));

export function AxisTabs({ items, selected, onSelect, style }: AxisTabsProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View accessibilityRole="tablist" style={[s.root, style]}>
      {items.map((item) => {
        const on = item.key === selected;
        const Glyph = item.glyph ? glyphs[item.glyph] : null;
        return (
          <PressableBase
            key={item.key}
            onPress={() => onSelect(item.key)}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: on }}
            style={s.tab}
          >
            {on ? <View style={s.dot} /> : null}
            {Glyph ? (
              <Glyph
                size={GLYPH}
                color={on ? t.colors.title : t.colors.faint}
              />
            ) : null}
            <Text
              variant="caption"
              tone={on ? 'title' : 'muted'}
              numberOfLines={1}
              maxFontSizeMultiplier={1}
              style={s.label}
            >
              {item.label}
            </Text>
          </PressableBase>
        );
      })}
    </View>
  );
}
