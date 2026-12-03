import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { demoPhotoList, sample } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { CourseStrip } from '../course-strip/course-strip';
import { PostCard, type PostCardProps } from './post-card';

const noop = () => {};
const photos = demoPhotoList.map((id) => sample(id, 800).uri);
const long =
  '이번 주 토요일 성수동 골목 가게 다섯 곳이 함께 스탬프 투어를 엽니다. 카페에서 시작해 빵집, 꽃집, 문구점, 소품 가게까지 차례로 들르면 마지막 가게에서 작은 선물을 드려요. 참여하실 사장님은 댓글로 알려 주세요. 준비물과 일정은 이번 주 안에 정리해서 다시 올릴게요.';

function Liked(props: PostCardProps) {
  const [liked, setLiked] = useState(props.liked ?? false);
  const likes = (props.likes ?? 0) + (liked ? 1 : 0) - (props.liked ? 1 : 0);
  return (
    <PostCard
      {...props}
      liked={liked}
      likes={likes}
      onLike={() => setLiked((v) => !v)}
    />
  );
}

function Feed() {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.colors.background }}>
      <Liked
        storeName="카페 온기"
        dong="성수동"
        time="3시간 전"
        kind="이야기"
        body="오늘 새로 볶은 원두 나눠 드려요. 근처 사장님들 들러 주세요."
        photos={photos.slice(0, 1)}
        likes={4}
        comments={2}
        onPress={noop}
        onAuthorPress={noop}
        onMore={noop}
      />
      <Liked
        storeName="살림공방"
        dong="성수동"
        time="어제"
        kind="질문"
        body="택배 픽업 시간 맞춰 주는 업체 아시는 분 계신가요?"
        photos={photos.slice(1, 3)}
        liked
        likes={1}
        onPress={noop}
        onMore={noop}
      />
      <Liked
        storeName="문구점 모노"
        logo={sample(26, 96).uri}
        dong="성수동"
        time="2일 전"
        kind="함께해요"
        body={long}
        photos={photos.slice(0, 5)}
        likes={12}
        comments={8}
        onPress={noop}
        onMore={noop}
      >
        <CourseStrip
          stops={[
            {
              key: 'a',
              name: '카페 온기',
              day: '토 10:00',
              status: 'accepted',
            },
            { key: 'b', name: '빵집 결', day: '토 11:00', status: 'accepted' },
            { key: 'c', name: '꽃집 봄', day: '토 13:00', status: 'invited' },
            {
              key: 'd',
              name: '문구점 모노',
              day: '토 15:00',
              status: 'accepted',
            },
          ]}
        />
      </Liked>
      <PostCard
        storeName="오늘의 옷장"
        dong="성수동"
        time="5일 전"
        kind="이야기"
        body="주말 영업시간 바꿨어요."
        photos={photos.slice(3, 6)}
        status="hidden"
        likes={0}
        comments={0}
        onMore={noop}
      />
    </View>
  );
}

const meta = {
  title: 'Blocks/PostCard',
  component: Liked,
  args: {
    storeName: '카페 온기',
    dong: '성수동',
    time: '3시간 전',
    kind: '이야기',
    body: long,
    photos: photos.slice(0, 2),
    likes: 3,
    comments: 1,
    onMore: noop,
    onAuthorPress: noop,
  },
} satisfies Meta<typeof Liked>;
export default meta;

export const Playground: StoryObj<typeof meta> = {};

export const Variants: StoryObj<typeof meta> = {
  render: () => <Feed />,
};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <>
      <PostCard loading kind />
      <PostCard loading photos={1} lines={3} kind />
      <PostCard loading photos={2} />
    </>
  ),
};
