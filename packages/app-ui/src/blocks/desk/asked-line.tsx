import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type AskedLineProps = {
  text: string;
  image?: string | null;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 28;

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space[2] },
  thumb: { width: THUMB },
  bubble: {
    flexShrink: 1,
    paddingHorizontal: t.space[3],
    paddingVertical: t.space[2],
    borderRadius: t.radius.lg + t.space[1] / 2,
    backgroundColor: t.colors.recess,
  },
}));

export function AskedLine({ text, image, style }: AskedLineProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={[s.root, style]}>
      {image !== undefined ? (
        <Photo
          source={{ uri: image ?? '' }}
          seed={text}
          radius={t.radius.md}
          style={s.thumb}
        />
      ) : null}
      <View style={s.bubble}>
        <Text variant="label">{text}</Text>
      </View>
    </View>
  );
}
