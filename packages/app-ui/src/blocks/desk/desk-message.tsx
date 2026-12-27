import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AiMark } from '../../components/ai-mark/ai-mark';
import { LogoTile } from '../../components/logo-tile/logo-tile';
import { Photo } from '../../components/photo/photo';
import { PressableBase } from '../../internal/pressable-base';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { Text } from '../../components/text/text';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type DeskMessageProps = {
  body?: string;
  mine?: boolean;
  time?: string;
  ai?: boolean;
  photos?: readonly string[];
  avatar?: DeskMessageAvatar;
  onPress?: () => void;
  pressLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export type DeskMessageAvatar = {
  uri?: string | null;
  name?: string;
  hidden?: boolean;
};

export type DeskMessageLoadingProps = {
  loading: true;
  mine?: boolean;
  time?: boolean;
  style?: StyleProp<ViewStyle>;
};

export type DeskDayProps = { label: string; style?: StyleProp<ViewStyle> };

const PHOTO = 92;
const MARK = 16;
const AVATAR = 36;
const AI_LABEL = 'AI가 보냄';

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[1] + t.space[1] / 2 },
  edge: { paddingHorizontal: t.layout.screenX },
  party: { flexDirection: 'row', gap: t.space[2] },
  partyBody: { flex: 1, minWidth: 0 },
  avatar: { width: AVATAR, height: AVATAR },
  name: { paddingHorizontal: t.space[1] },
  mine: { alignItems: 'flex-end' },
  theirs: { alignItems: 'flex-start' },
  bubble: {
    maxWidth: '76%',
    paddingHorizontal: t.space[3] + t.space[1] / 2,
    paddingVertical: t.space[2] + t.space[1] / 2,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.tile,
  },
  bubbleMine: { backgroundColor: t.colors.primaryEdge },
  bubbleFull: { width: '76%' },
  photos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.space[1],
    maxWidth: '76%',
    padding: t.space[1],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.tile,
  },
  photo: { width: PHOTO },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    paddingHorizontal: t.space[1],
  },
  time: { letterSpacing: 0 },
  line: { flexDirection: 'row', alignItems: 'flex-end', gap: t.space[1] },
  lineMine: { flexDirection: 'row-reverse' },
  lineBubble: { flexShrink: 1, maxWidth: '76%' },
  day: {
    letterSpacing: 0,
    textAlign: 'center',
    paddingVertical: t.space[2],
  },
}));

export function DeskMessage(props: DeskMessageProps | DeskMessageLoadingProps) {
  if ('loading' in props) return <DeskMessageLoading {...props} />;
  return <DeskMessageContent {...props} />;
}

function DeskMessageLoading({
  mine = false,
  time = false,
  style,
}: DeskMessageLoadingProps) {
  const s = useStyles();
  return (
    <View style={[s.root, s.edge, mine ? s.mine : s.theirs, style]}>
      <View style={[s.line, mine && s.lineMine]}>
        <View style={[s.bubble, s.bubbleFull, mine && s.bubbleMine]}>
          <Skeleton text="body" lines={2} />
        </View>
        {time ? (
          <View style={s.meta}>
            <SkeletonText variant="caption" span="mid" />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function DeskMessageContent({
  body,
  mine = false,
  time,
  ai = false,
  photos = [],
  avatar,
  onPress,
  pressLabel,
  style,
}: DeskMessageProps) {
  const t = useTheme();
  const s = useStyles();
  const meta = ai || !!time;
  const party = avatar && !mine ? avatar : null;
  const content = (
    <View
      style={[
        s.root,
        mine ? s.mine : s.theirs,
        party ? s.partyBody : [s.edge, style],
      ]}
    >
      {party?.name && !party.hidden ? (
        <Text variant="caption" tone="muted" numberOfLines={1} style={s.name}>
          {party.name}
        </Text>
      ) : null}
      {body ? (
        <View style={[s.line, mine && s.lineMine]}>
          {onPress ? (
            <PressableBase
              accessibilityRole="button"
              accessibilityLabel={pressLabel ?? body}
              feedback="small"
              onPress={onPress}
              style={[s.bubble, s.lineBubble, mine && s.bubbleMine]}
            >
              <Text tone={mine ? 'onPrimary' : 'default'}>{body}</Text>
            </PressableBase>
          ) : (
            <View style={[s.bubble, s.lineBubble, mine && s.bubbleMine]}>
              <Text tone={mine ? 'onPrimary' : 'default'}>{body}</Text>
            </View>
          )}
          {meta && !photos.length ? (
            <View style={s.meta}>
              {ai ? <AiMark size={MARK} accessibilityLabel={AI_LABEL} /> : null}
              {time ? (
                <Text variant="caption" tone="muted" style={s.time}>
                  {time}
                </Text>
              ) : null}
            </View>
          ) : null}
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
      {meta && (!body || photos.length) ? (
        <View style={s.meta}>
          {ai ? <AiMark size={MARK} accessibilityLabel={AI_LABEL} /> : null}
          {time ? (
            <Text variant="caption" tone="muted" style={s.time}>
              {time}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
  if (!party) return content;
  return (
    <View style={[s.party, s.edge, style]}>
      {party.hidden ? (
        <View style={s.avatar} />
      ) : (
        <LogoTile
          uri={party.uri}
          size={AVATAR}
          lifted={false}
          accessibilityLabel={party.name}
        />
      )}
      {content}
    </View>
  );
}

export function DeskDay({ label, style }: DeskDayProps) {
  const s = useStyles();
  return (
    <Text variant="caption" tone="muted" style={[s.day, style]}>
      {label}
    </Text>
  );
}
