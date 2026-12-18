import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AiMark } from '../../components/ai-mark/ai-mark';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type AiReplyCardProps = {
  question: string;
  answer: string;
  caption?: string;
  image?: string | null;
  onPress?: () => void;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type AiReplyCardLoadingProps = {
  loading: true;
  caption?: boolean;
  image?: boolean;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 20;
const MARK = 24;
const ANSWER_LINES = 2;

const useStyles = makeStyles((t) => ({
  root: {
    paddingTop: t.space[4],
    paddingHorizontal: t.space[4],
    paddingBottom: t.space[4],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    marginBottom: t.space[2],
  },
  thumb: { width: THUMB },
  caption: { letterSpacing: 0 },
  answer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space[2] + t.space[1] / 2,
    marginTop: t.space[2],
  },
  answerText: { flex: 1 },
  fit: { maxWidth: '100%' },
}));

export function AiReplyCard(props: AiReplyCardProps | AiReplyCardLoadingProps) {
  if (props.loading) return <AiReplyCardLoading {...props} />;
  return <AiReplyCardView {...props} />;
}

function AiReplyCardLoading({
  caption = true,
  image = false,
  style,
}: AiReplyCardLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      {caption ? (
        <View style={s.head}>
          {image ? (
            <Skeleton shape="media" width={THUMB} radius={t.radius.sm} />
          ) : null}
          <SkeletonText variant="caption" span="mid" style={s.fit} />
        </View>
      ) : null}
      <SkeletonText variant="label" span="long" style={s.fit} />
      <View style={s.answer}>
        <AiMark size={MARK} />
        <View style={s.answerText}>
          <Skeleton text="body" lines={ANSWER_LINES} />
        </View>
      </View>
    </View>
  );
}

function AiReplyCardView({
  question,
  answer,
  caption,
  image,
  onPress,
  style,
}: AiReplyCardProps) {
  const t = useTheme();
  const s = useStyles();
  const body = (
    <>
      {caption ? (
        <View style={s.head}>
          {image !== undefined ? (
            <Photo
              source={{ uri: image ?? '' }}
              seed={caption}
              radius={t.radius.sm}
              style={s.thumb}
            />
          ) : null}
          <Text
            numberOfLines={1}
            variant="caption"
            tone="muted"
            style={s.caption}
          >
            {caption}
          </Text>
        </View>
      ) : null}
      <Text variant="label" tone="muted">
        {question}
      </Text>
      <View style={s.answer}>
        <AiMark size={MARK} />
        <Text tone="foreground" style={s.answerText}>
          {answer}
        </Text>
      </View>
    </>
  );
  return onPress ? (
    <PressableBase
      accessibilityRole="button"
      accessibilityLabel={question}
      feedback="row"
      onPress={onPress}
      style={[s.root, style]}
    >
      {body}
    </PressableBase>
  ) : (
    <View style={[s.root, style]}>{body}</View>
  );
}
