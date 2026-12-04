import { useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { makeStyles } from '../../utils/styles';

export type ScreenThumbProps = {
  image?: string | null;
  style?: StyleProp<ViewStyle>;
};

const WIDTH = 26;
const HEIGHT = 40;
const PHOTO = 0.45;
const BAR = 2;
const BARS = ['100%', '100%', '62%'] as const;

const useStyles = makeStyles((t) => ({
  root: {
    width: WIDTH,
    height: HEIGHT,
    overflow: 'hidden',
    borderRadius: t.radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.sm,
  },
  photo: { height: HEIGHT * PHOTO, backgroundColor: t.colors.tile },
  image: { width: '100%', height: '100%' },
  bars: {
    gap: t.space[1],
    paddingTop: t.space[1],
    paddingHorizontal: t.space[1] - t.lineWidth.hairline,
  },
  bar: { height: BAR, borderRadius: BAR, backgroundColor: t.colors.recess },
}));

export function ScreenThumb({ image, style }: ScreenThumbProps) {
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  const shown = image && failed !== image ? image : null;
  return (
    <View
      testID="screen-thumb"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[s.root, style]}
    >
      <View style={s.photo}>
        {shown ? (
          <Image
            source={{ uri: shown }}
            resizeMode="cover"
            style={s.image}
            onError={() => setFailed(shown)}
          />
        ) : null}
      </View>
      <View style={s.bars}>
        {BARS.map((width, i) => (
          <View key={i} style={[s.bar, { width }]} />
        ))}
      </View>
    </View>
  );
}
