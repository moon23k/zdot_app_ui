import { useContext } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import {
  BleedContext,
  LiftContext,
  useGroupLead,
  useSectionLevel,
} from '../../internal/surface';
import { apart, textBox } from '../../theme/rhythm';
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
  grouped: {
    marginBottom:
      -(t.listRow.oneLine - textBox(t.typography.body.fontSize)) / 2,
  },
  label: { flexShrink: 1 },
  face: {
    position: 'absolute',
    top: -t.layout.screenX,
    bottom: -t.layout.screenX,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.softUp,
  },
}));

export function MenuGrid({ title, items, style }: MenuGridProps) {
  const t = useTheme();
  const s = useStyles();
  const level = useSectionLevel() !== null;
  const group = useGroupLead(!!title && level);
  const bleed = useContext(BleedContext);
  const lifted = useContext(LiftContext) && group > 0;
  const side = Math.max(t.layout.screenX - bleed, 0);
  return (
    <View
      style={[
        group > 0 && { marginTop: apart(t, group, 'bodyLg') },
        lifted && { paddingHorizontal: side + t.layout.screenX },
        style,
      ]}
    >
      {lifted ? (
        <View
          pointerEvents="none"
          style={[s.face, { left: side, right: side }]}
        />
      ) : null}
      <View style={s.root}>
        {title ? (
          <Text variant="bodyLg" weight="regular">
            {title}
          </Text>
        ) : null}
        <View style={[s.grid, group > 0 && s.grouped]}>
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
    </View>
  );
}
