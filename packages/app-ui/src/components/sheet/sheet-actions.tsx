import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SplitActions } from '../../internal/split-actions';
import { RowEdgeContext } from '../../internal/flush-row';
import { StackGapContext, useSectionSlots } from '../../internal/surface';
import { useTheme } from '../../theme/theme-provider';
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
  stacked: { gap: 0 },
}));

function Stack({ children }: { children: ReactNode }) {
  const t = useTheme();
  const s = useStyles();
  const { stacked, nodes } = useSectionSlots(children);
  return (
    <View style={[s.stack, stacked && s.stacked]}>
      <StackGapContext.Provider value={stacked ? 0 : t.layout.groupGap}>
        <RowEdgeContext.Provider value={null}>{nodes}</RowEdgeContext.Provider>
      </StackGapContext.Provider>
    </View>
  );
}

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
      variant={ghost ? 'ghost' : quiet ? 'secondary' : 'primary'}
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
  return (
    <Stack>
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
    </Stack>
  );
}
