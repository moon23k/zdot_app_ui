import { View, type StyleProp, type ViewStyle } from 'react-native';
import { PressableBase } from '../../internal/pressable-base';
import { makeStyles } from '../../utils/styles';
import { DotLabel } from '../dot-label/dot-label';
import { Photo } from '../photo/photo';
import { Won } from '../text/figures';
import { Text } from '../text/text';

export type ItemLineProps = {
  image?: string | null;
  title: string;
  caption?: string;
  amount?: string;
  flag?: string;
  size?: 'md' | 'lg';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const PHOTO = { md: 64, lg: 84 } as const;
const PHOTO_RADIUS = 14;
const AMOUNT_GAP = { md: 5, lg: 8 } as const;
const TEXT_GAP = 2;

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space[3] },
  text: { flex: 1, minWidth: 0, gap: TEXT_GAP },
  title: { ...t.typography.body, fontWeight: '500', color: t.colors.title },
  caption: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.faint,
  },
  amount: { ...t.typography.body, fontWeight: '600', color: t.colors.title },
}));

export function ItemLine({
  image,
  title,
  caption,
  amount,
  flag,
  size = 'md',
  onPress,
  style,
}: ItemLineProps) {
  const s = useStyles();
  const side = PHOTO[size];
  return (
    <PressableBase
      accessibilityRole={onPress ? 'button' : undefined}
      accessible={!!onPress}
      feedback="none"
      onPress={onPress}
      style={[s.root, style]}
    >
      <Photo
        source={{ uri: image ?? '' }}
        radius={PHOTO_RADIUS}
        seed={title}
        style={{ width: side, height: side }}
      />
      <View style={s.text}>
        <Text numberOfLines={2} style={s.title}>
          {title}
        </Text>
        {caption ? (
          <Text numberOfLines={1} style={s.caption}>
            {caption}
          </Text>
        ) : null}
        {amount ? (
          <Text style={[s.amount, { marginTop: AMOUNT_GAP[size] }]}>
            <Won>{amount}</Won>
          </Text>
        ) : null}
      </View>
      {flag ? (
        <DotLabel tone="primary" dot={false}>
          {flag}
        </DotLabel>
      ) : null}
    </PressableBase>
  );
}
