import { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { StoreAvatar } from '../../components/store-avatar/store-avatar';
import { Text } from '../../components/text/text';
import { makeStyles } from '../../utils/styles';

export type AlimtalkPart = string | { value: string | null };

export type AlimtalkLine = string | readonly AlimtalkPart[];

export type AlimtalkPreviewProps = {
  channel: string;
  logo?: string | null;
  cover?: string | null;
  image?: string | null;
  lines: readonly AlimtalkLine[];
  button?: string;
  time?: string;
  header?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

const ROOM = '#B9CDDF';
const KAKAO = '#FEE500';
const PROFILE = 36;
const BUBBLE = 246;
const HEAD = 30;
const IMAGE = 124;
const BUTTON = 34;
const BAR_HEIGHT = 10;
const BAR_WIDTH = 72;

const useStyles = makeStyles((t) => ({
  room: {
    padding: t.space[3],
    paddingBottom: t.space[4],
    borderRadius: t.radius.xl,
    backgroundColor: ROOM,
  },
  row: { flexDirection: 'row', gap: t.space[2] },
  side: { flexShrink: 1, gap: t.space[1] },
  thread: { flexDirection: 'row', alignItems: 'flex-end', gap: t.space[1] },
  bubble: {
    width: BUBBLE,
    flexShrink: 1,
    overflow: 'hidden',
    borderTopLeftRadius: t.radius.sm - t.space[1] / 2,
    borderTopRightRadius: t.radius.lg + t.space[1] / 2,
    borderBottomLeftRadius: t.radius.lg + t.space[1] / 2,
    borderBottomRightRadius: t.radius.lg + t.space[1] / 2,
    backgroundColor: t.colors.surface,
  },
  head: {
    height: HEAD,
    justifyContent: 'center',
    paddingHorizontal: t.space[3],
    backgroundColor: KAKAO,
  },
  image: { width: '100%', height: IMAGE, backgroundColor: t.colors.tile },
  body: {
    paddingTop: t.space[3],
    paddingHorizontal: t.space[3],
    paddingBottom: t.space[3],
    gap: t.space[1] / 2,
  },
  parts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: t.space[1],
  },
  bar: {
    width: BAR_WIDTH,
    height: BAR_HEIGHT,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.recess,
  },
  button: {
    height: BUTTON,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: t.space[3],
    marginBottom: t.space[3],
    borderRadius: t.radius.sm,
    backgroundColor: t.colors.tile,
  },
}));

export function alimtalkText(lines: readonly AlimtalkLine[]): string {
  return lines
    .map((line) =>
      typeof line === 'string'
        ? line
        : line
            .map((part) =>
              typeof part === 'string' ? part : (part.value ?? '')
            )
            .join('')
    )
    .join('\n');
}

function Line({ line }: { line: AlimtalkLine }) {
  const s = useStyles();
  if (typeof line === 'string') {
    return (
      <Text variant="label" tone="title">
        {line}
      </Text>
    );
  }
  if (line.every((part) => typeof part === 'string' || part.value !== null)) {
    return (
      <Text variant="label" tone="title">
        {alimtalkText([line])}
      </Text>
    );
  }
  return (
    <View style={s.parts}>
      {line.map((part, i) =>
        typeof part === 'string' ? (
          <Text key={i} variant="label" tone="title">
            {part.trim()}
          </Text>
        ) : part.value === null ? (
          <View key={i} testID="alimtalk-blank" style={s.bar} />
        ) : (
          <Text key={i} variant="label" tone="title">
            {part.value}
          </Text>
        )
      )}
    </View>
  );
}

export function AlimtalkPreview({
  channel,
  logo,
  cover,
  image,
  lines,
  button,
  time,
  header = '알림톡 도착',
  testID = 'alimtalk-preview',
  style,
}: AlimtalkPreviewProps) {
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = image && failed !== image ? image : null;
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${channel} ${header}\n${alimtalkText(lines)}`}
      style={[s.room, style]}
    >
      <View style={s.row}>
        <StoreAvatar shape="tile" size={PROFILE} logo={logo} cover={cover} />
        <View style={s.side}>
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {channel}
          </Text>
          <View style={s.thread}>
            <View style={s.bubble}>
              <View style={s.head}>
                <Text variant="caption" weight="strong" tone="title">
                  {header}
                </Text>
              </View>
              {shown ? (
                <Image
                  testID="alimtalk-image"
                  source={{ uri: shown }}
                  resizeMode="cover"
                  style={s.image}
                  onError={() => setFailed(shown)}
                />
              ) : null}
              <View style={s.body}>
                {lines.map((line, i) => (
                  <Line key={i} line={line} />
                ))}
              </View>
              {button ? (
                <View style={s.button}>
                  <Text variant="label" tone="title">
                    {button}
                  </Text>
                </View>
              ) : null}
            </View>
            {time ? (
              <Text variant="micro" tone="secondary">
                {time}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}
