import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { GridBars } from './grid-bars';

const WEEK = [142000, 90000, 166000, 157000, 180000, 236000, 112000];

const WEEK_AXIS = [
  ['월', '23'],
  ['화', '24'],
  ['수', '25'],
  ['목', '26'],
  ['금', '27'],
  ['토', '28'],
  ['일', '29'],
] as const;

const won = (value: number) =>
  `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}원`;

function WeekDemo() {
  const t = useTheme();
  const [selected, setSelected] = useState<number | null>(5);
  const card = {
    maxWidth: 358,
    padding: t.space[4] + 2,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  };
  return (
    <Section title="주간 매출 · 막대 눌러 고르기">
      <View style={card}>
        <GridBars
          barStyle="thin"
          data={WEEK}
          selected={selected}
          onSelect={setSelected}
          valueLabel={(i) => won(WEEK[i] ?? 0)}
          axisLabels={WEEK_AXIS}
        />
      </View>
    </Section>
  );
}

const MONTH = [
  13500, 0, 31500, 0, 0, 49500, 0, 20250, 0, 0, 0, 67500, 0, 27000, 0, 0, 40500,
  0, 0, 58500, 0, 0, 18000, 0, 0, 36000, 18000, 0, 0, 225000,
];

function Demo() {
  const t = useTheme();
  const card = {
    maxWidth: 358,
    padding: t.space[4] + 2,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  };
  return (
    <>
      <Section title="최근 30일 · 오늘만 주황">
        <View style={card}>
          <GridBars
            data={MONTH}
            axisLabels={['11.2', '11.12', '11.22', '12.1']}
            accessibilityLabel="최근 30일 순매출"
          />
        </View>
      </Section>
      <Section title="7일 · 눈금 3줄 · 강조 없음">
        <View style={card}>
          <GridBars
            data={[22, 40, 14, 52, 34, 46, 30]}
            ticks={3}
            highlight={null}
            formatTick={(v) => `${Math.round(v)}건`}
            axisLabels={['월', '화', '수', '목', '금', '토', '일']}
          />
        </View>
      </Section>
      <Section title="값 없음">
        <View style={card}>
          <GridBars data={[0, 0, 0, 0, 0, 0, 0]} />
        </View>
      </Section>
    </>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/GridBars',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Selectable: StoryObj<typeof meta> = {
  render: () => <WeekDemo />,
};

function LoadingDemo() {
  const t = useTheme();
  const card = {
    maxWidth: 358,
    padding: t.space[4] + 2,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  };
  return (
    <>
      <Section title="최근 30일 · 불러오는 중">
        <View style={card}>
          <GridBars loading axisLabels count={MONTH.length} />
        </View>
      </Section>
      <Section title="주간 매출 · 가는 막대 · 불러오는 중">
        <View style={card}>
          <GridBars loading barStyle="thin" axisLabels={WEEK_AXIS} />
        </View>
      </Section>
      <Section title="7일 · 눈금 3줄 · 불러오는 중">
        <View style={card}>
          <GridBars
            loading
            count={7}
            ticks={3}
            axisLabels={['월', '화', '수', '목', '금', '토', '일']}
          />
        </View>
      </Section>
    </>
  );
}

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
