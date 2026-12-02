import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../text/text';

export type Fact = { label: string; met: boolean | null };

export type FactListProps = {
  items: readonly Fact[];
  style?: StyleProp<ViewStyle>;
};

export function FactList({ items, style }: FactListProps) {
  return (
    <View style={style}>
      <Text
        variant="label"
        tone="muted"
        accessibilityLabel={items
          .map(
            (item) =>
              `${item.label} ${item.met === null ? '확인 필요' : item.met ? '충족' : '충족 안 됨'}`
          )
          .join(', ')}
      >
        {items.map((item, i) => (
          <Text
            key={item.label}
            variant="label"
            tone={item.met === true ? 'muted' : 'disabled'}
          >
            {i ? ' · ' : ''}
            {item.label}
          </Text>
        ))}
      </Text>
    </View>
  );
}
