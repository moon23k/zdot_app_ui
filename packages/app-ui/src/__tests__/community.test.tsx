import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  Avatar,
  CommentRow,
  CourseStrip,
  PostCard,
  StoreGlyph,
  ThemeProvider,
} from '../index';

const post = {
  storeName: '카페 온기',
  dong: '성수동',
  time: '3시간 전',
  kind: '이야기',
  body: '오늘 새로 볶은 원두 나눠 드려요.',
};

type Host = {
  props: Record<string, unknown>;
  children: readonly (Host | string)[];
};

function withLayout(node: Host): Host | undefined {
  if (typeof node.props.onLayout === 'function') return node;
  for (const child of node.children) {
    if (typeof child === 'string') continue;
    const hit = withLayout(child);
    if (hit) return hit;
  }
  return undefined;
}

describe('Avatar', () => {
  it('draws the given fallback glyph when there is no photo', async () => {
    const fallback = jest.fn(() => null);
    await render(
      <ThemeProvider>
        <Avatar size="md" fallback={fallback} />
      </ThemeProvider>
    );
    expect(fallback).toHaveBeenCalledWith(
      expect.objectContaining({ size: 24 })
    );
    fallback.mockClear();
    await render(<Avatar fallback={fallback} uri="https://x.test/a.png" />);
    expect(fallback).not.toHaveBeenCalled();
    await render(<Avatar fallback={StoreGlyph} />);
  });
});

describe('PostCard', () => {
  it('shows the header, meta line and kind as plain text', async () => {
    await render(<PostCard {...post} />);
    expect(screen.getByText('카페 온기')).toBeTruthy();
    expect(screen.getByText('성수동 · 3시간 전')).toBeTruthy();
    expect(screen.getByText('이야기')).toBeTruthy();
    expect(screen.queryByText('숨김')).toBeNull();
    expect(screen.queryByText('더보기')).toBeNull();
  });

  it('toggles like and opens the menu without pressing the card', async () => {
    const onPress = jest.fn();
    const onLike = jest.fn();
    const onMore = jest.fn();
    await render(
      <PostCard
        {...post}
        likes={3}
        comments={2}
        onPress={onPress}
        onLike={onLike}
        onMore={onMore}
      />
    );
    const like = screen.getByLabelText('좋아요 3');
    expect(like.props.accessibilityState).toMatchObject({ selected: false });
    await fireEvent.press(like);
    await fireEvent.press(screen.getByLabelText('더보기'));
    expect(onLike).toHaveBeenCalledTimes(1);
    expect(onMore).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByLabelText('댓글 2')).toBeTruthy();
    await render(<PostCard {...post} liked likes={4} onLike={onLike} />);
    expect(
      screen.getByLabelText('좋아요 4').props.accessibilityState
    ).toMatchObject({ selected: true });
  });

  it('opens the author from the avatar and name without pressing the card', async () => {
    const onPress = jest.fn();
    const onAuthorPress = jest.fn();
    await render(
      <PostCard {...post} onPress={onPress} onAuthorPress={onAuthorPress} />
    );
    const author = screen.getByLabelText('카페 온기 가게 보기');
    expect(author.props.accessibilityRole).toBe('button');
    await fireEvent.press(author);
    expect(onAuthorPress).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
    await render(<PostCard {...post} />);
    expect(screen.queryByLabelText('카페 온기 가게 보기')).toBeNull();
  });

  it('clamps the body to four lines and expands with 더보기', async () => {
    await render(<PostCard {...post} />);
    const shown = screen.getAllByText(post.body)[0]!;
    expect(shown.props.numberOfLines).toBe(4);
    await fireEvent(
      screen.getByTestId('post-measure', { includeHiddenElements: true }),
      'textLayout',
      {
        nativeEvent: { lines: Array.from({ length: 6 }, () => ({})) },
      }
    );
    await fireEvent.press(screen.getByText('더보기'));
    expect(screen.queryByText('더보기')).toBeNull();
    expect(screen.getByText(post.body).props.numberOfLines).toBeUndefined();
  });

  it('keeps short bodies without 더보기', async () => {
    await render(<PostCard {...post} />);
    await fireEvent(
      screen.getByTestId('post-measure', { includeHiddenElements: true }),
      'textLayout',
      {
        nativeEvent: { lines: [{}, {}] },
      }
    );
    expect(screen.queryByText('더보기')).toBeNull();
  });

  it('lays out one, two and many photos', async () => {
    const onPhotoPress = jest.fn();
    await render(
      <PostCard {...post} photos={['a']} onPhotoPress={onPhotoPress} />
    );
    await fireEvent.press(screen.getByLabelText('사진 1'));
    expect(onPhotoPress).toHaveBeenLastCalledWith(0);
    await render(
      <PostCard {...post} photos={['a', 'b']} onPhotoPress={onPhotoPress} />
    );
    await fireEvent.press(screen.getByLabelText('사진 2'));
    expect(onPhotoPress).toHaveBeenLastCalledWith(1);
    await render(<PostCard {...post} photos={['a', 'b', 'c', 'd', 'e']} />);
    const card = screen.getByLabelText(`${post.storeName}, ${post.body}`);
    const frame = withLayout(card as unknown as Host);
    await fireEvent(frame as never, 'layout', {
      nativeEvent: { layout: { width: 320, height: 200 } },
    });
    expect(screen.getByLabelText('사진 5장')).toBeTruthy();
    expect(screen.getByText('+2')).toBeTruthy();
  });

  it('marks hidden posts and renders the event slot', async () => {
    await render(
      <PostCard {...post} status="hidden">
        <CourseStrip
          stops={[{ key: 'a', name: '빵집 결', day: '토', status: 'accepted' }]}
        />
      </PostCard>
    );
    expect(screen.getByText('숨김')).toBeTruthy();
    expect(screen.getByLabelText('빵집 결, 토')).toBeTruthy();
  });

  it('draws a loading card without text', async () => {
    await render(<PostCard loading photos={2} kind />);
    expect(screen.queryAllByText(/./)).toHaveLength(0);
  });
});

describe('CommentRow', () => {
  it('shows name, time, body and the menu', async () => {
    const onMore = jest.fn();
    await render(
      <CommentRow
        name="빵집 결"
        time="10분 전"
        body="참여할게요"
        onMore={onMore}
      />
    );
    expect(screen.getByText('빵집 결')).toBeTruthy();
    expect(screen.getByText('· 10분 전')).toBeTruthy();
    expect(screen.getByText('참여할게요')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('더보기'));
    expect(onMore).toHaveBeenCalledTimes(1);
    await render(
      <CommentRow name="빵집 결" time="10분 전" body="참여할게요" />
    );
    expect(screen.queryByLabelText('더보기')).toBeNull();
  });

  it('draws a loading row without text', async () => {
    await render(<CommentRow loading lines={2} />);
    expect(screen.queryAllByText(/./)).toHaveLength(0);
  });
});

describe('CourseStrip', () => {
  const stops = [
    { key: 'a', name: '카페 온기', day: '토 10:00', status: 'accepted' },
    { key: 'b', name: '꽃집 봄', day: '토 13:00', status: 'invited' },
    { key: 'c', name: '소품 가게', day: '토 14:00', status: 'declined' },
  ] as const;

  it('hides declined stops and labels invited ones', async () => {
    const onPressStop = jest.fn();
    await render(<CourseStrip stops={stops} onPressStop={onPressStop} />);
    expect(screen.getByText('토 10:00')).toBeTruthy();
    expect(screen.getAllByText('초대 중')).toHaveLength(1);
    expect(screen.queryByText('토 14:00')).toBeNull();
    await fireEvent.press(screen.getByLabelText('꽃집 봄, 토 13:00, 초대 중'));
    expect(onPressStop).toHaveBeenCalledWith('b');
  });

  it('renders nothing when every stop declined', async () => {
    await render(<CourseStrip stops={[stops[2]]} />);
    expect(screen.toJSON()).toBeNull();
  });
});
