import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../../components/text/text';
import { CheckDisc } from '../../internal/check-disc';
import { ChevronGlyph, SparklesGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { withAlpha } from '../../utils/color';
import { makeStyles } from '../../utils/styles';

export type ChoiceRailItem = {
  key: string;
  label?: string;
  accessibilityLabel?: string;
  selected: boolean;
  disabled?: boolean;
  made?: boolean;
  madeLabel?: string;
  onPress?: () => void;
  more?: { label: string; onPress: () => void };
  children: ReactNode;
};

export type ChoiceRailProps = {
  items: readonly ChoiceRailItem[];
  width: number;
  height: number;
  mark?: 'pick' | 'toggle';
  markAt?: 'top' | 'bottom';
  style?: StyleProp<ViewStyle>;
};

const MARK = 16;
const MARK_RING = 2;
const MORE = 28;
const MADE_FILL = 0.45;

const useStyles = makeStyles((t) => ({
  row: {
    gap: t.layout.itemGap,
    paddingHorizontal: t.layout.screenX,
  },
  cell: { gap: t.space[1] },
  tile: {
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    borderWidth: t.lineWidth.selected,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  on: { borderColor: t.colors.primary },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  off: { opacity: t.opacity.disabled },
  mark: { position: 'absolute', top: t.space[2], right: t.space[2] },
  markBottom: { position: 'absolute', bottom: t.space[2], right: t.space[2] },
  more: {
    position: 'absolute',
    right: t.space[2],
    bottom: t.space[2],
    width: MORE,
    height: MORE,
    borderRadius: MORE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  made: {
    position: 'absolute',
    left: t.space[2],
    bottom: t.space[2],
    width: t.space[6],
    height: t.space[6],
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(t.colors.title, MADE_FILL),
  },
  label: { textAlign: 'center' },
}));

export function ChoiceRail({
  items,
  width,
  height,
  mark = 'pick',
  markAt = 'top',
  style,
}: ChoiceRailProps) {
  const t = useTheme();
  const s = useStyles();
  const toggle = mark === 'toggle';
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.row}
      style={style}
    >
      {items.map((item) => (
        <View key={item.key} style={[s.cell, { width }]}>
          <PressableBase
            onPress={item.onPress}
            disabled={item.disabled || !item.onPress}
            disabledStyle={{}}
            accessibilityRole={toggle ? 'checkbox' : 'radio'}
            accessibilityLabel={item.accessibilityLabel ?? item.label}
            accessibilityState={{
              checked: item.selected,
              disabled: !!item.disabled,
            }}
            style={[s.tile, { width, height }, item.selected && s.on]}
          >
            <View pointerEvents="none" style={[s.fill, item.disabled && s.off]}>
              {item.children}
            </View>
            {item.made ? (
              <View
                accessible
                accessibilityLabel={item.madeLabel ?? 'AI'}
                style={s.made}
              >
                <SparklesGlyph
                  color={t.colors.primaryForeground}
                  size={t.iconSize.sm}
                />
              </View>
            ) : null}
            {item.selected ? (
              <CheckDisc
                size={MARK}
                ring={MARK_RING}
                style={markAt === 'bottom' ? s.markBottom : s.mark}
              />
            ) : null}
            {item.more ? (
              <PressableBase
                onPress={item.more.onPress}
                accessibilityRole="button"
                accessibilityLabel={item.more.label}
                hitSlop={t.space[2]}
                style={s.more}
              >
                <ChevronGlyph color={t.icon.default} size={t.iconSize.sm} />
              </PressableBase>
            ) : null}
          </PressableBase>
          {item.label ? (
            <Text
              variant="caption"
              tone={
                item.disabled ? 'disabled' : item.selected ? 'primary' : 'muted'
              }
              numberOfLines={1}
              style={s.label}
            >
              {item.label}
            </Text>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}
