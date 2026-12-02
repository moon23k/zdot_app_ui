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
  value: { marginTop: t.space[1] },
}));

export function InfoBlock({ label, value, caption, style }: InfoBlockProps) {
  const s = useStyles();
  return (
    <View accessible style={style}>
      <Text variant="eyebrow" weight="regular" tone="muted">
        {label}
      </Text>
      <Text selectable tone="title" style={s.value}>
        {value}
      </Text>
      {caption ? (
        <Text selectable variant="eyebrow" weight="regular" tone="muted">
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
