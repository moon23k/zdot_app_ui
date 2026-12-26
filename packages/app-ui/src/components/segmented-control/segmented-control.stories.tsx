import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Column, Row, Section } from '../../__stories__/helpers';
import { MobileGlyph, MonitorGlyph } from '../../internal/glyphs';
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

function PillDemo() {
  const [device, setDevice] = useState<'web' | 'mobile'>('web');
  const [pick, setPick] = useState<'a' | 'b' | 'c'>('b');
  return (
    <Column>
      <Section title="아이콘 · 메모 · 길게 눌러 이름">
        <Row>
          <SegmentedControl
            variant="pill"
            items={[
              { value: 'web', label: '웹', icon: MonitorGlyph, note: '4개' },
              {
                value: 'mobile',
                label: '모바일',
                icon: MobileGlyph,
                note: '2개',
              },
            ]}
            value={device}
            onValueChange={setDevice}
          />
        </Row>
      </Section>
      <Section title="글자 · lg">
        <Row>
          <SegmentedControl
            variant="pill"
            size="lg"
            items={[
              { value: 'a', label: '1안' },
              { value: 'b', label: '2안' },
              { value: 'c', label: '3안' },
            ]}
            value={pick}
            onValueChange={setPick}
          />
        </Row>
      </Section>
    </Column>
  );
}

export const Pill: StoryObj<typeof meta> = { render: () => <PillDemo /> };
