import { useState, type ReactNode } from 'react';
import {
  ScrollView,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { FlushRowContext } from '../../internal/flush-row';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type ColumnPagerProps<T> = {
  items: readonly T[];
  renderRow: (item: T, index: number) => ReactNode;
  keyOf: (item: T, index: number) => string;
  rows?: number;
  perView?: number;
  snap?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const useStyles = makeStyles((t) => ({
  card: { borderRadius: t.radius.md, overflow: 'hidden' },
}));

function chunk<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

export function ColumnPager<T>({
  items,
  renderRow,
  keyOf,
  rows = 4,
  perView,
  snap = true,
  style,
  testID,
}: ColumnPagerProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const screen = useWindowDimensions();
  const [width, setWidth] = useState(screen.width);
  const cards = perView !== undefined;
  const per = Math.max(1, perView ?? 1);
  const columns = chunk(items, cards ? 1 : Math.max(1, rows));
  const single = columns.length <= (cards ? per : 1);
  const track = width - t.layout.screenX * 2;
  const column = cards
    ? Math.max(
        0,
        Math.floor(
          (track - (single ? 0 : t.space[4]) - t.layout.itemGap * (per - 1)) /
            per
        )
      )
    : single
      ? track
      : Math.max(0, track - t.space[4]);
  const step = column + t.layout.itemGap;
  const size = cards ? 1 : rows;

  return (
    <ScrollView
      horizontal
      scrollEnabled={!single}
      showsHorizontalScrollIndicator={false}
      snapToInterval={single || !snap ? undefined : step}
      decelerationRate={snap ? 'fast' : 'normal'}
      disableIntervalMomentum={snap}
      onLayout={(e: LayoutChangeEvent) => {
        const next = e.nativeEvent.layout.width;
        if (next > 0 && next !== width) setWidth(next);
      }}
      contentContainerStyle={{
        gap: t.layout.itemGap,
        paddingHorizontal: t.layout.screenX,
      }}
      style={style}
      testID={testID}
    >
      {columns.map((group, c) => (
        <View
          key={keyOf(group[0] as T, c * size)}
          style={[{ width: column }, cards && s.card]}
          testID={testID ? `${testID}-column-${c}` : undefined}
        >
          <FlushRowContext.Provider value>
            {group.map((item, r) => {
              const index = c * size + r;
              return (
                <View key={keyOf(item, index)}>{renderRow(item, index)}</View>
              );
            })}
          </FlushRowContext.Provider>
        </View>
      ))}
    </ScrollView>
  );
}
