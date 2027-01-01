import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { Chip, type ChipSize } from '../chip/chip';
import { haptic } from '../../internal/haptics';
import { nextMultiple, nextSingle } from '../../internal/selection';

export type ChipGroupItem<T extends string> = {
  value: T;
  label: string;
  count?: number;
  cost?: number | null;
  disabled?: boolean;
};

type Single<T extends string> = {
  multiple?: false;
  value: T | null;
  onValueChange: (value: T | null) => void;
  deselectable?: boolean;
};

type Multiple<T extends string> = {
  multiple: true;
  value: readonly T[];
  onValueChange: (value: T[]) => void;
  max?: number;
};

export type ChipGroupProps<T extends string> = (Single<T> | Multiple<T>) & {
  items: readonly ChipGroupItem<T>[];
  size?: ChipSize;
  scroll?: boolean;
  even?: boolean;
  check?: boolean;
  trailing?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space[2] },
  evenRow: { flexWrap: 'nowrap' },
  evenChip: { flex: 1, minWidth: 0, paddingHorizontal: 0 },
  scroll: {
    marginHorizontal: -t.layout.screenX,
    marginVertical: -t.space[2],
    flexGrow: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: -t.layout.screenX,
    paddingRight: t.layout.screenX,
  },
  strip: { flex: 1, marginVertical: -t.space[2] },
  track: {
    flexDirection: 'row',
    gap: t.space[2],
    paddingHorizontal: t.layout.screenX,
    paddingVertical: t.space[2],
  },
}));

export function ChipGroup<T extends string>(props: ChipGroupProps<T>) {
  const s = useStyles();
  const { items, size, scroll, even, trailing, style } = props;
  const check = props.check ?? !!props.multiple;

  const isSelected = (v: T) =>
    props.multiple ? props.value.includes(v) : props.value === v;

  const press = (v: T) => {
    if (props.multiple) {
      const next = nextMultiple(props.value, v, props.max);
      if (next) props.onValueChange(next);
    } else {
      const next = nextSingle(props.value, v, props.deselectable);
      if (next !== undefined) props.onValueChange(next);
    }
  };

  const full =
    props.multiple &&
    props.max !== undefined &&
    props.value.length >= props.max;

  const chips = items.map((item) => {
    const selected = isSelected(item.value);
    return (
      <Chip
        key={item.value}
        selected={selected}
        check={check}
        size={size}
        count={item.count}
        cost={item.cost}
        disabled={item.disabled || (full && !selected)}
        accessibilityRole={props.multiple ? 'checkbox' : 'radio'}
        accessibilityState={{ checked: selected }}
        onPress={() => {
          haptic('select');
          press(item.value);
        }}
        style={even ? s.evenChip : undefined}
      >
        {item.label}
      </Chip>
    );
  });

  if (scroll) {
    const strip = (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole={props.multiple ? undefined : 'radiogroup'}
        style={trailing ? s.strip : [s.scroll, style]}
        contentContainerStyle={s.track}
      >
        {chips}
      </ScrollView>
    );
    return trailing ? (
      <View style={[s.row, style]}>
        {strip}
        <View>{trailing}</View>
      </View>
    ) : (
      strip
    );
  }

  return (
    <View
      accessibilityRole={props.multiple ? undefined : 'radiogroup'}
      style={[s.root, even && s.evenRow, style]}
    >
      {chips}
      {trailing}
    </View>
  );
}
