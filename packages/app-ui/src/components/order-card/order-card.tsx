import { View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import { ItemLine } from '../item-line/item-line';
import { Text } from '../text/text';

export type OrderCardProps = {
  image?: string | null;
  title: string;
  caption?: string;
  amount?: string;
  flag?: string;
  footnote?: string;
  actionLabel?: string;
  onAction?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const INSET = 14;

const useStyles = makeStyles((t) => ({
  root: {
    padding: INSET,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  rule: {
    height: 1,
    marginVertical: t.space[3],
    backgroundColor: t.colors.line,
  },
  foot: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  footnote: {
    ...t.typography.label,
    flex: 1,
    color: t.colors.mutedForeground,
  },
}));

export function OrderCard({
  image,
  title,
  caption,
  amount,
  flag,
  footnote,
  actionLabel,
  onAction,
  onPress,
  style,
}: OrderCardProps) {
  const s = useStyles();
  const foot = footnote || actionLabel;
  const content = (
    <>
      <ItemLine
        image={image}
        title={title}
        caption={caption}
        amount={amount}
        flag={flag}
      />
      {foot ? (
        <>
          <View style={s.rule} />
          <View style={s.foot}>
            <Text numberOfLines={1} style={s.footnote}>
              {footnote ?? ''}
            </Text>
            {actionLabel ? (
              <Button variant="secondary" size="sm" onPress={onAction}>
                {actionLabel}
              </Button>
            ) : null}
          </View>
        </>
      ) : null}
    </>
  );
  if (!onPress) return <View style={[s.root, style]}>{content}</View>;
  return (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={title}
      feedback="surface"
      onPress={onPress}
      style={[s.root, style]}
    >
      {content}
    </PressableBase>
  );
}
