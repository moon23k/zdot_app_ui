import { View } from 'react-native';
import { CheckGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { nextMultiple } from '../../internal/selection';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { ListRow } from '../list-row/list-row';
import { Text } from '../text/text';

export type CheckListOption<T extends string> = {
  value: T;
  label: string;
  valueText?: string;
  disabled?: boolean;
};

export type CheckListNotesProps = { items: readonly string[] };

export type CheckListSingleProps<T extends string> = {
  items: readonly CheckListOption<T>[];
  multiple?: false;
  value: T | null;
  onValueChange: (value: T) => void;
};

export type CheckListMultipleProps<T extends string> = {
  items: readonly CheckListOption<T>[];
  multiple: true;
  value: readonly T[];
  onValueChange: (value: T[]) => void;
  max?: number;
};

export type CheckListProps<T extends string = string> =
  CheckListNotesProps | CheckListSingleProps<T> | CheckListMultipleProps<T>;

const MARK = 20;

const useStyles = makeStyles((t) => ({
  root: { gap: t.space[5] },
  item: { flexDirection: 'row', gap: t.space[3] },
  mark: {
    width: MARK,
    height: MARK,
    marginTop: t.space[1] / 2,
    borderRadius: t.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
  },
  text: { flex: 1 },
}));

export function CheckList<T extends string = string>(props: CheckListProps<T>) {
  if ('onValueChange' in props) return <CheckListPick {...props} />;
  return <CheckListNotes items={props.items} />;
}

function CheckListNotes({ items }: CheckListNotesProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.root}>
      {items.map((item) => (
        <View key={item} style={s.item}>
          <View style={s.mark}>
            <CheckGlyph
              size={t.iconSize.sm}
              color={t.colors.primaryForeground}
            />
          </View>
          <Text variant="bodyLg" style={s.text}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

function CheckListPick<T extends string>(
  props: CheckListSingleProps<T> | CheckListMultipleProps<T>
) {
  const full =
    props.multiple === true &&
    props.max !== undefined &&
    props.value.length >= props.max;
  const isOn = (v: T) =>
    props.multiple === true ? props.value.includes(v) : props.value === v;
  const press = (v: T) => {
    haptic('select');
    if (props.multiple === true) {
      const next = nextMultiple(props.value, v, props.max);
      if (next) props.onValueChange(next);
    } else if (props.value !== v) {
      props.onValueChange(v);
    }
  };
  return (
    <View accessibilityRole={props.multiple ? undefined : 'radiogroup'}>
      {props.items.map((item) => {
        const on = isOn(item.value);
        return (
          <ListRow
            key={item.value}
            title={item.label}
            value={item.valueText}
            valueTone="muted"
            end="none"
            selection={props.multiple ? 'check' : 'radio'}
            selected={on}
            disabled={item.disabled || (full && !on)}
            onPress={() => press(item.value)}
          />
        );
      })}
    </View>
  );
}
