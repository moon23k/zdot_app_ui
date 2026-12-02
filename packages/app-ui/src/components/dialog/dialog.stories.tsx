import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Row } from '../../__stories__/helpers';
import { Button } from '../button/button';
import { Sheet } from '../sheet/sheet';
import { Text } from '../text/text';
import { ToastProvider, useToast } from '../toast/toast';
import { Dialog } from './dialog';

function Demo() {
  const toast = useToast();
  const [basic, setBasic] = useState(false);
  const [danger, setDanger] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [nested, setNested] = useState(false);
  const [gift, setGift] = useState(false);
  const [plan, setPlan] = useState(false);

  return (
    <Row>
      <Button variant="secondary" onPress={() => setBasic(true)}>
        기본
      </Button>
      <Button variant="secondary" onPress={() => setDanger(true)}>
        삭제 확인
      </Button>
      <Button variant="secondary" onPress={() => setSheet(true)}>
        Sheet 위 Dialog
      </Button>
      <Button variant="secondary" onPress={() => setGift(true)}>
        그림
      </Button>
      <Button variant="secondary" onPress={() => setPlan(true)}>
        값 줄
      </Button>

      <Dialog
        open={plan}
        onOpenChange={setPlan}
        title="구독할까요?"
        confirmLabel="구독하기"
        rows={[
          { label: '결제 금액', value: '9,900원' },
          { label: '결제 카드', value: '신한카드 1234' },
          { label: '결제일', value: '매월 2일' },
        ]}
        onConfirm={() => setPlan(false)}
      />

      <Dialog
        open={gift}
        onOpenChange={setGift}
        title="로고 무료 생성권이 생겼어요"
        description="로고 만들기 1회 · 최대 4장"
        confirmLabel="로고 만들기"
        images={['logo-a', 'logo-b', 'logo-c']}
        onConfirm={() => setGift(false)}
      />

      <Dialog
        open={basic}
        onOpenChange={setBasic}
        title="주문을 접수할까요?"
        confirmLabel="접수"
        onConfirm={() => {
          setBasic(false);
          toast.show({ message: '주문을 접수했어요', tone: 'success' });
        }}
      />

      <Dialog
        open={danger}
        onOpenChange={setDanger}
        title="상품을 삭제할까요?"
        confirmLabel="삭제"
        danger
        loading={loading}
        onConfirm={() => {
          setLoading(true);
          setTimeout(() => {
            setLoading(false);
            setDanger(false);
            toast.show({ message: '상품을 삭제했어요' });
          }, 1200);
        }}
      />

      <Sheet open={sheet} onOpenChange={setSheet} title="주문 관리">
        <Text tone="muted">
          Sheet가 열린 채로 Dialog와 Toast가 위에 떠야 해요.
        </Text>
        <Button variant="danger" onPress={() => setNested(true)}>
          주문 취소
        </Button>
        <Dialog
          open={nested}
          onOpenChange={setNested}
          title="주문을 취소할까요?"
          danger
          confirmLabel="취소하기"
          cancelLabel="돌아가기"
          onConfirm={() => {
            setNested(false);
            toast.show({ message: '주문을 취소했어요', tone: 'danger' });
          }}
        />
      </Sheet>
    </Row>
  );
}

function Story() {
  return (
    <ToastProvider>
      <Demo />
    </ToastProvider>
  );
}

const meta = { title: 'Components/Dialog', component: Story } satisfies Meta<
  typeof Story
>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
