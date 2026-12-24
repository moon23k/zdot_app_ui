import { useRef, type ComponentRef } from 'react';
import { View } from 'react-native';
import { CreditBadge } from '../../components/credit/credit';
import type { SectionAnchor } from '../../components/dropdown-menu/dropdown-menu';
import { Text } from '../../components/text/text';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useSelectMarker } from '../../internal/select-marker';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type StudioToolItem = {
  key: string;
  icon: IconSlot;
  label: string;
  onPress: (anchor?: SectionAnchor) => void;
  menu?: boolean;
  active?: boolean;
  accent?: boolean;
  disabled?: boolean;
  cost?: number | null;
};

export type StudioToolsProps = {
  items: readonly StudioToolItem[];
  docked?: boolean;
};

const useStyles = makeStyles((t) => ({
  bar: {
    paddingVertical: t.space[2],
    paddingHorizontal: t.space[2],
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  row: { flexDirection: 'row', gap: t.space[1] },
  inset: { paddingHorizontal: t.space[2] },
  cell: { flex: 1 },
  item: {
    alignItems: 'center',
    gap: t.space[1],
    paddingVertical: t.space[1],
  },
  circle: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.background,
  },
  priced: { gap: t.space[3] },
  accent: { backgroundColor: t.colors.primaryTint },
  cost: { position: 'absolute', right: -t.space[3], bottom: -t.space[2] },
}));

export function StudioTools({ items, docked = true }: StudioToolsProps) {
  const t = useTheme();
  const s = useStyles();
  const mark = useSelectMarker();
  const cells = useRef<Record<string, ComponentRef<typeof View> | null>>({});
  const priced = items.some((item) => item.cost != null);
  const press = (item: StudioToolItem) => {
    const cell = item.menu ? cells.current[item.key] : null;
    if (!cell) {
      item.onPress();
      return;
    }
    cell.measureInWindow((x, y, width, height) =>
      item.onPress({ x, y, width, height })
    );
  };
  return (
    <View accessibilityRole="toolbar" style={[s.row, docked ? s.bar : s.inset]}>
      {items.map((item) => {
        const hot = !item.disabled && (item.active || item.accent);
        const color = item.disabled
          ? t.icon.disabled
          : hot
            ? t.icon.accent
            : t.icon.default;
        const tone = item.disabled ? 'disabled' : hot ? 'primary' : 'title';
        return (
          <View
            key={item.key}
            ref={(node) => {
              cells.current[item.key] = node;
            }}
            collapsable={false}
            style={s.cell}
          >
            <PressableBase
              onPress={() => press(item)}
              disabled={item.disabled}
              disabledStyle={{}}
              feedback="small"
              accessibilityLabel={item.label}
              accessibilityState={
                item.active === undefined
                  ? undefined
                  : { selected: item.active }
              }
              style={[s.item, priced && s.priced]}
            >
              <View
                style={[s.circle, hot && (item.active ? mark.on : s.accent)]}
              >
                {renderIcon(item.icon, { color, size: t.iconSize.md })}
                {item.cost != null ? (
                  <CreditBadge
                    value={item.cost}
                    disabled={item.disabled}
                    style={s.cost}
                  />
                ) : null}
              </View>
              <Text variant="caption" numberOfLines={1} tone={tone}>
                {item.label}
              </Text>
            </PressableBase>
          </View>
        );
      })}
    </View>
  );
}
