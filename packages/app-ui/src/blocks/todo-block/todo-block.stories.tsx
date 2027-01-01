import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { FormCard } from '../../components/form-card/form-card';
import { useTheme } from '../../theme/theme-provider';
import { TodoBlock } from './todo-block';

const noop = () => {};

function Page({ children }: { children: ReactNode }) {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    padding: t.space[4],
    backgroundColor: t.colors.surface,
  };
  return <View style={page}>{children}</View>;
}

function Demo() {
  return (
    <Page>
      <FormCard title="할 일" aside="12.7 09:00 기준">
        <TodoBlock
          items={[
            {
              key: 'ship-overdue',
              label: '발송 기한 초과',
              count: 3,
              overdue: true,
              onPress: noop,
            },
            {
              key: 'claim-overdue',
              label: '취소 · 반품 결정 기한 초과',
              count: 1,
              overdue: true,
              onPress: noop,
            },
            {
              key: 'inquiry-today',
              label: '오늘 문의 응답',
              count: 2,
              onPress: noop,
            },
            {
              key: 'reservation-tomorrow',
              label: '내일 예약 확정',
              count: 1,
              onPress: noop,
            },
          ]}
        />
      </FormCard>
    </Page>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Blocks/TodoBlock',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Rows: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <Page>
      <FormCard title="할 일">
        <TodoBlock loading />
      </FormCard>
    </Page>
  ),
};
