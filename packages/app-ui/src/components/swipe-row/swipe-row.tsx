import type { ReactNode } from 'react';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import {
  SWIPE_ACTION_WIDTH,
  SwipeAction,
} from '../../blocks/order-block/order-block';
import { makeStyles } from '../../utils/styles';

export type SwipeRowProps = {
  onDelete: () => void;
  disabled?: boolean;
  label?: string;
  children: ReactNode;
};

const FRICTION = 2;

const useStyles = makeStyles((t) => ({
  row: { backgroundColor: t.colors.surface },
}));

export function SwipeRow({
  onDelete,
  disabled = false,
  label = '삭제',
  children,
}: SwipeRowProps) {
  const s = useStyles();
  if (disabled) return <>{children}</>;
  return (
    <ReanimatedSwipeable
      friction={FRICTION}
      rightThreshold={SWIPE_ACTION_WIDTH / 2}
      overshootRight={false}
      childrenContainerStyle={s.row}
      renderRightActions={(_progress, _translation, methods) => (
        <SwipeAction
          label={label}
          tone="danger"
          onPress={() => {
            methods.close();
            onDelete();
          }}
        />
      )}
    >
      {children}
    </ReanimatedSwipeable>
  );
}
