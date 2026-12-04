import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { semantic } from '../theme/base';
import {
  AlertRow,
  CountBadge,
  DueBar,
  DueText,
  FloatingTabBar,
  ListRow,
  MessageStatusLine,
  StatusSteps,
  ThemeProvider,
  TodoBlock,
  ValueTiles,
  dueInfo,
  dueProgress,
} from '../index';

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) ?? {};

const NOW = new Date(2026, 11, 4, 12, 0).getTime();
const at = (minutes: number) => new Date(NOW + minutes * 60_000);

describe('dueInfo', () => {
  it('formats remaining, overdue and far deadlines', () => {
    expect(dueInfo(at(192), NOW)).toMatchObject({
      text: '3시간 12분 남음',
      urgent: false,
      overdue: false,
    });
    expect(dueInfo(at(50), NOW)).toMatchObject({
      text: '50분 남음',
      urgent: true,
    });
    expect(dueInfo(at(119), NOW).urgent).toBe(true);
    expect(dueInfo(at(120), NOW)).toMatchObject({
      text: '2시간 남음',
      urgent: false,
    });
    expect(dueInfo(at(-40), NOW)).toMatchObject({
      text: '기한 지남 40분',
      urgent: true,
      overdue: true,
    });
    expect(dueInfo(at(-(26 * 60)), NOW).text).toBe('기한 지남 1일');
    expect(dueInfo(at(47 * 60 + 59), NOW).text).toBe('47시간 59분 남음');
    expect(dueInfo(new Date(2026, 11, 8, 18, 0), NOW).text).toBe(
      '12월 8일까지'
    );
    expect(dueInfo(new Date(NOW + 20_000), NOW).text).toBe('1분 남음');
  });

  it('measures elapsed share of the window', () => {
    expect(dueProgress(at(60), at(-60), NOW)).toBe(0.5);
    expect(dueProgress(at(-1), at(-60), NOW)).toBe(1);
    expect(dueProgress(at(60), at(60), NOW)).toBe(0);
  });
});

describe('DueText', () => {
  it('turns orange under two hours and stays ink otherwise', async () => {
    await render(
      <ThemeProvider>
        <DueText due={at(50)} now={NOW} />
        <DueText due={at(192)} now={NOW} />
      </ThemeProvider>
    );
    expect(flat(screen.getByText('50분 남음')).color).toBe(
      semantic.light.primary
    );
    expect(flat(screen.getByText('3시간 12분 남음')).color).toBe(
      semantic.light.foreground
    );
  });

  it('ticks every minute without a fixed now', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
    await render(<DueText due={at(5)} />);
    expect(screen.getByText('5분 남음')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(60_000);
    });
    expect(screen.getByText('4분 남음')).toBeTruthy();
    jest.useRealTimers();
  });

  it('splits digits into the large figure size', async () => {
    await render(<DueText size="lg" due={at(108)} now={NOW} />);
    expect(screen.getByText('48')).toBeTruthy();
  });
});

describe('DueBar', () => {
  it('fills by elapsed share and colors urgent bars', async () => {
    await render(
      <ThemeProvider>
        <DueBar due={at(60)} from={at(-60)} now={NOW} />
      </ThemeProvider>
    );
    const fill = flat(screen.getByTestId('due-bar-fill'));
    expect(fill.width).toBe('50%');
    expect(fill.backgroundColor).toBe(semantic.light.primaryEdge);
  });
});

describe('CountBadge', () => {
  it('hides zero and caps at 99+', async () => {
    await render(<CountBadge count={0} testID="zero" />);
    expect(screen.queryByTestId('zero')).toBeNull();
    await render(<CountBadge count={120} />);
    expect(screen.getByText('99+')).toBeTruthy();
  });
});

describe('FloatingTabBar numeric badge', () => {
  it('shows counts, hides zero and keeps the dot for text badges', async () => {
    await render(
      <FloatingTabBar
        items={[
          { key: 'home', label: '홈', icon: 'home' },
          { key: 'orders', label: '주문', icon: 'orders', badge: 3 },
          { key: 'products', label: '상품', icon: 'products', badge: 0 },
          { key: 'desk', label: '응대', icon: 'desk', badge: 150 },
          {
            key: 'neighbor',
            label: '동네',
            icon: 'neighbor',
            badge: '새 소식',
          },
        ]}
        value="home"
        onValueChange={() => {}}
      />
    );
    expect(screen.getAllByTestId('tab-count')).toHaveLength(2);
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.getByText('99+')).toBeTruthy();
    expect(screen.getAllByTestId('tab-badge')).toHaveLength(1);
    expect(screen.getByRole('tab', { name: '주문, 새 알림 3건' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: '상품' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: '동네, 새 소식' })).toBeTruthy();
  });
});

describe('AlertRow', () => {
  it('shows due text, draft and gray row actions on todo rows', async () => {
    const onPress = jest.fn();
    const onSend = jest.fn();
    await render(
      <ThemeProvider>
        <AlertRow
          title="문의 · 이*희"
          meta="슈톨렌 택배로 받을 수 있나요?"
          due={at(50)}
          now={NOW}
          draft="네, 택배로 보내 드려요."
          actions={[
            { label: '수정', onPress: () => {} },
            { label: '보내기', onPress: onSend },
            { label: '삭제', onPress: () => {} },
          ]}
          onPress={onPress}
        />
      </ThemeProvider>
    );
    expect(screen.getByText('50분 남음')).toBeTruthy();
    expect(screen.getByTestId('alert-row-draft')).toBeTruthy();
    expect(screen.queryByText('삭제')).toBeNull();
    expect(flat(screen.getByRole('button', { name: '보내기' }))).toMatchObject({
      height: 32,
      backgroundColor: semantic.light.tile,
    });
    await fireEvent.press(screen.getByRole('button', { name: '보내기' }));
    expect(onSend).toHaveBeenCalledTimes(1);
    await fireEvent.press(
      screen.getByRole('button', {
        name: '문의 · 이*희, 슈톨렌 택배로 받을 수 있나요?',
      })
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('mutes done rows and drops actions, draft and unread dot', async () => {
    await render(
      <AlertRow
        title="발송 · 김*진"
        meta="무화과 깜파뉴 외 1"
        due={at(-40)}
        now={NOW}
        unread
        done="처리됨 · 12:04"
        draft="초안"
        actions={[{ label: '발송', onPress: () => {} }]}
      />
    );
    expect(screen.getByText('처리됨 · 12:04')).toBeTruthy();
    expect(screen.queryByText('기한 지남 40분')).toBeNull();
    expect(screen.queryByText('발송')).toBeNull();
    expect(screen.queryByTestId('alert-row-draft')).toBeNull();
    expect(screen.queryByTestId('alert-row-unread')).toBeNull();
  });

  it('renders grouped count with tail and the unread dot', async () => {
    await render(
      <ThemeProvider>
        <AlertRow
          title="댓글"
          count={4}
          titleTail="12월 골목 대청소 날짜"
          time="1시간 전"
          unread
          logo={null}
        />
      </ThemeProvider>
    );
    expect(flat(screen.getByText(' 4')).color).toBe(semantic.light.primary);
    expect(screen.getByTestId('alert-row-unread')).toBeTruthy();
    expect(
      screen.getByLabelText(
        '댓글 4, 12월 골목 대청소 날짜, 1시간 전, 읽지 않음'
      )
    ).toBeTruthy();
  });

  it('has a loading variant', async () => {
    await render(<AlertRow loading actions={2} />);
    expect(screen.toJSON()).toBeTruthy();
  });
});

describe('TodoBlock', () => {
  it('lists non-empty buckets with due text, counts and presses', async () => {
    const onPress = jest.fn();
    await render(
      <ThemeProvider>
        <TodoBlock
          now={NOW}
          buckets={[
            {
              key: 'overdue',
              label: '기한 지남',
              overdue: true,
              items: [
                {
                  key: 'ship',
                  label: '발송',
                  count: 1,
                  due: at(-40),
                  onPress,
                },
              ],
            },
            {
              key: 'today',
              label: '오늘',
              items: [
                { key: 'quote', label: '견적 요청', count: 2, time: '11:20' },
              ],
            },
            { key: 'later', label: '이후', items: [] },
          ]}
        />
      </ThemeProvider>
    );
    expect(screen.getByText('기한 지남')).toBeTruthy();
    expect(screen.queryByTestId('todo-bucket-later')).toBeNull();
    expect(flat(screen.getByText('기한 지남')).color).toBe(
      semantic.light.primary
    );
    await fireEvent.press(
      screen.getByRole('button', { name: '발송, 기한 지남 40분, 1건' })
    );
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('견적 요청, 11:20, 2건')).toBeTruthy();
  });

  it('has a loading variant', async () => {
    await render(<TodoBlock loading rows={2} />);
    expect(screen.toJSON()).toBeTruthy();
  });
});

describe('MessageStatusLine', () => {
  it('marks sent with a check and missed in ink', async () => {
    await render(
      <ThemeProvider>
        <MessageStatusLine
          label="손님 알림톡"
          status="sent"
          detail="발송 완료 12:04"
        />
        <MessageStatusLine
          label="손님 알림톡"
          status="skipped"
          detail="번호 없음 · 보내지 않음"
        />
      </ThemeProvider>
    );
    expect(screen.getByLabelText('손님 알림톡, 발송 완료 12:04')).toBeTruthy();
    expect(flat(screen.getByText('번호 없음 · 보내지 않음')).color).toBe(
      semantic.light.title
    );
    expect(flat(screen.getByText('발송 완료 12:04')).color).toBe(
      semantic.light.mutedForeground
    );
  });

  it('renders inside vertical StatusSteps', async () => {
    await render(
      <StatusSteps
        orientation="vertical"
        steps={['주문 접수', '발송']}
        current={1}
        messages={[
          null,
          { label: '손님 알림톡', status: 'sent', detail: '발송 완료 12:04' },
        ]}
      />
    );
    expect(screen.getByTestId('message-status-sent')).toBeTruthy();
    expect(screen.queryByTestId('message-status-skipped')).toBeNull();
  });
});

describe('ListRow locked', () => {
  it('shows the always label with a lock instead of a switch', async () => {
    await render(<ListRow title="클레임" locked />);
    expect(screen.getByText('항상')).toBeTruthy();
    expect(screen.getByTestId('list-row-locked')).toBeTruthy();
    expect(screen.getByLabelText('클레임, 항상')).toBeTruthy();
  });
});

describe('ValueTiles large', () => {
  it('draws unit and orange alert values', async () => {
    await render(
      <ThemeProvider>
        <ValueTiles
          size="lg"
          items={[
            {
              key: 'ship',
              label: '발송 마감',
              value: '2',
              unit: '건',
              alert: true,
            },
            { key: 'orders', label: '오늘 주문', value: '23', unit: '건' },
          ]}
        />
      </ThemeProvider>
    );
    expect(flat(screen.getByText('2')).color).toBe(semantic.light.primary);
    expect(flat(screen.getByText('23')).color).toBe(semantic.light.title);
    expect(screen.getAllByText('건')).toHaveLength(2);
  });
});
