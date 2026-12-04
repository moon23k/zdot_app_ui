import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { FormCard } from '../../components/form-card/form-card';
import {
  CardGlyph,
  ChecklistGlyph,
  FileGlyph,
  LinkGlyph,
  MessageGlyph,
  ReturnGlyph,
  TruckGlyph,
  WalletGlyph,
} from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { TodoBlock } from './todo-block';

const NOW = new Date('2026-12-04T12:00:00+09:00');
const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
const noop = () => {};

function Page({ children }: { children: ReactNode }) {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    padding: t.space[4],
    backgroundColor: t.colors.background,
  };
  return <View style={page}>{children}</View>;
}

function Demo() {
  return (
    <Page>
      <FormCard title="할 일" count={11}>
        <TodoBlock
          now={NOW}
          buckets={[
            {
              key: 'overdue',
              label: '기한 지남',
              overdue: true,
              items: [
                {
                  key: 'ship',
                  label: '발송',
                  icon: TruckGlyph,
                  count: 1,
                  due: at(-40),
                  onPress: noop,
                },
              ],
            },
            {
              key: 'today',
              label: '오늘',
              items: [
                {
                  key: 'inquiry',
                  label: '문의 응답',
                  icon: MessageGlyph,
                  count: 2,
                  due: at(50),
                  onPress: noop,
                },
                {
                  key: 'claim',
                  label: '취소 · 반품 결정',
                  icon: ReturnGlyph,
                  count: 1,
                  due: at(192),
                  onPress: noop,
                },
                {
                  key: 'quote',
                  label: '견적 요청',
                  icon: FileGlyph,
                  count: 1,
                  time: '11:20',
                  onPress: noop,
                },
                {
                  key: 'neighbor',
                  label: '동네 요청',
                  icon: LinkGlyph,
                  count: 1,
                  time: '10:48',
                  onPress: noop,
                },
              ],
            },
            {
              key: 'tomorrow',
              label: '내일',
              items: [
                {
                  key: 'billing',
                  label: '결제 문제',
                  icon: CardGlyph,
                  count: 1,
                  time: '09:00',
                  onPress: noop,
                },
                {
                  key: 'refund',
                  label: '환불',
                  icon: WalletGlyph,
                  count: 1,
                  time: '11:00',
                  onPress: noop,
                },
                {
                  key: 'reservation',
                  label: '예약 확정',
                  icon: ChecklistGlyph,
                  count: 1,
                  time: '12:00',
                  onPress: noop,
                },
              ],
            },
            { key: 'later', label: '이후', items: [] },
          ]}
        />
      </FormCard>
    </Page>
  );
}

const meta = {
  title: 'Blocks/TodoBlock',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Buckets: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Page>
      <FormCard title="할 일">
        <TodoBlock loading />
      </FormCard>
    </Page>
  ),
};
