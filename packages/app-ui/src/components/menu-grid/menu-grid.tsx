import { View, type StyleProp, type ViewStyle } from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type MenuGridItem = {
  key: string;
  icon: IconSlot;
  label: string;
  flag?: { label: string; alert?: boolean };
  onPress?: () => void;
};

export type MenuGridProps = {
  title?: string;
  items: readonly MenuGridItem[];
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[1] },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: '50%',
    minHeight: t.listRow.oneLine,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
  },
  label: { flexShrink: 1 },
}));

export function MenuGrid({ title, items, style }: MenuGridProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      {title ? (
        <Text variant="bodyLg" weight="regular">
          {title}
        </Text>
      ) : null}
      <View style={s.grid}>
        {items.map((item) => (
          <PressableBase
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={
              item.flag ? `${item.label}, ${item.flag.label}` : item.label
            }
            feedback="small"
            onPress={item.onPress}
            style={s.cell}
          >
            {renderIcon(item.icon, {
              color: t.icon.default,
              size: t.iconSize.md,
            })}
            <Text numberOfLines={1} weight="regular" style={s.label}>
              {item.label}
            </Text>
            {item.flag ? (
              <Text
                variant="eyebrow"
                weight="regular"
                tone={item.flag.alert ? 'danger' : 'muted'}
              >
                {item.flag.label}
              </Text>
            ) : null}
          </PressableBase>
        ))}
      </View>
    </View>
  );
}
