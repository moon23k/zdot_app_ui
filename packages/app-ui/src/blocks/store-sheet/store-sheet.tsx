import { View } from 'react-native';
import { CountBadge } from '../../components/count-badge/count-badge';
import { StoreMark } from '../../components/page-header/store-header';
import { Sheet } from '../../components/sheet/sheet';
import { Text } from '../../components/text/text';
import { CheckGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';

export type StoreSheetItem = {
  value: string;
  name: string;
  description?: string;
  count?: number;
  logo?: string | null;
  cover?: string | null;
};

export type StoreSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  stores: readonly StoreSheetItem[];
  value: string | null;
  onValueChange: (value: string) => void;
  bottomInset?: number;
};

const useStyles = makeStyles((t) => ({
  list: { marginHorizontal: -t.space[4] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    minHeight: t.listRow.twoLine,
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[2],
  },
  body: { flex: 1, gap: t.space[1] },
  check: { width: t.iconSize.md, height: t.iconSize.md },
}));

export function StoreSheet({
  open,
  onOpenChange,
  title = '스토어 선택',
  stores,
  value,
  onValueChange,
  bottomInset,
}: StoreSheetProps) {
  const t = useTheme();
  const s = useStyles();
  const counted = stores.some((store) => (store.count ?? 0) > 0);
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      bottomInset={bottomInset}
    >
      <View style={s.list} accessibilityRole="radiogroup">
        {stores.map((store) => {
          const on = store.value === value;
          return (
            <PressableBase
              key={store.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={
                store.count && store.count > 0
                  ? `${store.name}, 새 알림 ${store.count}건`
                  : store.name
              }
              onPress={() => {
                onOpenChange(false);
                if (!on) onValueChange(store.value);
              }}
              style={s.row}
              feedback="row"
            >
              <StoreMark
                name={store.name}
                logo={store.logo}
                cover={store.cover}
                size="lg"
              />
              <View style={s.body}>
                <Text variant="bodyLg" weight="medium" numberOfLines={1}>
                  {store.name}
                </Text>
                {store.description ? (
                  <Text variant="label" tone="muted" numberOfLines={1}>
                    {store.description}
                  </Text>
                ) : null}
              </View>
              {store.count ? (
                <CountBadge count={store.count} testID="store-sheet-count" />
              ) : null}
              {on ? (
                <CheckGlyph color={t.icon.accent} size={t.iconSize.md} />
              ) : counted ? (
                <View style={s.check} />
              ) : null}
            </PressableBase>
          );
        })}
      </View>
    </Sheet>
  );
}
