import { useContext } from 'react';
import { View } from 'react-native';
import { FlushRowContext } from '../../internal/flush-row';
import type { IconSlot } from '../../internal/icon';
import { makeStyles } from '../../utils/styles';
import { EmptySlots, type EmptySlotsSize } from '../empty-slots/empty-slots';
import { EmptyState, type EmptyStateProps } from '../empty-state/empty-state';

export type EmptyAdd = {
  label: string;
  onAdd: () => void;
  size?: EmptySlotsSize;
  count?: number;
  icon?: IconSlot;
  nav?: boolean;
};

export type EmptyBodyProps = Pick<EmptyStateProps, 'title' | 'action'> & {
  add?: EmptyAdd;
};

const useStyles = makeStyles((t) => ({
  side: { paddingHorizontal: t.layout.screenX },
}));

export function EmptyBody({ add, title, action }: EmptyBodyProps) {
  const s = useStyles();
  const flush = useContext(FlushRowContext);
  if (!add) {
    return <EmptyState variant="section" title={title} action={action} />;
  }
  return (
    <View style={flush ? undefined : s.side}>
      <EmptySlots {...add} />
    </View>
  );
}
