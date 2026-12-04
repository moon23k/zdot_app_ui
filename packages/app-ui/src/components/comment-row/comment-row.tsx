import { View, type StyleProp, type ViewStyle } from 'react-native';
import { MoreGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Skeleton, SkeletonText } from '../skeleton/skeleton';
import { StoreAvatar } from '../store-avatar/store-avatar';
import { Text } from '../text/text';

export type CommentRowProps = {
  name: string;
  time: string;
  body: string;
  logo?: string | null;
  cover?: string | null;
  onMore?: () => void;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type CommentRowLoadingProps = {
  loading: true;
  lines?: number;
  style?: StyleProp<ViewStyle>;
};

const AVATAR = 32;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    gap: t.space[3],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[3],
  },
  main: { flex: 1, minWidth: 0, gap: t.space[1] / 2 },
  mark: { alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  name: { flexShrink: 1 },
  more: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    marginTop: -t.space[3],
    marginRight: -t.space[3],
    alignItems: 'center',
    justifyContent: 'center',
  },
  fit: { maxWidth: '100%' },
}));

export function CommentRow(props: CommentRowProps | CommentRowLoadingProps) {
  if (props.loading) return <CommentRowLoading {...props} />;
  return <CommentRowView {...props} />;
}

function CommentRowLoading({ lines = 1, style }: CommentRowLoadingProps) {
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <Skeleton shape="circle" width={AVATAR} />
      <View style={s.main}>
        <SkeletonText variant="caption" span="mid" style={s.fit} />
        <Skeleton text="label" lines={lines} />
      </View>
    </View>
  );
}

function CommentRowView({
  name,
  time,
  body,
  logo,
  cover,
  onMore,
  style,
}: CommentRowProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      <StoreAvatar size="sm" logo={logo} cover={cover} style={s.mark} />
      <View style={s.main}>
        <View style={s.head}>
          <Text variant="caption" tone="title" numberOfLines={1} style={s.name}>
            {name}
          </Text>
          <Text variant="caption" tone="muted">{`· ${time}`}</Text>
        </View>
        <Text variant="label" tone="title">
          {body}
        </Text>
      </View>
      {onMore ? (
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel="더보기"
          onPress={onMore}
          feedback="small"
          style={s.more}
        >
          <MoreGlyph color={t.icon.default} size={t.iconSize.sm} />
        </PressableBase>
      ) : null}
    </View>
  );
}
