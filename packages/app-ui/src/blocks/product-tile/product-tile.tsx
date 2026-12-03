import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { Won } from '../../components/text/figures';
import { CheckDisc } from '../../internal/check-disc';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type ProductTileProps = {
  name: string;
  price: string;
  state?: string;
  image?: string | null;
  onPress?: () => void;
  onLongPress?: () => void;
  selected?: boolean;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type ProductTileLoadingProps = {
  loading: true;
  state?: boolean;
  style?: StyleProp<ViewStyle>;
};

const MARK = 24;

const useStyles = makeStyles((t) => ({
  root: { flex: 1, gap: t.space[1] },
  body: { gap: t.space[1] / 2, paddingTop: t.space[1] },
  mark: { position: 'absolute', top: t.space[2], right: t.space[2] },
  ring: {
    width: MARK,
    height: MARK,
    borderRadius: MARK / 2,
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
}));

export function ProductTile(props: ProductTileProps | ProductTileLoadingProps) {
  if (props.loading) return <ProductTileLoading {...props} />;
  return <ProductTileView {...props} />;
}

function ProductTileLoading({ state = true, style }: ProductTileLoadingProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <Skeleton shape="media" />
      <View style={s.body}>
        <SkeletonText variant="body" span="long" />
        <SkeletonText variant="body" span="short" />
        {state ? <SkeletonText variant="caption" span="mid" /> : null}
      </View>
    </View>
  );
}

function ProductTileView({
  name,
  price,
  state,
  image,
  onPress,
  onLongPress,
  selected,
  style,
}: ProductTileProps) {
  const s = useStyles();
  const picking = selected !== undefined;
  return (
    <PressableBase
      feedback="row"
      onPress={
        picking && onPress
          ? () => {
              haptic('select');
              onPress();
            }
          : onPress
      }
      onLongPress={onLongPress}
      accessibilityRole={picking ? 'checkbox' : 'button'}
      accessibilityState={picking ? { checked: selected } : undefined}
      accessibilityLabel={[name, price, state].filter(Boolean).join(' ')}
      style={[s.root, style]}
    >
      <View>
        <Photo source={{ uri: image ?? '' }} seed={name} />
        {picking ? (
          <View pointerEvents="none" style={s.mark}>
            {selected ? <CheckDisc size={MARK} /> : <View style={s.ring} />}
          </View>
        ) : null}
      </View>
      <View style={s.body}>
        <Text numberOfLines={1}>{name}</Text>
        <Text weight="medium">
          <Won>{price}</Won>
        </Text>
        {state ? (
          <Text variant="caption" tone="muted">
            {state}
          </Text>
        ) : null}
      </View>
    </PressableBase>
  );
}

export function ProductTileSpacer() {
  const s = useStyles();
  return <View style={s.root} />;
}
