import {
  SheetActions,
  type SheetActionsProps,
} from '../components/sheet/sheet-actions';

export type SheetSaveProps = SheetActionsProps;

export function SheetSave(props: SheetSaveProps) {
  return <SheetActions {...props} />;
}
