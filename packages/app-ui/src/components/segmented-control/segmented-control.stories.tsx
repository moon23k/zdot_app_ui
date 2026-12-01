import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Column, Section } from '../../__stories__/helpers';
import { SegmentedControl } from './segmented-control';

function Demo() {
  const [tab, setTab] = useState<'layout' | 'background' | 'space'>('layout');
  const [desk, setDesk] = useState<'all' | 'ask' | 'claim' | 'review'>('all');
  return (
    <Column>
      <Section title="구획">
        <SegmentedControl
          items={[
            { value: 'layout', label: '배치' },
            { value: 'background', label: '배경' },
            { value: 'space', label: '여백' },
          ]}
          value={tab}
          onValueChange={setTab}
        />
      </Section>
      <Section title="분할 막대 · 칸 = 글자 + 수">
        <SegmentedControl
          size="lg"
          items={[
            { value: 'all', label: '전체' },
            { value: 'ask', label: '문의', count: 3 },
            { value: 'claim', label: '클레임', count: 2 },
            { value: 'review', label: '리뷰', count: 2 },
          ]}
          value={desk}
          onValueChange={setDesk}
        />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/SegmentedControl',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
