import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { useTheme } from '../../theme/theme-provider';
import { VisibleStack, useEdge } from '../../internal/edge';
import { apart, lead } from '../../theme/rhythm';
import { Text } from '../text/text';

export type FieldGroupProps = {
  label: string;
  required?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  head: {
    flexDirection: 'row',
    gap: t.space[1],
    marginBottom: apart(t, t.layout.visible.control, 'body'),
  },
}));

export function FieldGroup({
  label,
  required,
  children,
  style,
}: FieldGroupProps) {
  const t = useTheme();
  const s = useStyles();
  useEdge(lead(t, 'body'), 0, 'field');
  return (
    <View style={style}>
      <View style={s.head}>
        <Text accessibilityRole="header">{label}</Text>
        {required ? (
          <Text tone="danger" accessibilityLabel="필수">
            *
          </Text>
        ) : null}
      </View>
      <VisibleStack>{children}</VisibleStack>
    </View>
  );
}
