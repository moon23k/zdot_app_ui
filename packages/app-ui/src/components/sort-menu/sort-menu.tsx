import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { Sheet, SheetOptions } from '../sheet/sheet';
import { Text } from '../text/text';

export type SortMenuItem<T extends string> = { value: T; label: string };

export type SortMenuProps<T extends string> = {
  items: readonly SortMenuItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  title?: string;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: t.space[1],
    minHeight: t.minTouchSize,
  },
  down: { transform: [{ rotate: '90deg' }] },
}));

export function SortMenu<T extends string>({
  items,
  value,
  onValueChange,
  title = '정렬',
  bottomInset,
  style,
}: SortMenuProps<T>) {
  const t = useTheme();
  const s = useStyles();
  const [open, setOpen] = useState(false);
  const current = items.find((item) => item.value === value) ?? items[0];
  return (
    <>
      <PressableBase
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${current?.label ?? ''}`}
        feedback="small"
        onPress={() => setOpen(true)}
        style={[s.root, style]}
      >
        <Text variant="label" tone="muted">
          {current?.label ?? ''}
        </Text>
        <View style={s.down}>
          <ChevronGlyph color={t.icon.default} size={t.iconSize.sm} />
        </View>
      </PressableBase>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title={title}
        compact
        bottomInset={bottomInset}
      >
        <SheetOptions
          items={items}
          value={value}
          onValueChange={(next) => {
            setOpen(false);
            if (next !== value) onValueChange(next);
          }}
        />
      </Sheet>
    </>
  );
}
