import { View, type StyleProp, type ViewStyle } from 'react-native';
import { LeadSlot } from '../../internal/lead-slot';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Photo } from '../photo/photo';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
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
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type ItemLineLoadingProps = {
  loading: true;
  size?: 'md' | 'lg';
  flag?: boolean;
  style?: StyleProp<ViewStyle>;
};

const AMOUNT_GAP = { md: 5, lg: 8 } as const;
const TEXT_GAP = 2;

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space[3] },
  centered: { alignItems: 'center' },
  text: { flex: 1, minWidth: 0, gap: TEXT_GAP },
}));

export function ItemLine(props: ItemLineProps | ItemLineLoadingProps) {
  if (props.loading) return <ItemLineLoading {...props} />;
  return <ItemLineView {...props} />;
}

function ItemLineLoading({ size = 'md', flag, style }: ItemLineLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  const side = t.photoSize[size];
  return (
    <View style={[s.root, style]}>
      <Skeleton shape="media" width={side} height={side} radius={t.radius.lg} />
      <View style={s.text}>
        <SkeletonText variant="body" span="long" />
        <SkeletonText variant="eyebrow" span="mid" />
        <SkeletonText
          variant="body"
          span="short"
          style={{ marginTop: AMOUNT_GAP[size] }}
        />
      </View>
      {flag ? <SkeletonText variant="label" span="short" /> : null}
    </View>
  );
}

function ItemLineView({
  image,
  title,
  caption,
  amount,
  flag,
  size = 'md',
  onPress,
  style,
}: ItemLineProps) {
  const t = useTheme();
  const s = useStyles();
  const side = t.photoSize[size];
  return (
    <PressableBase
      accessibilityRole={onPress ? 'button' : undefined}
      accessible={!!onPress}
      feedback={onPress ? 'row' : 'none'}
      onPress={onPress}
      style={[s.root, !amount && s.centered, style]}
    >
      <LeadSlot>
        <Photo
          source={{ uri: image ?? '' }}
          radius={t.radius.lg}
          seed={title}
          style={{ width: side, height: side }}
        />
      </LeadSlot>
      <View style={s.text}>
        <Text numberOfLines={2} tone="title">
          {title}
        </Text>
        {caption ? (
          <Text
            numberOfLines={1}
            variant="eyebrow"
            weight="regular"
            tone="muted"
          >
            {caption}
          </Text>
        ) : null}
        {amount ? (
          <Text
            tone="title"
            weight="medium"
            style={{ marginTop: AMOUNT_GAP[size] }}
          >
            <Won>{amount}</Won>
          </Text>
        ) : null}
      </View>
      {flag ? (
        <Text numberOfLines={1} variant="label" tone="danger">
          {flag}
        </Text>
      ) : null}
    </PressableBase>
  );
}
