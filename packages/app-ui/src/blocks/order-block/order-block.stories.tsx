import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { ListRow } from '../../components/list-row/list-row';
import { ToastProvider, useToast } from '../../components/toast/toast';
import { Section } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import { SWIPE_ACTION_WIDTH, SwipeAction } from './order-block';

const meta = {
  title: 'Blocks/SwipeAction',
  component: SwipeAction,
  args: { label: '발송 처리' },
} satisfies Meta<typeof SwipeAction>;
export default meta;

export const Swiped: StoryObj<typeof meta> = {};

export const Danger: StoryObj<typeof meta> = {
  args: { label: '삭제', tone: 'danger', onPress: () => {} },
};

const REPLIES = [
  {
    id: 'group',
    title: '단체 주문 할인',
    body: '20개 이상은 10% 할인돼요. 원하시는 수량을 알려 주세요',
  },
  {
    id: 'coupon',
    title: '첫 구매 쿠폰 자동 지급 안내',
    body: '첫 구매는 3,000원 쿠폰이 들어가요',
  },
  {
    id: 'swap',
    title: '교환 안내',
    body: '받으신 날부터 7일 안에 교환 신청하실 수 있어요',
  },
];

const useStyles = makeStyles((t) => ({
  swiped: {
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: t.colors.surface,
  },
  row: { width: '100%', marginLeft: -SWIPE_ACTION_WIDTH },
}));

function DeleteWithUndoDemo() {
  const s = useStyles();
  const toast = useToast();
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const remove = (id: string) => {
    setHidden((all) => new Set(all).add(id));
    toast.show({
      message: '삭제했어요',
      action: {
        label: '실행 취소',
        onPress: () =>
          setHidden((all) => {
            const next = new Set(all);
            next.delete(id);
            return next;
          }),
      },
    });
  };
  return (
    <Section title="밀어서 삭제 → 실행 취소">
      {REPLIES.filter((item) => !hidden.has(item.id)).map((item, index) =>
        index === 1 ? (
          <View key={item.id} style={s.swiped}>
            <View style={s.row}>
              <ListRow
                title={item.title}
                description={item.body}
                chevron={false}
              />
            </View>
            <SwipeAction
              label="삭제"
              tone="danger"
              onPress={() => remove(item.id)}
            />
          </View>
        ) : (
          <ListRow
            key={item.id}
            title={item.title}
            description={item.body}
            chevron={false}
          />
        )
      )}
    </Section>
  );
}

export const DeleteWithUndo: StoryObj<typeof meta> = {
  render: () => (
    <ToastProvider bottomInset={16}>
      <DeleteWithUndoDemo />
    </ToastProvider>
  ),
};
