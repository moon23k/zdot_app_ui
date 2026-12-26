import { ListRow } from '../../components/list-row/list-row';

export type SheetDeleteRowProps = {
  label?: string;
  disabled?: boolean;
  onPress: () => void;
};

export function SheetDeleteRow({
  label = '삭제',
  disabled,
  onPress,
}: SheetDeleteRowProps) {
  return (
    <ListRow
      title={label}
      tone="danger"
      disabled={disabled}
      onPress={onPress}
    />
  );
}
