import { View } from 'react-native';
import { ChevronGlyph, PlusGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type EmptySlotsSize = 'oneLine' | 'twoLine' | 'photo';

export type EmptySlotsProps = {
  label: string;
  onAdd: () => void;
  count?: number;
  size?: EmptySlotsSize;
  icon?: IconSlot;
  nav?: boolean;
  testID?: string;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[2] },
  slot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: t.layout.screenX,
    borderRadius: t.radius.lg,
    borderWidth: t.lineWidth.focus,
    borderStyle: 'dashed',
    borderColor: t.colors.input,
  },
  oneLine: { minHeight: t.listRow.oneLine },
  twoLine: { minHeight: t.listRow.twoLine },
  photo: { minHeight: t.listRow.threeLine },
  label: { flex: 1 },
}));

export function EmptySlots({
  label,
  onAdd,
  count = 2,
  size = 'twoLine',
  icon = PlusGlyph,
  nav,
  testID = 'empty-slots',
}: EmptySlotsProps) {
  const t = useTheme();
  const s = useStyles();
  const slot = [s.slot, s[size]];
  return (
    <View testID={testID} style={s.root}>
      <PressableBase
        onPress={onAdd}
        feedback="small"
        accessibilityRole="button"
        accessibilityLabel={label}
        style={slot}
      >
        {renderIcon(icon, { color: t.icon.muted, size: t.iconSize.md })}
        <Text variant="body" tone="title" numberOfLines={1} style={s.label}>
          {label}
        </Text>
        {nav ? (
          <ChevronGlyph color={t.icon.muted} size={t.iconFixed.rowEnd} />
        ) : null}
      </PressableBase>
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          testID={`${testID}-empty`}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          aria-hidden
          style={slot}
        />
      ))}
    </View>
  );
}
