import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { DrawnCheck } from '../../internal/drawn-check';
import { FILL_FROM, usePop } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { TextActionButton } from '../../internal/text-action';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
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
  onLongPress?: () => void;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};

const INSET = 14;
const PHOTO = 64;
const MARK = 22;
const MARK_EDGE = 1.5;

const useStyles = makeStyles((t) => ({
  root: {
    padding: INSET,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space[3] },
  markBox: { height: PHOTO, justifyContent: 'center' },
  mark: {
    width: MARK,
    height: MARK,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    borderWidth: MARK_EDGE,
    borderColor: t.colors.input,
    backgroundColor: t.colors.surface,
  },
  markOn: { borderColor: t.colors.primary, backgroundColor: t.colors.primary },
  line: { flex: 1, minWidth: 0 },
  rule: {
    height: 1,
    marginVertical: t.space[3],
    backgroundColor: t.colors.line,
  },
  foot: { flexDirection: 'row', alignItems: 'center', gap: t.space[3] },
  footnote: { flex: 1 },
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
  onLongPress,
  selected,
  style,
}: OrderCardProps) {
  const t = useTheme();
  const s = useStyles();
  const picking = selected !== undefined;
  const pop = usePop(!!selected, FILL_FROM);
  const foot = footnote || actionLabel;
  const line = (
    <ItemLine
      image={image}
      title={title}
      caption={caption}
      amount={amount}
      flag={flag}
      style={picking ? s.line : undefined}
    />
  );
  const content = (
    <>
      {picking ? (
        <View style={s.head}>
          <View style={s.markBox}>
            <Animated.View style={[s.mark, selected && s.markOn, pop]}>
              <DrawnCheck
                on={!!selected}
                color={t.colors.primaryForeground}
                size={t.iconSize.sm}
              />
            </Animated.View>
          </View>
          {line}
        </View>
      ) : (
        line
      )}
      {foot ? (
        <>
          <View style={s.rule} />
          <View style={s.foot}>
            <Text
              numberOfLines={1}
              variant="label"
              tone="muted"
              style={s.footnote}
            >
              {footnote ?? ''}
            </Text>
            {actionLabel ? (
              <TextActionButton
                action={{
                  label: actionLabel,
                  onPress: onAction ?? (() => undefined),
                }}
              />
            ) : null}
          </View>
        </>
      ) : null}
    </>
  );
  if (!onPress && !onLongPress) {
    return <View style={[s.root, style]}>{content}</View>;
  }
  return (
    <PressableBase
      accessibilityRole={picking ? 'checkbox' : 'button'}
      accessibilityLabel={title}
      accessibilityState={picking ? { checked: !!selected } : undefined}
      feedback="surface"
      onPress={onPress}
      onLongPress={onLongPress}
      style={[s.root, style]}
    >
      {content}
    </PressableBase>
  );
}
