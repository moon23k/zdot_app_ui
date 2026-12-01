import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type InfoBlockProps = {
  label: string;
  value: string;
  caption?: string;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  label: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.faint,
  },
  value: {
    ...t.typography.body,
    marginTop: t.space[1],
    color: t.colors.title,
  },
  caption: {
    ...t.typography.eyebrow,
    fontWeight: '400',
    color: t.colors.faint,
  },
}));

export function InfoBlock({ label, value, caption, style }: InfoBlockProps) {
  const s = useStyles();
  return (
    <View accessible style={style}>
      <Text style={s.label}>{label}</Text>
      <Text selectable style={s.value}>
        {value}
      </Text>
      {caption ? (
        <Text selectable style={s.caption}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
