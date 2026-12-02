import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { StepScreen } from '../blocks/step-screen/step-screen';
import { Button } from '../components/button/button';
import { ChipGroup } from '../components/chip-group/chip-group';
import { ListRow } from '../components/list-row/list-row';
import { SkeletonText } from '../components/skeleton/skeleton';
import { Column, useLoadDemo } from '../__stories__/helpers';
import { Phone } from '../__stories__/phone';
import { Group } from './group';
import { DashboardTemplate } from './scroll-templates';

const stories = ['좋아서 시작', '가족이 함께', '오래 해 온 일'].map(
  (label) => ({
    value: label,
    label,
  })
);
const moods = ['포근한', '단정한', '활기찬'].map((label) => ({
  value: label,
  label,
}));

function Demo() {
  const [story, setStory] = useState<string[]>(['좋아서 시작']);
  const [mood, setMood] = useState<string[]>([]);
  return (
    <Phone>
      <StepScreen
        title="가게 이야기를 들려주세요"
        total={6}
        current={4}
        onBack={() => {}}
        primaryAction={{ label: '다음', onPress: () => {} }}
      >
        <Group title="시작한 계기">
          <ChipGroup
            multiple
            max={2}
            items={stories}
            value={story}
            onValueChange={setStory}
          />
        </Group>
        <Group title="분위기" aside="선택">
          <ChipGroup
            multiple
            max={2}
            items={moods}
            value={mood}
            onValueChange={setMood}
          />
        </Group>
      </StepScreen>
    </Phone>
  );
}

function LoadingDemo() {
  const [sales, replaySales] = useLoadDemo(200);
  const [orders, replayOrders] = useLoadDemo(900);
  const [asks, replayAsks] = useLoadDemo(1100);
  return (
    <Column>
      <Phone title="하루 리빙" tab="home">
        <DashboardTemplate>
          <Group
            title="오늘 매출"
            status={sales}
            skeleton={<SkeletonText variant="title" span="mid" />}
          >
            <ListRow title="128,000원" titleFigures="all" />
          </Group>
          <Group title="최근 주문" status={orders}>
            <ListRow title="린넨 오버핏 셔츠" value="35,000원" />
            <ListRow title="머그컵" value="18,000원" />
          </Group>
          <Group
            title="답변할 문의"
            status={asks}
            skeleton={<SkeletonText variant="body" span="long" />}
          >
            <ListRow title="배송 언제 오나요?" />
          </Group>
        </DashboardTemplate>
      </Phone>
      <Button
        variant="secondary"
        size="sm"
        onPress={() => {
          replaySales();
          replayOrders();
          replayAsks();
        }}
      >
        다시 불러오기
      </Button>
    </Column>
  );
}

const meta = { title: 'Templates/Group', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
