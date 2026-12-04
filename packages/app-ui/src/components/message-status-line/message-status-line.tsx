import { View, type StyleProp, type ViewStyle } from 'react-native';
import { CheckGlyph, ClockGlyph, MessageGlyph } from '../../internal/glyphs';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { SkeletonText } from '../skeleton/skeleton';
import { Text } from '../text/text';

export type MessageStatus = 'sent' | 'failed' | 'skipped' | 'queued';

export type MessageStatusLineProps = {
  label: string;
  status: MessageStatus;
  detail: string;
  icon?: IconSlot;
  loading?: false;
  style?: StyleProp<ViewStyle>;
};

export type MessageStatusLineLoadingProps = {
  loading: true;
  label: string;
  icon?: IconSlot;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    minHeight: t.space[8],
  },
  label: { flex: 1 },
  end: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
    flexShrink: 1,
  },
}));

export function MessageStatusLine(
  props: MessageStatusLineProps | MessageStatusLineLoadingProps
) {
  if (props.loading) return <MessageStatusLineLoading {...props} />;
  return <MessageStatusLineView {...props} />;
}

function MessageStatusLineLoading({
  label,
  icon = MessageGlyph,
  style,
}: MessageStatusLineLoadingProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      {renderIcon(icon, { color: t.icon.default, size: t.iconSize.md })}
      <Text variant="label" tone="secondary" numberOfLines={1} style={s.label}>
        {label}
      </Text>
      <SkeletonText variant="label" span="short" />
    </View>
  );
}

function MessageStatusLineView({
  label,
  status,
  detail,
  icon = MessageGlyph,
  style,
}: MessageStatusLineProps) {
  const t = useTheme();
  const s = useStyles();
  const missed = status === 'failed' || status === 'skipped';
  const mark =
    status === 'sent' ? CheckGlyph : status === 'queued' ? ClockGlyph : null;
  return (
    <View
      accessible
      accessibilityLabel={`${label}, ${detail}`}
      testID={`message-status-${status}`}
      style={[s.root, style]}
    >
      {renderIcon(icon, { color: t.icon.default, size: t.iconSize.md })}
      <Text variant="label" tone="secondary" numberOfLines={1} style={s.label}>
        {label}
      </Text>
      <View style={s.end}>
        {mark
          ? renderIcon(mark, { color: t.icon.default, size: t.iconSize.sm })
          : null}
        <Text
          variant="label"
          tone={missed ? 'title' : 'muted'}
          weight={missed ? 'medium' : 'regular'}
          numberOfLines={1}
        >
          {detail}
        </Text>
      </View>
    </View>
  );
}
