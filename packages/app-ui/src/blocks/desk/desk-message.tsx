import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { AiMark } from '../../components/ai-mark/ai-mark';
import { Photo } from '../../components/photo/photo';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type DeskMessageProps = {
  body?: string;
  mine?: boolean;
  time?: string;
  ai?: boolean;
  aiLabel?: string;
  photos?: readonly string[];
  style?: StyleProp<ViewStyle>;
};

export type DeskDayProps = { label: string; style?: StyleProp<ViewStyle> };

const PHOTO = 92;
const MARK = 16;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[1] + t.space[1] / 2 },
  mine: { alignItems: 'flex-end' },
  theirs: { alignItems: 'flex-start' },
  bubble: {
    maxWidth: '76%',
    paddingHorizontal: t.space[3] + t.space[1] / 2,
    paddingVertical: t.space[2] + t.space[1] / 2,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  bubbleMine: { backgroundColor: t.colors.primaryEdge },
  body: {
    ...t.typography.body,
    fontFamily: t.fontFamily,
    color: t.colors.foreground,
  },
  bodyMine: { color: t.colors.primaryForeground },
  photos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.space[1],
    maxWidth: '76%',
    padding: t.space[1],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  photo: { width: PHOTO },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    paddingHorizontal: t.space[1],
  },
  time: {
    ...t.typography.caption,
    fontFamily: t.fontFamily,
    letterSpacing: 0,
    color: t.colors.faint,
  },
  day: {
    ...t.typography.caption,
    fontFamily: t.fontFamily,
    letterSpacing: 0,
    color: t.colors.faint,
    textAlign: 'center',
    paddingVertical: t.space[2],
  },
}));

export function DeskMessage({
  body,
  mine = false,
  time,
  ai = false,
  aiLabel = 'AI가 보냄',
  photos = [],
  style,
}: DeskMessageProps) {
  const t = useTheme();
  const s = useStyles();
  const meta = ai ? [aiLabel, time].filter(Boolean).join(' · ') : time;
  return (
    <View style={[s.root, mine ? s.mine : s.theirs, style]}>
      {body ? (
        <View style={[s.bubble, mine && s.bubbleMine]}>
          <Text
            maxFontSizeMultiplier={t.maxFontScale}
            style={[s.body, mine && s.bodyMine]}
          >
            {body}
          </Text>
        </View>
      ) : null}
      {photos.length ? (
        <View style={s.photos}>
          {photos.map((uri) => (
            <Photo
              key={uri}
              source={{ uri }}
              radius={t.radius.lg + t.space[1] / 2}
              style={s.photo}
            />
          ))}
        </View>
      ) : null}
      {meta ? (
        <View style={s.meta}>
          {ai ? <AiMark size={MARK} /> : null}
          <Text maxFontSizeMultiplier={t.maxFontScale} style={s.time}>
            {meta}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export function DeskDay({ label, style }: DeskDayProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <Text maxFontSizeMultiplier={t.maxFontScale} style={[s.day, style]}>
      {label}
    </Text>
  );
}
