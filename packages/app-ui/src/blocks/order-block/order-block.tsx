import type { ReactNode } from 'react';
import Animated from 'react-native-reanimated';
import { DrawnCheck } from '../../internal/drawn-check';
import { FILL_FROM, usePop } from '../../internal/motion';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from '../../components/button/button';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Figures, Won } from '../../components/text/figures';

export type OrderBlockAction = {
  label: string;
  loading?: boolean;
  onPress: () => void;
};

export type OrderBlockProps = {
  title: string;
  meta: string;
  amount: string;
  image?: string | null;
  overline?: string;
  badge?: ReactNode;
  action?: OrderBlockAction;
  onPress?: () => void;
  onLongPress?: () => void;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};

const MARK = 22;
const PHOTO = 72;

const useStyles = makeStyles((t) => ({
  root: {
    marginTop: t.space[2],
    backgroundColor: t.colors.surface,
  },
  mid: {
    flexDirection: 'row',
    gap: t.space[3],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[4],
  },
  photo: { width: PHOTO, height: PHOTO },
  body: { flex: 1, minWidth: 0 },
  amount: { marginTop: 'auto' },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingBottom: t.space[4],
  },
  tall: { minHeight: t.controlSize.sm },
  mark: {
    alignSelf: 'center',
    width: MARK,
    height: MARK,
    borderRadius: t.radius.sm,
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.input,
    backgroundColor: t.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markOn: { borderColor: t.colors.primary, backgroundColor: t.colors.primary },
  swipe: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: t.layout.screenX,
    backgroundColor: t.colors.primary,
  },
}));

export function SwipeAction({ label }: { label: string }) {
  const s = useStyles();
  return (
    <View style={s.swipe}>
      <Text tone="onPrimary" weight="medium">
        {label}
      </Text>
    </View>
  );
}

export function OrderBlock({
  title,
  meta,
  amount,
  image,
  overline,
  badge,
  action,
  onPress,
  onLongPress,
  selected,
  style,
}: OrderBlockProps) {
  const t = useTheme();
  const s = useStyles();
  const picking = selected !== undefined;
  const pop = usePop(!!selected, FILL_FROM);
  return (
    <View style={[s.root, style]}>
      <PressableBase
        onPress={onPress}
        onLongPress={onLongPress}
        accessibilityRole={picking ? 'checkbox' : 'button'}
        accessibilityState={picking ? { checked: !!selected } : undefined}
        accessibilityLabel={[overline, title, meta, amount]
          .filter(Boolean)
          .join(', ')}
        feedback="row"
        style={s.mid}
      >
        {picking ? (
          <Animated.View style={[s.mark, selected && s.markOn, pop]}>
            <DrawnCheck
              on={!!selected}
              color={t.colors.primaryForeground}
              size={t.iconSize.sm}
            />
          </Animated.View>
        ) : null}
        <Photo
          source={{ uri: image ?? '' }}
          seed={title}
          radius={t.radius.md}
          style={s.photo}
        />
        <View style={s.body}>
          {overline ? (
            <Text variant="eyebrow" tone="muted" weight="regular">
              {overline}
            </Text>
          ) : null}
          <Text variant="bodyLg" tone="title" weight="medium" numberOfLines={1}>
            <Figures
              size={t.typography.bodyLg.fontSize}
              tracking={t.typography.bodyLg.letterSpacing}
              scope="more"
            >
              {title}
            </Figures>
          </Text>
          <Text variant="label" tone="muted" numberOfLines={1}>
            {meta}
          </Text>
          <Text variant="bodyLg" tone="title" style={s.amount}>
            <Won
              size={t.typography.bodyLg.fontSize}
              tracking={t.typography.bodyLg.letterSpacing}
            >
              {amount}
            </Won>
          </Text>
        </View>
      </PressableBase>
      {(badge || action) && !picking ? (
        <View style={[s.bottom, action && s.tall]}>
          {badge ?? <View />}
          {action ? (
            <Button size="sm" loading={action.loading} onPress={action.onPress}>
              {action.label}
            </Button>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
