import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Bubble } from '../../components/bubble/bubble';
import { Text } from '../../components/text/text';
import { ThumbStrip } from '../../components/thumb-strip/thumb-strip';
import { makeStyles } from '../../utils/styles';

export type ChatMessageProps = {
  who: string;
  body: string;
  mine?: boolean;
  point?: boolean;
  photos?: readonly string[];
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[1] },
  mine: { alignItems: 'flex-end' },
  theirs: { alignItems: 'flex-start' },
  bubble: { maxWidth: '84%' },
}));

export function ChatMessage({
  who,
  body,
  mine = false,
  point = false,
  photos = [],
  style,
}: ChatMessageProps) {
  const s = useStyles();
  return (
    <View style={[s.root, mine ? s.mine : s.theirs, style]}>
      <Text
        variant="caption"
        tone={point ? 'primary' : 'muted'}
        weight={point ? 'medium' : undefined}
      >
        {who}
      </Text>
      <View style={s.bubble}>
        <Bubble side={mine ? 'out' : 'in'}>{body}</Bubble>
      </View>
      {photos.length ? <ThumbStrip images={photos} /> : null}
    </View>
  );
}
