import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../components/text/text';
import { makeStyles } from '../utils/styles';

const useStyles = makeStyles((t) => ({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[2],
  },
  title: { flexShrink: 1 },
}));

export function SectionAside({ children }: { children: ReactNode }) {
  return typeof children === 'string' || typeof children === 'number' ? (
    <Text variant="label" weight="regular" tone="muted">
      {String(children)}
    </Text>
  ) : (
    <>{children}</>
  );
}

export function SectionHead({
  title,
  count,
  aside,
  style,
}: {
  title?: string;
  count?: number | string;
  aside?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  const side = aside ?? count;
  const inline = aside !== undefined && aside !== null ? count : undefined;
  return (
    <View style={[s.head, style]}>
      {title ? (
        <Text
          variant="label"
          weight="regular"
          tone="secondary"
          accessibilityRole="header"
          style={s.title}
        >
          {title}
          {inline !== undefined ? (
            <Text variant="label" weight="regular" tone="muted">
              {` ${inline}`}
            </Text>
          ) : null}
        </Text>
      ) : (
        <View />
      )}
      {side !== undefined && side !== null ? (
        <SectionAside>{side}</SectionAside>
      ) : null}
    </View>
  );
}
