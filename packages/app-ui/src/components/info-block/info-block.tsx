import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type InfoBlockProps = {
  label: string;
  value: string;
  caption?: string;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type InfoBlockLoadingProps = {
  loading: true;
  label: string;
  lines?: number;
  caption?: boolean;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  value: { marginTop: t.space[1] },
}));

export function InfoBlock(props: InfoBlockProps | InfoBlockLoadingProps) {
  if (props.loading) return <InfoBlockLoading {...props} />;
  return <InfoBlockView {...props} />;
}

function InfoBlockLoading({
  label,
  lines = 1,
  caption = false,
  style,
}: InfoBlockLoadingProps) {
  const s = useStyles();
  return (
    <View style={style}>
      <Text variant="eyebrow" weight="regular" tone="muted">
        {label}
      </Text>
      {lines > 1 ? (
        <Skeleton text="body" lines={lines} style={s.value} />
      ) : (
        <SkeletonText variant="body" span="long" style={s.value} />
      )}
      {caption ? <SkeletonText variant="eyebrow" span="mid" /> : null}
    </View>
  );
}

function InfoBlockView({ label, value, caption, style }: InfoBlockProps) {
  const s = useStyles();
  return (
    <View accessible style={style}>
      <Text variant="eyebrow" weight="regular" tone="muted">
        {label}
      </Text>
      <Text selectable tone="title" style={s.value}>
        {value}
      </Text>
      {caption ? (
        <Text selectable variant="eyebrow" weight="regular" tone="muted">
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
