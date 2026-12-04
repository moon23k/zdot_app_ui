import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Section } from '../../__stories__/helpers';
import { CountTabs } from './count-tabs';

type Stage = 'new' | 'ready' | 'shipping' | 'claim';

function Demo() {
  const [value, setValue] = useState<Stage>('new');
  return (
    <Section title="건수 붙는 밑줄 탭 · 0건은 숫자 숨김">
      <CountTabs
        value={value}
        onValueChange={setValue}
        items={[
          { value: 'new', label: '신규 주문', count: 2 },
          { value: 'ready', label: '배송 준비', count: 1 },
          { value: 'shipping', label: '배송 중', count: 1 },
          { value: 'claim', label: '클레임', count: 0 },
        ]}
      />
    </Section>
  );
}

type Tab = 'all' | 'order' | 'desk' | 'neighbor' | 'ops';

function DotDemo() {
  const [value, setValue] = useState<Tab>('all');
  return (
    <Section title="읽지 않음 점">
      <CountTabs
        value={value}
        onValueChange={setValue}
        items={[
          { value: 'all', label: '전체' },
          { value: 'order', label: '주문', dot: true },
          { value: 'desk', label: '응대', dot: true },
          { value: 'neighbor', label: '동네', dot: true },
          { value: 'ops', label: '운영' },
        ]}
      />
    </Section>
  );
}

function LoadingDemo() {
  const [value, setValue] = useState<Stage>('new');
  return (
    <Section title="건수 불러오는 중">
      <CountTabs
        loading
        value={value}
        onValueChange={setValue}
        items={[
          { value: 'new', label: '신규 주문' },
          { value: 'ready', label: '배송 준비' },
          { value: 'shipping', label: '배송 중' },
          { value: 'claim', label: '클레임' },
        ]}
      />
    </Section>
  );
}

const meta = {
  title: 'Components/CountTabs',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Dot: StoryObj<typeof meta> = {
  render: () => <DotDemo />,
};

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
