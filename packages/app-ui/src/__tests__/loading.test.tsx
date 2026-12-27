import { act, fireEvent, render, screen } from '@testing-library/react-native';
import {
  Dimensions,
  StyleSheet,
  Text as RNText,
  View,
  type ViewStyle,
} from 'react-native';
import {
  CalendarTemplate,
  DashboardTemplate,
  DetailTemplate,
  Group,
  ListRow,
  ListTemplate,
  NoticeTemplate,
  Settle,
  Skeleton,
  Text,
  defaultThemes,
} from '../index';
import { useLoadGate } from '../internal/settle';
import type { TypographyKey } from '../types';

let mockReduced = false;
jest.mock('../internal/use-reduced-motion', () => ({
  useReducedMotion: () => mockReduced,
}));

const t = defaultThemes.light;
const { delay, hold, window: span } = t.motion.loading;

function Probe({ loading }: { loading: boolean }) {
  const gate = useLoadGate(loading);
  return <RNText>{`${gate.phase}${gate.fresh ? ' fresh' : ''}`}</RNText>;
}

type Host = ReturnType<typeof screen.getByText>;

function busyAround(node: Host) {
  let at: Host | null = node;
  while (at && !at.props.accessibilityState?.busy) at = at.parent;
  return at;
}

async function wait(ms: number) {
  await act(() => jest.advanceTimersByTime(ms));
}

beforeEach(() => {
  mockReduced = false;
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('load gate', () => {
  it('shows no skeleton before the delay and one at the delay', async () => {
    await render(<Probe loading />);
    await wait(delay - 1);
    expect(screen.getByText('wait')).toBeTruthy();
    await wait(1);
    expect(screen.getByText('skeleton')).toBeTruthy();
  });

  it('shows content without a skeleton when data arrives before the delay', async () => {
    const view = await render(<Probe loading />);
    await wait(delay - 1);
    await view.rerender(<Probe loading={false} />);
    expect(screen.getByText('content')).toBeTruthy();
  });

  it('holds a shown skeleton until the hold ends', async () => {
    const view = await render(<Probe loading />);
    await wait(delay);
    await view.rerender(<Probe loading={false} />);
    await wait(hold - 1);
    expect(screen.getByText('skeleton')).toBeTruthy();
    await wait(1);
    expect(screen.getByText('content fresh')).toBeTruthy();
  });
});

describe('Group status', () => {
  function Section({ status }: { status: 'loading' | 'ready' | 'error' }) {
    return (
      <Group title="최근 주문" status={status} onRetry={() => {}}>
        <Text>머그컵 2개</Text>
      </Group>
    );
  }

  it('keeps the title real and marks the section busy while loading', async () => {
    await render(<Section status="loading" />);
    expect(screen.getByText('최근 주문')).toBeTruthy();
    expect(screen.queryByText('머그컵 2개')).toBeNull();
    expect(busyAround(screen.getByText('최근 주문'))).toBeBusy();
    await wait(delay - 1);
    expect(
      screen.queryByTestId('load-skeleton', { includeHiddenElements: true })
    ).toBeNull();
    await wait(1);
    expect(
      screen.getByTestId('load-skeleton', { includeHiddenElements: true })
    ).toBeTruthy();
  });

  it('cross-fades into content after the hold', async () => {
    const view = await render(<Section status="loading" />);
    await wait(delay);
    await view.rerender(<Section status="ready" />);
    await wait(hold);
    expect(screen.getByText('머그컵 2개')).toBeTruthy();
    expect(screen.getByTestId('load-content').props.entering).toBeTruthy();
  });

  it('swaps without entering when motion is reduced', async () => {
    mockReduced = true;
    const view = await render(<Section status="loading" />);
    await wait(delay);
    expect(
      screen.getByTestId('load-skeleton', { includeHiddenElements: true }).props
        .exiting
    ).toBeUndefined();
    await view.rerender(<Section status="ready" />);
    await wait(hold);
    expect(screen.getByText('머그컵 2개')).toBeTruthy();
    expect(screen.getByTestId('load-content').props.entering).toBeUndefined();
  });

  it('keeps delay and hold when motion is reduced', async () => {
    mockReduced = true;
    const view = await render(<Section status="loading" />);
    await wait(delay - 1);
    expect(
      screen.queryByTestId('load-skeleton', { includeHiddenElements: true })
    ).toBeNull();
    await wait(1);
    await view.rerender(<Section status="ready" />);
    await wait(hold - 1);
    expect(screen.queryByText('머그컵 2개')).toBeNull();
    await wait(1);
    expect(screen.getByText('머그컵 2개')).toBeTruthy();
  });

  it('shows the error with retry', async () => {
    const onRetry = jest.fn();
    await render(
      <Group title="최근 주문" status="error" onRetry={onRetry}>
        <Text>머그컵 2개</Text>
      </Group>
    );
    expect(screen.getByText('최근 주문')).toBeTruthy();
    await fireEvent.press(screen.getByText('다시 시도'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('reveal window', () => {
  type Status = 'loading' | 'ready';
  function Screen({ a, b, c }: { a: Status; b: Status; c: Status }) {
    return (
      <DashboardTemplate>
        <Group title="매출" status={a}>
          <Text>매출 내용</Text>
        </Group>
        <Group title="주문" status={b}>
          <Text>주문 내용</Text>
        </Group>
        <Group title="문의" status={c}>
          <Text>문의 내용</Text>
        </Group>
      </DashboardTemplate>
    );
  }

  it('reveals sections that settle inside one window together', async () => {
    const view = await render(<Screen a="loading" b="loading" c="loading" />);
    await wait(delay + hold);
    await view.rerender(<Screen a="ready" b="loading" c="loading" />);
    await wait(0);
    expect(screen.getByText('매출 내용')).toBeTruthy();
    await wait(span / 3);
    await view.rerender(<Screen a="ready" b="ready" c="loading" />);
    await wait(span / 3);
    await view.rerender(<Screen a="ready" b="ready" c="ready" />);
    await wait(span - (span / 3) * 2 - 1);
    expect(screen.queryByText('주문 내용')).toBeNull();
    expect(screen.queryByText('문의 내용')).toBeNull();
    await wait(1);
    expect(screen.getByText('주문 내용')).toBeTruthy();
    expect(screen.getByText('문의 내용')).toBeTruthy();
  });
});

describe('hero status', () => {
  it('keeps the action real and gates the hero title', async () => {
    const view = await render(
      <DetailTemplate
        hero={{ title: '린넨 오버핏 셔츠', status: 'loading' }}
        primaryAction={{ label: '발송 처리', onPress: () => {} }}
      >
        <Text>주문 상품</Text>
      </DetailTemplate>
    );
    expect(screen.getByText('발송 처리')).toBeTruthy();
    expect(screen.queryByText('린넨 오버핏 셔츠')).toBeNull();
    await wait(delay);
    expect(
      screen.getAllByTestId('load-skeleton', { includeHiddenElements: true })
    ).toHaveLength(1);
    await view.rerender(
      <DetailTemplate
        hero={{ title: '린넨 오버핏 셔츠', status: 'ready' }}
        primaryAction={{ label: '발송 처리', onPress: () => {} }}
      >
        <Text>주문 상품</Text>
      </DetailTemplate>
    );
    await wait(hold + 1);
    expect(screen.getByText('린넨 오버핏 셔츠')).toBeTruthy();
  });
});

describe('ListTemplate loading', () => {
  const rows = [{ id: '1', title: '머그컵 2개' }];

  it('keeps the header and filters real and fills the view with skeleton rows', async () => {
    await render(
      <ListTemplate
        status="loading"
        data={rows}
        keyExtractor={(row) => row.id}
        renderItem={({ item }) => <ListRow title={item.title} />}
        header={<Text>주문</Text>}
        filters={<Text>발송 대기</Text>}
        renderSkeleton={(i) => <Text>{`뼈대 ${i}`}</Text>}
      />
    );
    expect(screen.getByText('주문')).toBeTruthy();
    expect(screen.getByText('발송 대기')).toBeTruthy();
    expect(busyAround(screen.getByText('발송 대기'))).toBeBusy();
    await wait(delay);
    expect(
      screen.getByTestId('load-skeleton', { includeHiddenElements: true })
    ).toBeTruthy();
    const first = screen.getByText('뼈대 0', {
      includeHiddenElements: true,
    }).parent!;
    await fireEvent(first, 'layout', {
      nativeEvent: { layout: { height: 50, width: 360 } },
    });
    await fireEvent(busyAround(screen.getByText('발송 대기'))!, 'layout', {
      nativeEvent: { layout: { height: 420, width: 360 } },
    });
    expect(
      screen.getByText('뼈대 8', { includeHiddenElements: true })
    ).toBeTruthy();
    expect(
      screen.queryByText('뼈대 9', { includeHiddenElements: true })
    ).toBeNull();
  });

  it('lays grid skeleton cells side by side like the data rows', async () => {
    await render(
      <ListTemplate
        status="loading"
        columns={2}
        data={rows}
        keyExtractor={(row) => row.id}
        renderItem={({ item }) => <ListRow title={item.title} />}
        renderSkeleton={(i) => <Text>{`칸 ${i}`}</Text>}
      />
    );
    await wait(delay);
    const row = screen.getByTestId('list-skeleton-row', {
      includeHiddenElements: true,
    });
    expect(StyleSheet.flatten(row.props.style).flexDirection).toBe('row');
    expect(
      screen.getByText('칸 1', { includeHiddenElements: true })
    ).toBeTruthy();
  });
});

describe('Skeleton text', () => {
  const variants = Object.keys(t.typography) as TypographyKey[];

  function lineHeightOf(json: ReturnType<typeof screen.toJSON>): number[] {
    const found: number[] = [];
    const walk = (node: unknown) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) return node.forEach(walk);
      const element = node as {
        props?: { style?: ViewStyle };
        children?: unknown;
      };
      const style = StyleSheet.flatten(element.props?.style) as
        ViewStyle | undefined;
      if (
        style?.justifyContent === 'center' &&
        typeof style.height === 'number'
      )
        found.push(style.height);
      walk(element.children);
    };
    walk(json);
    return found;
  }

  it.each(variants)('matches the %s line height', async (variant) => {
    await render(
      <View>
        <Text variant={variant}>가</Text>
        <Skeleton text={variant} lines={2} />
      </View>
    );
    const text = StyleSheet.flatten(screen.getByText('가').props.style);
    const scale = Math.min(
      Dimensions.get('window').fontScale,
      screen.getByText('가').props.maxFontSizeMultiplier
    );
    const line = text.lineHeight * scale;
    expect(lineHeightOf(screen.toJSON())).toEqual([line, line]);
  });
});

describe('Skeleton ratio', () => {
  it('drops the default height when a ratio is given', async () => {
    await render(<Skeleton aspectRatio={2} style={{ opacity: 1 }} />);
    const ratio = StyleSheet.flatten(screen.toJSON()!.props.style);
    expect(ratio.aspectRatio).toBe(2);
    expect(ratio.height).toBeUndefined();
    await render(<Skeleton />);
    expect(StyleSheet.flatten(screen.toJSON()!.props.style).height).toBe(16);
  });
});

describe('Settle fill', () => {
  it('fills the parent so a wrapped template keeps its height', async () => {
    await render(
      <Settle loading={false} skeleton={null} fill>
        <RNText>내용</RNText>
      </Settle>
    );
    const slot = screen.getByTestId('load-content');
    expect(StyleSheet.flatten(slot.props.style)).toMatchObject({ flex: 1 });
  });

  it('stays content-sized by default', async () => {
    await render(
      <Settle loading={false} skeleton={null}>
        <RNText>내용</RNText>
      </Settle>
    );
    const slot = screen.getByTestId('load-content');
    expect(StyleSheet.flatten(slot.props.style) ?? {}).not.toHaveProperty(
      'flex'
    );
  });
});

describe('template frame while the body loads', () => {
  function Notice({ status }: { status: 'loading' | 'ready' | 'error' }) {
    return (
      <NoticeTemplate
        title="탈퇴 유의사항"
        status={status}
        onClose={() => {}}
        onRetry={() => {}}
        primaryAction={{ label: '확인', onPress: () => {} }}
      >
        <Text>로그아웃돼요</Text>
      </NoticeTemplate>
    );
  }

  it('shows the notice frame at once and waits only with the body', async () => {
    const view = await render(<Notice status="loading" />);
    expect(screen.getByLabelText('닫기')).toBeTruthy();
    expect(screen.getByText('탈퇴 유의사항')).toBeTruthy();
    expect(screen.getByText('확인')).toBeTruthy();
    expect(screen.queryByText('로그아웃돼요')).toBeNull();
    expect(busyAround(screen.getByText('확인'))).toBeBusy();
    await wait(delay);
    expect(
      screen.getByTestId('load-skeleton', { includeHiddenElements: true })
    ).toBeTruthy();
    await view.rerender(<Notice status="ready" />);
    await wait(hold + 1);
    expect(screen.getByText('로그아웃돼요')).toBeTruthy();
  });

  it('gates a notice title that comes with the data', async () => {
    const frame = (ready: boolean) => (
      <NoticeTemplate
        title={ready ? '운영 중인 스토어가 있어요' : ''}
        titleLoading={!ready}
        status={ready ? 'ready' : 'loading'}
        onClose={() => {}}
      >
        <Text>스토어 목록</Text>
      </NoticeTemplate>
    );
    const view = await render(frame(false));
    expect(screen.getByLabelText('닫기')).toBeTruthy();
    await wait(delay);
    expect(
      screen.getAllByTestId('load-skeleton', { includeHiddenElements: true })
    ).toHaveLength(2);
    await view.rerender(frame(true));
    await wait(hold - 1);
    expect(screen.queryByText('운영 중인 스토어가 있어요')).toBeNull();
    await wait(2);
    expect(screen.getByText('운영 중인 스토어가 있어요')).toBeTruthy();
    expect(screen.getByText('스토어 목록')).toBeTruthy();
  });

  it('shows the notice error with retry under the real close button', async () => {
    const onRetry = jest.fn();
    await render(
      <NoticeTemplate
        title=""
        titleLoading
        status="error"
        onClose={() => {}}
        onRetry={onRetry}
        errorText="탈퇴 정보를 불러오지 못했어요"
      />
    );
    expect(screen.getByLabelText('닫기')).toBeTruthy();
    expect(screen.getByText('탈퇴 정보를 불러오지 못했어요')).toBeTruthy();
    expect(
      screen.queryByTestId('load-wait', { includeHiddenElements: true })
    ).toBeNull();
    await fireEvent.press(screen.getByText('다시 시도'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('keeps the dashboard banner real and waits only with the body', async () => {
    const board = (status: 'loading' | 'ready') => (
      <DashboardTemplate
        status={status}
        banner={<Text>하루 리빙</Text>}
        skeleton={<Text>뼈대</Text>}
      >
        <Text>오늘 할 일</Text>
      </DashboardTemplate>
    );
    const view = await render(board('loading'));
    expect(screen.getByText('하루 리빙')).toBeTruthy();
    expect(screen.queryByText('오늘 할 일')).toBeNull();
    await wait(delay);
    expect(
      screen.getByText('뼈대', { includeHiddenElements: true })
    ).toBeTruthy();
    await view.rerender(board('ready'));
    await wait(hold + 1);
    expect(screen.getByText('오늘 할 일')).toBeTruthy();
  });

  it('shows the dashboard error with retry', async () => {
    const onRetry = jest.fn();
    await render(
      <DashboardTemplate status="error" onRetry={onRetry}>
        <Text>오늘 할 일</Text>
      </DashboardTemplate>
    );
    await fireEvent.press(screen.getByText('다시 시도'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('keeps the calendar panel real and waits only with the calendar', async () => {
    const board = (status: 'loading' | 'ready') => (
      <CalendarTemplate
        status={status}
        skeleton={<Text>빈 달력</Text>}
        calendar={<Text>11월</Text>}
        panel={{
          field: <Text>1박 요금</Text>,
          action: { label: '저장', onPress: () => {} },
        }}
      />
    );
    const view = await render(board('loading'));
    expect(screen.getByText('1박 요금')).toBeTruthy();
    expect(screen.getByText('저장')).toBeTruthy();
    expect(screen.queryByText('11월')).toBeNull();
    await wait(delay);
    expect(
      screen.getByText('빈 달력', { includeHiddenElements: true })
    ).toBeTruthy();
    await view.rerender(board('ready'));
    await wait(hold);
    expect(screen.getByText('11월')).toBeTruthy();
  });
});
