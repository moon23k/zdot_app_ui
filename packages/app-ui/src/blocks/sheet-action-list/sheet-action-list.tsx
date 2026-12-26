import { ListRow, type ListRowProps } from '../../components/list-row/list-row';

export type SheetActionItem = Pick<
  ListRowProps,
  'value' | 'valueTone' | 'leading' | 'image' | 'disabled'
> & {
  key?: string;
  label: string;
  onPress: () => void;
};

export type SheetActionListProps = {
  items: readonly (SheetActionItem | false | null | undefined)[];
};

export function SheetActionList({ items }: SheetActionListProps) {
  return (
    <>
      {items.map((item) => {
        if (!item) return null;
        const { key, label, ...row } = item;
        return <ListRow key={key ?? label} {...row} title={label} end="none" />;
      })}
    </>
  );
}
