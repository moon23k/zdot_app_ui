import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SplitActions } from '../../internal/split-actions';
import { GroupStack } from '../../internal/edge';
import { makeStyles } from '../../utils/styles';
import { Button, ButtonGhost, type ButtonProps } from '../button/button';

export type SheetAction = Pick<
  ButtonProps,
  'loading' | 'done' | 'onBlocked' | 'cost' | 'was'
> & {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  quiet?: boolean;
};

export type SheetActionsProps = {
  primaryAction: SheetAction;
  secondaryAction?: SheetAction;
  children?: ReactNode;
};

const useStyles = makeStyles((t) => ({
  stack: { gap: t.layout.groupGap },
}));

function ActionButton({
  action,
  ghost,
}: {
  action: SheetAction;
  ghost?: boolean;
}) {
  const { label, quiet, ...button } = action;
  return (
    <Button
      size="lg"
      variant={ghost || quiet ? 'secondary' : 'primary'}
      {...button}
    >
      {label}
    </Button>
  );
}

export function SheetActions({
  primaryAction,
  secondaryAction,
  children,
}: SheetActionsProps) {
  const s = useStyles();
  return (
    <View style={s.stack}>
      <GroupStack>
        {children}
        {secondaryAction ? (
          <SplitActions
            ghost={ButtonGhost}
            primaryAction={primaryAction}
            secondaryAction={secondaryAction}
            render={(action, second) => (
              <ActionButton action={action} ghost={second} />
            )}
          />
        ) : (
          <ActionButton action={primaryAction} />
        )}
      </GroupStack>
    </View>
  );
}
