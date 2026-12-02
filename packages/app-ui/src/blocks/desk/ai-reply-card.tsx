import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { AiMark } from '../../components/ai-mark/ai-mark';
import { Photo } from '../../components/photo/photo';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type AiReplyCardProps = {
  question: string;
  answer: string;
  caption?: string;
  image?: string | null;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 20;
const MARK = 24;

const useStyles = makeStyles((t) => ({
  root: {
    paddingTop: t.space[4],
    paddingHorizontal: t.space[4],
    paddingBottom: t.space[2],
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
  caption: {
    ...t.typography.caption,
    fontFamily: t.fontFamily,
    letterSpacing: 0,
    color: t.colors.faint,
  },
  question: {
    ...t.typography.label,
    fontFamily: t.fontFamily,
    color: t.colors.mutedForeground,
  },
  answer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space[2] + t.space[1] / 2,
    marginTop: t.space[2],
  },
  answerText: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    color: t.colors.foreground,
    flex: 1,
  },
  foot: { alignItems: 'flex-end' },
  action: {
    minHeight: t.minTouchSize,
    justifyContent: 'center',
    paddingHorizontal: t.space[1],
  },
  actionLabel: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    fontWeight: t.weight.medium,
    color: t.colors.foreground,
  },
}));

export function AiReplyCard({
  question,
  answer,
  caption,
  image,
  actionLabel = '고치기',
  onAction,
  style,
}: AiReplyCardProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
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
            maxFontSizeMultiplier={t.maxFontScale}
            style={s.caption}
          >
            {caption}
          </Text>
        </View>
      ) : null}
      <Text maxFontSizeMultiplier={t.maxFontScale} style={s.question}>
        {question}
      </Text>
      <View style={s.answer}>
        <AiMark size={MARK} />
        <Text maxFontSizeMultiplier={t.maxFontScale} style={s.answerText}>
          {answer}
        </Text>
      </View>
      {onAction ? (
        <View style={s.foot}>
          <PressableBase
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            feedback="small"
            onPress={onAction}
            style={s.action}
          >
            <Text maxFontSizeMultiplier={t.maxFontScale} style={s.actionLabel}>
              {actionLabel}
            </Text>
          </PressableBase>
        </View>
      ) : (
        <View style={s.head} />
      )}
    </View>
  );
}
