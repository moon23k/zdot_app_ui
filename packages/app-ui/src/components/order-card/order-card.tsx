import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { DrawnCheck } from '../../internal/drawn-check';
import { FILL_FROM, usePop } from '../../internal/motion';
import { PressableBase } from '../../internal/pressable-base';
import { TextActionButton } from '../../internal/text-action';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { ItemLine } from '../item-line/item-line';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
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

export type OrderCardLoadingProps = {
  loading: true;
  caption?: boolean;
  amount?: boolean;
  flag?: boolean;
  footnote?: boolean;
  actionLabel?: string;
  picking?: boolean;
  style?: StyleProp<ViewStyle>;
};

const INSET = 14;
const PHOTO = 64;
const PHOTO_RADIUS = 14;
const TEXT_GAP = 2;
const AMOUNT_GAP = 5;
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
  markSpace: { width: MARK },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space[3] },
  text: { flex: 1, minWidth: 0, gap: TEXT_GAP },
  amount: { marginTop: AMOUNT_GAP },
  fit: { maxWidth: '100%' },
}));

export function OrderCard(props: OrderCardProps | OrderCardLoadingProps) {
  if ('loading' in props) return <OrderCardLoading {...props} />;
  return <OrderCardContent {...props} />;
}

function OrderCardLoading({
  caption = false,
  amount = false,
  flag = false,
  footnote = false,
  actionLabel,
  picking = false,
  style,
}: OrderCardLoadingProps) {
  const s = useStyles();
  const line = (
    <View style={[s.item, picking && s.line]}>
      <Skeleton shape="media" width={PHOTO} radius={PHOTO_RADIUS} />
      <View style={s.text}>
        <SkeletonText span="long" style={s.fit} />
        {caption ? (
          <SkeletonText variant="eyebrow" span="mid" style={s.fit} />
        ) : null}
        {amount ? (
          <SkeletonText span="short" style={[s.fit, s.amount]} />
        ) : null}
      </View>
      {flag ? <SkeletonText variant="label" span="mid" /> : null}
    </View>
  );
  return (
    <View style={[s.root, style]}>
      {picking ? (
        <View style={s.head}>
          <View style={[s.markBox, s.markSpace]} />
          {line}
        </View>
      ) : (
        line
      )}
      {footnote || actionLabel ? (
        <>
          <View style={s.rule} />
          <View style={s.foot}>
            {footnote ? (
              <View style={s.footnote}>
                <SkeletonText variant="label" span="mid" style={s.fit} />
              </View>
            ) : (
              <Text
                numberOfLines={1}
                variant="label"
                tone="muted"
                style={s.footnote}
              >
                {''}
              </Text>
            )}
            {actionLabel ? (
              <Text tone="primary" weight="medium">
                {actionLabel}
              </Text>
            ) : null}
          </View>
        </>
      ) : null}
    </View>
  );
}

function OrderCardContent({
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
