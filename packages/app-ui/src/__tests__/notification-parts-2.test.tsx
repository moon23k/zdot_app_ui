import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { semantic } from '../theme/base';
import {
  AlertRow,
  BellGlyph,
  CountTabs,
  DueBar,
  DueCountdown,
  HeaderIcon,
  ListRow,
  StoreHeader,
  StoreSheet,
  ThemeProvider,
  dueInfo,
  dueUntilText,
  reminderTimeText,
} from '../index';
import * as studio from '../blocks/detail-studio';
import * as glyphs from '../internal/glyphs';

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) ?? {};

const NOW = new Date('2026-12-04T13:24:00+09:00').getTime();
const at = (minutes: number) => new Date(NOW + minutes * 60_000);

describe('header numeric badge', () => {
  it('shows a count on HeaderIcon and keeps the boolean dot', async () => {
    await render(
      <>
        <HeaderIcon
          icon={BellGlyph}
          label="알림"
          badge={6}
          onPress={() => {}}
        />
        <HeaderIcon
          icon={BellGlyph}
          label="설정"
          badge={0}
          onPress={() => {}}
        />
      </>
    );
    expect(screen.getByText('6')).toBeTruthy();
    expect(screen.getByLabelText('알림, 새 알림 6건')).toBeTruthy();
    expect(screen.queryAllByTestId('header-count')).toHaveLength(1);
  });

  it('caps the store header bell at 99+', async () => {
    await render(
      <StoreHeader
        name="로마 베이커리"
        action={{
          icon: BellGlyph,
          label: '알림',
          badge: 128,
          onPress: () => {},
        }}
      />
    );
    expect(screen.getByText('99+')).toBeTruthy();
    expect(screen.getByLabelText('알림, 새 알림 128건')).toBeTruthy();
  });
});

describe('StoreSheet count', () => {
  it('draws a count badge per store and hides zero', async () => {
    await render(
      <StoreSheet
        open
        onOpenChange={() => {}}
        stores={[
          { value: 'a', name: '로마 베이커리', count: 6 },
          { value: 'b', name: '로마 베이커리 연남점', count: 2 },
          { value: 'c', name: '로마 베이커리 성수점', count: 0 },
        ]}
        value="a"
        onValueChange={() => {}}
      />
    );
    expect(screen.getAllByTestId('store-sheet-count')).toHaveLength(2);
    expect(
      screen.getByLabelText('로마 베이커리 연남점, 새 알림 2건')
    ).toBeTruthy();
  });
});

describe('StoreSheet marks', () => {
  it('uses the store logo, then the cover, then the initial', async () => {
    await render(
      <StoreSheet
        open
        onOpenChange={() => {}}
        stores={[
          {
            value: 'a',
            name: '로마 베이커리',
            logo: 'https://cdn.test/logo.png',
          },
          {
            value: 'b',
            name: '말끔 청소',
            cover: 'https://cdn.test/cover.jpg',
          },
          { value: 'c', name: '소담' },
        ]}
        value="a"
        onValueChange={() => {}}
      />
    );
    expect(screen.getAllByTestId('store-avatar-logo')).toHaveLength(1);
    expect(screen.getAllByTestId('store-avatar-cover')).toHaveLength(1);
    expect(screen.getByText('소')).toBeTruthy();
  });
});

describe('ListRow footer', () => {
  it('draws the footer under the row content', async () => {
    await render(
      <ListRow
        title="취소 요청 · 박*우"
        description="버터 소금빵 6입 · 12,000원"
        footer={<DueBar due={at(108)} from={at(-22 * 60)} now={NOW} />}
      />
    );
    expect(screen.getByTestId('list-row-footer')).toBeTruthy();
    expect(screen.getByTestId('due-bar-fill')).toBeTruthy();
  });

  it('keeps the plain row without a footer', async () => {
    await render(<ListRow title="주문" />);
    expect(screen.queryByTestId('list-row-footer')).toBeNull();
  });
});

describe('CountTabs dot', () => {
  it('shows an unread dot only where no count is shown', async () => {
    await render(
      <CountTabs
        items={[
          { value: 'all', label: '전체' },
          { value: 'order', label: '주문', dot: true },
          { value: 'desk', label: '응대', count: 2, dot: true },
        ]}
        value="all"
        onValueChange={() => {}}
      />
    );
    expect(screen.getAllByTestId('count-tabs-dot')).toHaveLength(1);
    expect(screen.getByLabelText('주문, 새 알림')).toBeTruthy();
  });

  it('hides the dot while loading', async () => {
    await render(
      <CountTabs
        loading
        items={[{ value: 'order', label: '주문', dot: true }]}
        value="order"
        onValueChange={() => {}}
      />
    );
    expect(screen.queryByTestId('count-tabs-dot')).toBeNull();
  });
});

describe('AlertRow steps', () => {
  it('draws done dots and an orange next ring with dates', async () => {
    await render(
      <ThemeProvider>
        <AlertRow
          title="결제 실패 · 3번째 시도"
          steps={[
            { label: '12.2', state: 'done' },
            { label: '12.3', state: 'done' },
            { label: '12.4', state: 'done' },
            { label: '12.5', state: 'next' },
          ]}
        />
      </ThemeProvider>
    );
    expect(screen.getAllByTestId('alert-row-step-done')).toHaveLength(3);
    const next = flat(screen.getByTestId('alert-row-step-next'));
    expect(next.borderColor).toBe(semantic.light.primaryEdge);
    expect(flat(screen.getByText('12.5')).color).toBe(semantic.light.primary);
  });

  it('drops steps on done rows', async () => {
    await render(
      <AlertRow
        title="결제 완료"
        done="처리됨 · 12:04"
        steps={[{ label: '12.5', state: 'next' }]}
      />
    );
    expect(screen.queryByTestId('alert-row-steps')).toBeNull();
  });
});

describe('DueCountdown', () => {
  it('shows the countdown, the KST deadline and reminder times', async () => {
    await render(
      <DueCountdown
        due={at(108)}
        from={at(-22 * 60 - 12)}
        now={NOW}
        reminders={[
          { label: '24시간 전 알림', at: at(-22 * 60 - 12), sent: true },
          { label: '2시간 전 알림', at: at(-12), sent: true },
        ]}
      />
    );
    expect(screen.getByText('48')).toBeTruthy();
    expect(screen.getByText('오늘 15:12까지')).toBeTruthy();
    expect(screen.getByText('12.3 15:12')).toBeTruthy();
    expect(screen.getByText('13:12')).toBeTruthy();
    expect(screen.getAllByTestId('due-reminder')).toHaveLength(2);
    expect(screen.getByTestId('due-bar-fill')).toBeTruthy();
  });

  it('has a loading variant', async () => {
    await render(<DueCountdown loading />);
    expect(screen.queryByTestId('due-reminder')).toBeNull();
  });
});

describe('KST dates', () => {
  const zone = process.env.TZ;
  afterEach(() => {
    process.env.TZ = zone;
  });

  it('formats far deadlines and day labels in Asia/Seoul on any device', () => {
    process.env.TZ = 'America/Los_Angeles';
    const now = Date.UTC(2026, 11, 4, 3, 0);
    expect(dueInfo(Date.UTC(2026, 11, 8, 16, 0), now).text).toBe(
      '12월 9일까지'
    );
    expect(dueUntilText(Date.UTC(2026, 11, 4, 16, 30), now)).toBe(
      '내일 01:30까지'
    );
    expect(reminderTimeText(Date.UTC(2026, 11, 3, 23, 0), now)).toBe('08:00');
    expect(reminderTimeText(Date.UTC(2026, 11, 3, 5, 0), now)).toBe(
      '12.3 14:00'
    );
  });
});

describe('LockGlyph', () => {
  it('lives in the shared glyphs and stays exported from detail-studio', () => {
    expect(studio.LockGlyph).toBe(glyphs.LockGlyph);
  });
});
