import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../../components/text/text';
import { Photo } from '../../components/photo/photo';
import { Skeleton, SkeletonText } from '../../components/skeleton/skeleton';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type FeedRowNote = { text: string; icon?: IconSlot; tone?: 'warning' };

export type FeedRowProps = {
  overline: string;
  title: string;
  titleLines?: 1 | 2;
  body?: string;
  note?: FeedRowNote;
  image?: string | null;
  icon?: IconSlot;
  unread?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export type FeedRowLoadingProps = {
  loading: true;
  body?: boolean;
  note?: boolean;
  style?: StyleProp<ViewStyle>;
};

const LEAD = 56;
const DOT = 8;
const NOTE_ICON = 14;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    gap: t.space[3],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[3] + t.space[1] / 2,
    backgroundColor: t.colors.surface,
  },
  read: { backgroundColor: 'transparent' },
  lead: {
    width: LEAD,
    height: LEAD,
    borderRadius: t.radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.muted,
  },
  dim: { opacity: 0.55 },
  body: { flex: 1, minWidth: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space[2] },
  overline: { flex: 1 },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: t.colors.primaryEdge,
  },
  title: { marginTop: t.space[1] / 2 },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    marginTop: t.space[1] / 2,
  },
  fit: { maxWidth: '100%' },
}));

export function FeedRow(props: FeedRowProps | FeedRowLoadingProps) {
  if ('loading' in props) return <FeedRowLoading {...props} />;
  return <FeedRowContent {...props} />;
}

function FeedRowLoading({
  body = false,
  note = false,
  style,
}: FeedRowLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, s.read, style]}>
      <Skeleton shape="media" width={LEAD} radius={t.radius.md} />
      <View style={s.body}>
        <SkeletonText variant="caption" span="mid" style={s.fit} />
        <SkeletonText span="long" style={[s.fit, s.title]} />
        {body ? (
          <SkeletonText variant="label" span="mid" style={s.fit} />
        ) : null}
        {note ? (
          <View style={s.note}>
            <SkeletonText variant="eyebrow" span="mid" style={s.fit} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function FeedRowContent({
  overline,
  title,
  titleLines = 2,
  body,
  note,
  image,
  icon,
  unread = false,
  onPress,
  style,
}: FeedRowProps) {
  const t = useTheme();
  const s = useStyles();
  const warn = note?.tone === 'warning';
  const content = (
    <>
      <View style={[s.lead, !unread && s.dim]}>
        {image ? (
          <Photo
            source={{ uri: image }}
            seed={title}
            radius={t.radius.md}
            style={{ width: LEAD }}
          />
        ) : icon ? (
          renderIcon(icon, {
            color: t.icon.default,
            size: t.iconSize.md,
          })
        ) : null}
      </View>
      <View style={s.body}>
        <View style={s.head}>
          <Text
            variant="caption"
            tone="muted"
            numberOfLines={1}
            style={s.overline}
          >
            {overline}
          </Text>
          {unread ? <View style={s.dot} /> : null}
        </View>
        <Text
          tone={unread ? 'title' : 'foreground'}
          numberOfLines={titleLines}
          style={s.title}
        >
          {title}
        </Text>
        {body ? (
          <Text variant="label" tone="muted" numberOfLines={1}>
            {body}
          </Text>
        ) : null}
        {note ? (
          <View style={s.note}>
            {note.icon
              ? renderIcon(note.icon, {
                  color: warn ? t.colors.warningText : t.icon.default,
                  size: NOTE_ICON,
                })
              : null}
            <Text variant="eyebrow" tone={warn ? 'warning' : 'muted'}>
              {note.text}
            </Text>
          </View>
        ) : null}
      </View>
    </>
  );
  if (!onPress) {
    return <View style={[s.root, !unread && s.read, style]}>{content}</View>;
  }
  return (
    <PressableBase
      accessibilityRole="button"
      onPress={onPress}
      feedback="row"
      style={[s.root, !unread && s.read, style]}
    >
      {content}
    </PressableBase>
  );
}
