import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Dimensions, StyleSheet, type TextStyle } from 'react-native';
import {
  AiReplyCard,
  CouponTicket,
  PhotoGrid,
  RequestCard,
  ReviewCard,
  ReviewDraftCard,
  ReviewScore,
  SummaryHeader,
  TimeSpanCard,
} from '../index';

const noop = () => {};

type Json = ReturnType<typeof screen.toJSON>;
type HostNode = {
  type: string;
  props: Record<string, unknown> & { style?: unknown };
  children: (HostNode | string)[] | null;
};

function flat(node: HostNode) {
  return (StyleSheet.flatten(node.props.style as TextStyle) ?? {}) as TextStyle;
}

function textScale(node: HostNode) {
  if (node.props.allowFontScaling === false) return 1;
  const cap = node.props.maxFontSizeMultiplier;
  const scale = Dimensions.get('window').fontScale || 1;
  return typeof cap === 'number' ? Math.min(scale, cap) : scale;
}

function boxes(json: Json): string[] {
  const out: string[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    const host = node as HostNode;
    const style = flat(host);
    if (style.position === 'absolute') return;
    if (host.type === 'Text') {
      out.push(((style.lineHeight ?? 0) * textScale(host)).toFixed(2));
      return;
    }
    if (
      host.props.importantForAccessibility === 'no-hide-descendants' &&
      style.overflow !== 'hidden'
    ) {
      (host.children ?? []).forEach((line) => {
        if (typeof line !== 'string')
          out.push(Number(flat(line).height).toFixed(2));
      });
      return;
    }
    if (typeof style.height === 'number') {
      out.push(style.height.toFixed(2));
      return;
    }
    if (style.overflow === 'hidden' && style.aspectRatio) {
      out.push(`ar${Number(style.aspectRatio).toFixed(3)}`);
      return;
    }
    walk(host.children);
  };
  walk(json);
  return out;
}

function texts(json: Json): string[] {
  const out: string[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    const host = node as HostNode;
    if (host.type === 'Text') {
      const words: string[] = [];
      const collect = (child: unknown) => {
        if (typeof child === 'string') words.push(child);
        else if (child && typeof child === 'object')
          ((child as HostNode).children ?? []).forEach(collect);
      };
      (host.children ?? []).forEach(collect);
      out.push(words.join(''));
      return;
    }
    walk(host.children);
  };
  walk(json);
  return out;
}

async function shape(element: ReactElement) {
  await render(element);
  const json = screen.toJSON();
  return { boxes: boxes(json), texts: texts(json) };
}

const photos = [
  { key: 'a', title: '24평 빌라 거주 청소', caption: '송파구 · 24평' },
  { key: 'b', title: '원룸 이사 청소', caption: '마포구 · 10평' },
  { key: 'c', title: '사무실 정기 청소', caption: '강남구 · 40평' },
];

const review = (
  <ReviewDraftCard
    product={{ name: '세라믹 머그' }}
    author="이도윤"
    date="오늘"
    rating={4}
    body="배송이 하루 늦었어요. 컵은 정말 예뻐요"
    draft="늦은 배송으로 기다리게 해 죄송해요"
    onSkip={noop}
    onSubmit={noop}
  />
);

const reply = (
  <AiReplyCard
    image=""
    caption="세라믹 머그 · 10:31"
    question="머그컵 용량이 몇 ml인가요?"
    answer="세라믹 머그는 350ml예요"
    onAction={noop}
  />
);

const cases: [string, ReactElement, ReactElement, string[]][] = [
  [
    'PhotoGrid',
    <PhotoGrid
      addLabel="사례 추가"
      items={photos}
      onAdd={noop}
      onPress={noop}
    />,
    <PhotoGrid loading addLabel="사례 추가" onAdd={noop} />,
    ['사례 추가'],
  ],
  [
    'PhotoGrid count',
    <PhotoGrid
      addLabel="사례 추가"
      items={photos.slice(0, 1).map(({ key, title }) => ({ key, title }))}
      onAdd={noop}
      onPress={noop}
    />,
    <PhotoGrid
      loading
      count={1}
      caption={false}
      addLabel="사례 추가"
      onAdd={noop}
    />,
    ['사례 추가'],
  ],
  [
    'CouponTicket',
    <CouponTicket
      value="3,000"
      unit="원"
      kind="주문 할인"
      title="봄맞이 3천원 할인"
      condition="2만 원 이상 · 1월 21일까지"
      code="SPRING3000"
      onCopyCode={noop}
      onPress={noop}
    />,
    <CouponTicket loading code />,
    [],
  ],
  [
    'CouponTicket usage',
    <CouponTicket
      value="10"
      unit="%"
      kind="주문 할인"
      title="10% 할인"
      used={3}
      issued={8}
    />,
    <CouponTicket loading condition={false} usage />,
    [],
  ],
  [
    'RequestCard',
    <RequestCard
      name="박비회원"
      due="D-13"
      urgent
      summary="원룸 · 10평 이하 · 서울 마포구"
      meta="11.05 요청"
      actionLabel="견적 보내기"
      onAction={noop}
      onPress={noop}
    />,
    <RequestCard loading actionLabel="견적 보내기" />,
    ['견적 보내기'],
  ],
  [
    'RequestCard closed',
    <RequestCard name="박비회원" summary="원룸" meta="11.05 요청" />,
    <RequestCard loading due={false} />,
    [],
  ],
  [
    'SummaryHeader',
    <SummaryHeader
      title="숲속 복층 객실"
      image={null}
      badge="판매 중"
      people="기준 4인 · 최대 6인"
    />,
    <SummaryHeader loading image badge people />,
    [],
  ],
  [
    'SummaryHeader fixed title',
    <SummaryHeader
      title="대표 로고"
      subtitle="로고 3개"
      image={null}
      actions={[{ key: 'new', label: '로고 만들기', onPress: noop }]}
    />,
    <SummaryHeader
      loading
      title="대표 로고"
      subtitle
      image
      actions={[{ key: 'new', label: '로고 만들기' }]}
    />,
    ['대표 로고', '로고 만들기'],
  ],
  [
    'TimeSpanCard',
    <TimeSpanCard
      startLabel="입실"
      start="16:00"
      endLabel="퇴실"
      end="11:00"
      middle="1~5박"
    />,
    <TimeSpanCard loading startLabel="입실" endLabel="퇴실" />,
    ['입실', '퇴실'],
  ],
];

function collapse(list: string[], at: number, count: number) {
  return [...list.slice(0, at + 1), ...list.slice(at + count)];
}

function repeat(list: string[], at: number, count: number) {
  return [
    ...list.slice(0, at),
    ...Array.from({ length: count }, () => list[at]!),
    ...list.slice(at + 1),
  ];
}

describe('card loading layout 2', () => {
  it.each(cases)(
    '%s keeps the same line boxes and only fixed words',
    async (_, real, loading, fixed) => {
      const shown = await shape(real);
      const wait = await shape(loading);
      expect(wait.boxes).toEqual(shown.boxes);
      expect(wait.texts).toEqual(fixed);
    }
  );

  it('ReviewDraftCard draws one star bar and two lines for body and draft', async () => {
    const shown = await shape(review);
    const wait = await shape(<ReviewDraftCard loading />);
    const stars = collapse(shown.boxes, 3, 5);
    const body = repeat(stars, 4, 2);
    expect(wait.boxes).toEqual(repeat(body, 8, 2));
    expect(wait.texts).toEqual(['답글 초안', '건너뛰기', '등록']);
  });

  it('ReviewCard draws one star bar and body lines', async () => {
    const shown = await shape(
      <ReviewCard
        rating={4}
        author="이도윤 · 오늘"
        body="컵은 정말 예뻐요"
        product={{ name: '세라믹 머그' }}
        status={{ label: '답글 대기', tone: 'warning' }}
        onPress={noop}
      />
    );
    const wait = await shape(<ReviewCard loading product status />);
    expect(wait.boxes).toEqual(repeat(collapse(shown.boxes, 0, 5), 3, 2));
    expect(wait.texts).toEqual([]);
    const full = await shape(
      <ReviewCard
        rating={5}
        author="손님"
        body="좋아요"
        photos={['a', 'b']}
        reply="감사해요"
      />
    );
    const waitFull = await shape(
      <ReviewCard loading lines={1} photos={2} reply />
    );
    expect(waitFull.boxes).toEqual(collapse(full.boxes, 0, 5));
    expect(waitFull.texts).toEqual([]);
  });

  it('ReviewScore keeps the star and label real while loading', async () => {
    const shown = await shape(<ReviewScore rating={4.6} count={128} />);
    const wait = await shape(<ReviewScore loading />);
    expect(shown.texts).toEqual(['4.6', '리뷰 128']);
    expect(wait.texts).toEqual(['리뷰']);
    expect(wait.boxes.slice(0, 2)).toEqual(shown.boxes.slice(0, 2));
    expect(wait.boxes[2]).toEqual(shown.boxes[2]);
    expect(wait.boxes[3]).toEqual(shown.boxes[2]);
  });

  it('ReviewDraftCard keeps its submitting state for real data', async () => {
    const shown = await shape(
      <ReviewDraftCard
        product={{ name: '세라믹 머그' }}
        author="이도윤"
        date="오늘"
        rating={4}
        body="컵은 정말 예뻐요"
        draft="감사해요"
        onSkip={noop}
        onSubmit={noop}
        submitting
      />
    );
    expect(shown.texts).toContain('세라믹 머그');
    expect(shown.texts).toContain('컵은 정말 예뻐요');
  });

  it('AiReplyCard draws two answer lines and keeps the edit action', async () => {
    const shown = await shape(reply);
    const wait = await shape(<AiReplyCard loading image />);
    expect(wait.boxes).toEqual(repeat(shown.boxes, 4, 2));
    expect(wait.texts).toEqual(['수정']);
    const bare = await shape(
      <AiReplyCard caption="10:31" question="용량?" answer="350ml예요" />
    );
    const waitBare = await shape(<AiReplyCard loading action={false} />);
    expect(waitBare.boxes).toEqual(repeat(bare.boxes, 3, 2));
    expect(waitBare.texts).toEqual([]);
  });

  it('keeps the fixed add cell pressable while loading', async () => {
    const onAdd = jest.fn();
    await render(<PhotoGrid loading addLabel="사례 추가" onAdd={onAdd} />);
    await fireEvent.press(screen.getByText('사례 추가'));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('keeps fixed actions real without data handlers', async () => {
    const onPress = jest.fn();
    await render(
      <SummaryHeader
        loading
        actions={[
          { key: 'a', label: '수정', onPress },
          { key: 'b', label: '공유' },
        ]}
      />
    );
    await fireEvent.press(screen.getByText('수정'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('공유')).toBeTruthy();
    await render(<RequestCard loading actionLabel="견적 보내기" />);
    expect(screen.getByText('견적 보내기')).toBeTruthy();
  });
});
