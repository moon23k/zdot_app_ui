import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { sample } from '../../__stories__/helpers';
import { CommentRow, type CommentRowProps } from './comment-row';

const noop = () => {};

function Demo(props: CommentRowProps) {
  return <CommentRow {...props} />;
}

const meta = {
  title: 'Components/CommentRow',
  component: Demo,
  args: {
    name: '빵집 결',
    time: '10분 전',
    body: '저희도 참여할게요. 토요일 11시 괜찮아요.',
    onMore: noop,
  },
} satisfies Meta<typeof Demo>;
export default meta;

export const Playground: StoryObj<typeof meta> = {};

export const Variants: StoryObj<typeof meta> = {
  render: () => (
    <>
      <CommentRow
        name="카페 온기"
        logo={sample(42, 96).uri}
        time="1시간 전"
        body="좋아요"
        onMore={noop}
      />
      <CommentRow
        name="아주 긴 가게 이름이 한 줄을 넘어가면 말줄임으로 잘립니다"
        time="어제"
        body="스탬프 판은 저희 가게에서 같이 인쇄할 수 있어요. 수량만 알려 주시면 이번 주 안에 나눠 드릴게요."
      />
    </>
  ),
};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <>
      <CommentRow loading />
      <CommentRow loading lines={2} />
    </>
  ),
};
