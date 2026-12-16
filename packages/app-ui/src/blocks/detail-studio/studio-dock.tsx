import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '../../components/text/text';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type StudioDockItem = {
  key: string;
  icon: IconSlot;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
};

export type StudioDockProps = {
  items: readonly StudioDockItem[];
  bottomInset?: number;
  floating?: boolean;
};

const useStyles = makeStyles((t) => ({
  dock: {
    flexDirection: 'row',
    paddingTop: t.space[1],
    paddingHorizontal: t.space[2],
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  float: { paddingHorizontal: t.space[4] },
  card: {
    flexDirection: 'row',
    paddingVertical: t.space[1],
    paddingHorizontal: t.space[2],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  tool: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[1],
    paddingVertical: t.space[2],
    borderRadius: t.radius.md,
  },
  on: { backgroundColor: t.colors.muted },
}));

export function StudioDock({
  items,
  bottomInset = 0,
  floating,
}: StudioDockProps) {
  const t = useTheme();
  const s = useStyles();
  const tools = items.map((item) => {
    const color = item.disabled
      ? t.icon.disabled
      : item.active
        ? t.icon.accent
        : t.icon.default;
    const tone = item.disabled ? 'disabled' : item.active ? 'primary' : 'title';
    return (
      <PressableBase
        key={item.key}
        onPress={item.onPress}
        disabled={item.disabled}
        disabledStyle={{}}
        accessibilityLabel={item.label}
        accessibilityState={
          item.active === undefined ? undefined : { selected: item.active }
        }
        feedback="small"
        style={[s.tool, item.active ? s.on : null]}
      >
        {renderIcon(item.icon, { color, size: t.iconSize.lg })}
        <Text variant="caption" tone={tone} numberOfLines={1}>
          {item.label}
        </Text>
      </PressableBase>
    );
  });
  if (floating) {
    return (
      <View
        pointerEvents="box-none"
        style={[s.float, { paddingBottom: Math.max(bottomInset, t.space[4]) }]}
      >
        <View accessibilityRole="toolbar" style={s.card}>
          {tools}
        </View>
      </View>
    );
  }
  return (
    <View
      accessibilityRole="toolbar"
      style={[s.dock, { paddingBottom: Math.max(bottomInset, t.space[2]) }]}
    >
      {tools}
    </View>
  );
}

export type FloatingDockProps = {
  children: ReactNode;
  bottomInset?: number;
};

export function FloatingDock({ children, bottomInset = 0 }: FloatingDockProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View
      pointerEvents="box-none"
      style={[s.float, { paddingBottom: Math.max(bottomInset, t.space[4]) }]}
    >
      {children}
    </View>
  );
}
