import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { Won } from '../../components/text/figures';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';

export type ProductTileProps = {
  name: string;
  price: string;
  state?: string;
  image?: string | null;
  onPress?: () => void;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type ProductTileLoadingProps = {
  loading: true;
  state?: boolean;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, gap: t.space[1] },
  body: { gap: t.space[1] / 2, paddingTop: t.space[1] },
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
  style,
}: ProductTileProps) {
  const s = useStyles();
  return (
    <PressableBase
      feedback="row"
      onPress={onPress}
      accessibilityLabel={[name, price, state].filter(Boolean).join(' ')}
      style={[s.root, style]}
    >
      <Photo source={{ uri: image ?? '' }} seed={name} />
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
