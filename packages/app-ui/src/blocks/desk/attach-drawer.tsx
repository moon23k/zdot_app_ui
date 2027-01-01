import { View, type StyleProp, type ViewStyle } from 'react-native';
import {
  CircleActions,
  type CircleActionItem,
} from '../../components/circle-actions/circle-actions';
import { ColumnPager } from '../../components/column-pager/column-pager';
import { ProductTile } from '../product-tile/product-tile';
import { makeStyles } from '../../utils/styles';

export type AttachProduct = {
  key: string;
  name: string;
  price: string;
  image?: string | null;
  onPress?: () => void;
};

export type AttachDrawerProps = {
  actions: readonly CircleActionItem[];
  products?: readonly AttachProduct[];
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[5] },
  shelf: { marginHorizontal: -t.layout.screenX },
}));

export function AttachDrawer({ actions, products, style }: AttachDrawerProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <CircleActions items={actions} />
      {products && products.length > 0 ? (
        <ColumnPager
          perView={3}
          snap={false}
          items={products}
          keyOf={(p) => p.key}
          renderRow={(p) => (
            <ProductTile
              name={p.name}
              price={p.price}
              image={p.image}
              onPress={p.onPress}
            />
          )}
          style={s.shelf}
        />
      ) : null}
    </View>
  );
}
