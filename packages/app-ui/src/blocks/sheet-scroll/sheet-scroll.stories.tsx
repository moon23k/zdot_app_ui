import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Row } from '../../__stories__/helpers';
import { Button } from '../../components/button/button';
import { ListRow } from '../../components/list-row/list-row';
import { Sheet } from '../../components/sheet/sheet';
import { SheetScroll } from './sheet-scroll';

function Demo() {
  const [open, setOpen] = useState(true);
  const close = () => setOpen(false);
  return (
    <Row>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        시트 열기
      </Button>
      <Sheet open={open} onOpenChange={setOpen} title="상품">
        <SheetScroll>
          {Array.from({ length: 24 }, (_, i) => (
            <ListRow
              key={i}
              title={`상품 ${i + 1}`}
              end="none"
              onPress={close}
            />
          ))}
        </SheetScroll>
      </Sheet>
    </Row>
  );
}

const meta = {
  title: 'Blocks/Sheet/SheetScroll',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
