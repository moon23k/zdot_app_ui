import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Row } from '../../__stories__/helpers';
import { Button } from '../../components/button/button';
import { Sheet } from '../../components/sheet/sheet';
import { SheetDeleteRow } from './sheet-delete-row';

function Demo() {
  const [open, setOpen] = useState(true);
  const close = () => setOpen(false);
  return (
    <Row>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        시트 열기
      </Button>
      <Sheet open={open} onOpenChange={setOpen} title="사진">
        <SheetDeleteRow onPress={close} />
        <SheetDeleteRow label="회차 취소" disabled onPress={close} />
      </Sheet>
    </Row>
  );
}

const meta = {
  title: 'Blocks/Sheet/SheetDeleteRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
