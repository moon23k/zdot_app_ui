import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Row, sample } from '../../__stories__/helpers';
import { PhotoPickGrid } from '../../blocks/photo-pick-grid/photo-pick-grid';
import { InsetProvider } from '../../theme/inset-provider';
import { Button } from '../button/button';
import { Field } from '../field/field';
import { Text } from '../text/text';
import { Sheet, SheetOptions } from './sheet';

const PHOTOS = [1060, 1080, 225, 30, 42, 63];

function Demo() {
  const [memo, setMemo] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pick, setPick] = useState(false);
  const [carrier, setCarrier] = useState<string | null>('cj');
  const [charge, setCharge] = useState(false);
  const [amount, setAmount] = useState<string | null>('30000');
  const [photos, setPhotos] = useState(false);
  const [picked, setPicked] = useState<string[]>(['1060']);
  return (
    <Row>
      <Button variant="secondary" onPress={() => setMemo(true)}>
        메모 입력 (키보드)
      </Button>
      <Button variant="secondary" onPress={() => setConfirm(true)}>
        닫기 막힘
      </Button>
      <Button variant="secondary" onPress={() => setPick(true)}>
        하나 고르기
      </Button>
      <Button variant="secondary" onPress={() => setCharge(true)}>
        라디오 · 보조 값
      </Button>
      <Button variant="secondary" onPress={() => setPhotos(true)}>
        사진 고르기 (가장자리까지)
      </Button>

      <Sheet open={photos} onOpenChange={setPhotos} bleed>
        <PhotoPickGrid
          items={PHOTOS.map((id) => ({
            key: String(id),
            image: sample(id).uri,
          }))}
          value={picked}
          onValueChange={setPicked}
          max={6}
          onDone={() => setPhotos(false)}
        />
      </Sheet>

      <Sheet open={charge} onOpenChange={setCharge} title="충전할 금액">
        <SheetOptions
          mark="radio"
          items={[
            {
              value: '10000',
              label: '10,000',
              valueText: '부가세 포함 11,000원',
            },
            {
              value: '30000',
              label: '30,000',
              valueText: '부가세 포함 33,000원',
            },
            {
              value: '50000',
              label: '50,000',
              valueText: '부가세 포함 55,000원',
            },
            { value: 'custom', label: '직접 입력' },
          ]}
          value={amount}
          onValueChange={setAmount}
        />
        <Button size="lg" onPress={() => setCharge(false)}>
          33,000원 결제
        </Button>
      </Sheet>

      <Sheet open={pick} onOpenChange={setPick} title="택배사">
        <SheetOptions
          items={[
            { value: 'cj', label: 'CJ대한통운', valueText: '기본' },
            { value: 'post', label: '우체국택배' },
            { value: 'hanjin', label: '한진택배' },
          ]}
          value={carrier}
          onValueChange={(next) => {
            setCarrier(next);
            setPick(false);
          }}
        />
      </Sheet>

      <InsetProvider bottom={24}>
        <Sheet
          open={memo}
          onOpenChange={setMemo}
          title="배송 메모"
          primaryAction={{ label: '저장', onPress: () => setMemo(false) }}
        >
          <Field placeholder="예) 문 앞에 놓아주세요" autoFocus />
        </Sheet>
      </InsetProvider>

      <Sheet
        open={confirm}
        onOpenChange={setConfirm}
        title="주문을 취소할까요?"
        dismissible={false}
      >
        <Text tone="muted">
          취소하면 결제 금액이 환불되고 되돌릴 수 없어요.
        </Text>
        <Button variant="danger" onPress={() => setConfirm(false)}>
          주문 취소
        </Button>
        <Button variant="ghost" onPress={() => setConfirm(false)}>
          돌아가기
        </Button>
      </Sheet>
    </Row>
  );
}

const meta = { title: 'Components/Sheet', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
