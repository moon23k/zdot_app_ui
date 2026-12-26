import type { ReactNode } from 'react';
import { ActionButton, type TemplateAction } from './parts';
import { Group } from './group';

export type SheetSaveProps = {
  primaryAction: TemplateAction;
  secondaryAction?: TemplateAction;
  children?: ReactNode;
};

export function SheetSave({
  primaryAction,
  secondaryAction,
  children,
}: SheetSaveProps) {
  return (
    <Group>
      {children}
      <ActionButton action={primaryAction} />
      {secondaryAction ? (
        <ActionButton action={secondaryAction} variant="ghost" />
      ) : null}
    </Group>
  );
}
