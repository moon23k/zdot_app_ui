import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import {
  CircleActions,
  type CircleActionItem,
} from '../../components/circle-actions/circle-actions';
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

const SHELF = 112;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[5] },
  shelf: { marginHorizontal: -t.space[4] },
  shelfContent: { gap: t.space[3], paddingHorizontal: t.space[4] },
  tile: { flex: 0, width: SHELF },
}));

export function AttachDrawer({ actions, products, style }: AttachDrawerProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <CircleActions variant="action" items={actions} />
      {products && products.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.shelf}
          contentContainerStyle={s.shelfContent}
        >
          {products.map((p) => (
            <ProductTile
              key={p.key}
              name={p.name}
              price={p.price}
              image={p.image}
              onPress={p.onPress}
              style={s.tile}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}
