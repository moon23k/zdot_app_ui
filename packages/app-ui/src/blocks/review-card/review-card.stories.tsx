import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { ReviewCard, ReviewScore, type ReviewCardProps } from './review-card';

function Demo(props: ReviewCardProps) {
  return <ReviewCard {...props} />;
}

const meta = {
  title: 'Blocks/ReviewCard',
  component: Demo,
  args: {
    rating: 2,
    author: '김민지 · 11월 8일',
    body: '포장이 엉망이라 실망했어요.',
    product: { name: '원목 트레이 · 라지' },
    status: { label: '미답변', tone: 'warning' },
  },
} satisfies Meta<typeof Demo>;
export default meta;

export const Playground: StoryObj<typeof meta> = {};

export const Score: StoryObj<typeof meta> = {
  render: () => <ReviewScore rating={4.6} count={128} />,
};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <>
      <ReviewScore loading />
      <ReviewScore rating={4.6} count={128} />
      <ReviewCard loading lines={1} product status />
      <ReviewCard
        rating={2}
        author="김민지 · 11월 8일"
        body="포장이 엉망이라 실망했어요."
        product={{ name: '원목 트레이 · 라지' }}
        status={{ label: '미답변', tone: 'warning' }}
      />
    </>
  ),
};
