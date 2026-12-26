import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { SheetDeleteRow } from '../blocks/sheet-delete-row/sheet-delete-row';
import { SheetScroll } from '../blocks/sheet-scroll/sheet-scroll';
import { Button } from '../components/button/button';
import { Field } from '../components/field/field';
import { ListRow } from '../components/list-row/list-row';
import { Sheet } from '../components/sheet/sheet';
import { Row } from '../__stories__/helpers';
import { SheetSave } from './sheet-save';

const LINES = Array.from({ length: 24 }, (_, i) => `옵션 ${i + 1}`);

function Demo({ start }: { start: 'save' | 'two' | 'scroll' }) {
  const [open, setOpen] = useState<string | null>(start);
  const close = () => setOpen(null);
  return (
    <Row>
      <Button variant="secondary" onPress={() => setOpen(start)}>
        시트 열기
      </Button>
      <Sheet open={open === 'save'} onOpenChange={close} title="배송지">
        <SheetSave primaryAction={{ label: '저장', onPress: close }}>
          <Field label="이름" value="카페 온기" />
          <Field label="연락처" value="010-0000-0000" />
          <SheetDeleteRow onPress={close} />
        </SheetSave>
      </Sheet>
      <Sheet open={open === 'two'} onOpenChange={close} title="AI 응대">
        <SheetSave
          primaryAction={{ label: '켜기', onPress: close }}
          secondaryAction={{ label: '나중에', onPress: close }}
        >
          <ListRow title="배송 문의" tone="info" end="none" />
        </SheetSave>
      </Sheet>
      <Sheet open={open === 'scroll'} onOpenChange={close} title="옵션">
        <SheetScroll>
          {LINES.map((line) => (
            <ListRow key={line} title={line} end="none" onPress={close} />
          ))}
        </SheetScroll>
        <SheetSave primaryAction={{ label: '저장', onPress: close }} />
      </Sheet>
    </Row>
  );
}

const meta = {
  title: 'Templates/SheetSave',
  component: Demo,
} satisfies Meta<typeof Demo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Save: Story = { args: { start: 'save' } };
export const TwoActions: Story = { args: { start: 'two' } };
export const AfterScroll: Story = { args: { start: 'scroll' } };
