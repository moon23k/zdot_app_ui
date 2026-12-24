import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Switch } from '../../components/switch/switch';
import { haptic } from '../../internal/haptics';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type StudioToggleProps = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  children?: ReactNode;
};

export type StudioToggleListProps = {
  children: ReactNode;
};

const useStyles = makeStyles((t) => ({
  list: { marginHorizontal: -t.space[4] },
  row: {
    height: t.controlSize.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingHorizontal: t.space[5],
  },
  label: { flex: 1 },
  extra: {
    paddingTop: t.space[1],
    paddingBottom: t.space[3],
    paddingHorizontal: t.space[5],
  },
  off: { opacity: t.opacity.disabled },
}));

export function StudioToggle({
  label,
  value,
  onValueChange,
  disabled,
  children,
}: StudioToggleProps) {
  const s = useStyles();
  return (
    <View>
      <PressableBase
        feedback="row"
        accessibilityRole="switch"
        accessibilityLabel={label}
        accessibilityState={{ checked: value, disabled }}
        disabled={disabled}
        disabledStyle={s.off}
        onPress={() => {
          haptic('select');
          onValueChange(!value);
        }}
        style={s.row}
      >
        <Text numberOfLines={1} tone="title" style={s.label}>
          {label}
        </Text>
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Switch value={value} onValueChange={onValueChange} />
        </View>
      </PressableBase>
      {children ? <View style={s.extra}>{children}</View> : null}
    </View>
  );
}

export function StudioToggleList({ children }: StudioToggleListProps) {
  const s = useStyles();
  return <View style={s.list}>{children}</View>;
}
