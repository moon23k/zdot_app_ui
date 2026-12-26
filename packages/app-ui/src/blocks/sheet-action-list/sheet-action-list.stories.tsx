import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Row } from '../../__stories__/helpers';
import { Button } from '../../components/button/button';
import { Sheet } from '../../components/sheet/sheet';
import { SheetActionList } from './sheet-action-list';

function Demo() {
  const [open, setOpen] = useState(true);
  const close = () => setOpen(false);
  return (
    <Row>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        시트 열기
      </Button>
      <Sheet open={open} onOpenChange={setOpen} title="노쇼">
        <SheetActionList
          items={[
            {
              label: '수수료 받기',
              value: '5,000원',
              valueTone: 'muted',
              onPress: close,
            },
            { label: '수수료 면제', onPress: close },
          ]}
        />
      </Sheet>
    </Row>
  );
}

const meta = {
  title: 'Blocks/Sheet/SheetActionList',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
