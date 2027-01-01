import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { semantic } from '../theme/base';
import {
  AlertRow,
  CountBadge,
  FloatingTabBar,
  ListRow,
  MessageStatusLine,
  StatusSteps,
  ThemeProvider,
  TodoBlock,
  ValueTiles,
  defaultThemes,
} from '../index';

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) ?? {};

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
  it('reads as one line of kind, sentence and time, then opens the source', async () => {
    const onPress = jest.fn();
    await render(
      <ThemeProvider>
        <AlertRow
          title="새 주문"
          meta="주문번호 20261217-0012, 52,000원"
          time="3분 전"
          unread
          onPress={onPress}
        />
      </ThemeProvider>
    );
    expect(screen.getByTestId('alert-row-unread')).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(
      screen.getByText('주문번호 20261217-0012, 52,000원').props.numberOfLines
    ).toBe(2);
    await fireEvent.press(
      screen.getByRole('button', {
        name: '새 주문, 주문번호 20261217-0012, 52,000원, 3분 전, 읽지 않음',
      })
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows the grouped count and no dot once read', async () => {
    await render(<AlertRow title="새 리뷰" count={3} time="1시간 전" />);
    expect(screen.getByLabelText('새 리뷰 3, 1시간 전')).toBeTruthy();
    expect(screen.queryByTestId('alert-row-unread')).toBeNull();
  });

  it('has a loading variant', async () => {
    await render(<AlertRow loading />);
    expect(screen.toJSON()).toBeTruthy();
  });
});

describe('TodoBlock', () => {
  it('lists state rows with counts, marks overdue counts and presses', async () => {
    const onPress = jest.fn();
    await render(
      <ThemeProvider>
        <TodoBlock
          items={[
            {
              key: 'ship',
              label: '발송 기한 초과',
              count: 3,
              overdue: true,
              onPress,
            },
            { key: 'inquiry', label: '오늘 문의 응답', count: 2, onPress },
            { key: 'quote', label: '내일 견적 요청', count: 1 },
            { key: 'none', label: '오늘 인계 확인', count: 0 },
          ]}
        />
      </ThemeProvider>
    );
    expect(flat(screen.getByText('3'))).toMatchObject({
      color: semantic.light.danger,
      fontWeight: '400',
    });
    expect(flat(screen.getByText('2'))).toMatchObject({
      color: semantic.light.title,
      fontWeight: '400',
    });
    expect(flat(screen.getByText('0')).color).toBe(
      semantic.light.disabledForeground
    );
    const units = screen.getAllByText('건').map(flat);
    expect(units[1]!.color).toBe(semantic.light.mutedForeground);
    expect(units[1]!.fontSize).toBe(
      defaultThemes.light.typography.body.fontSize
    );
    expect(units[1]!.fontSize).toBe(flat(screen.getByText('2')).fontSize);
    await fireEvent.press(
      screen.getByRole('button', { name: '발송 기한 초과, 3건' })
    );
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('내일 견적 요청, 1건')).toBeTruthy();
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
    expect(screen.getByLabelText('항상')).toBeTruthy();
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
