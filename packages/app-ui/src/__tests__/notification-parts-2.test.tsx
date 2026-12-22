import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import {
  BellGlyph,
  CountTabs,
  HeaderIcon,
  ListRow,
  StoreHeader,
  StoreSheet,
} from '../index';
import * as studio from '../blocks/detail-studio';
import * as glyphs from '../internal/glyphs';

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
        footer={<Text>3시간 남음</Text>}
      />
    );
    expect(screen.getByTestId('list-row-footer')).toBeTruthy();
    expect(screen.getByText('3시간 남음')).toBeTruthy();
  });

  it('keeps the plain row without a footer', async () => {
    await render(<ListRow title="주문" />);
    expect(screen.queryByTestId('list-row-footer')).toBeNull();
  });
});

describe('CountTabs dot', () => {
  it('shows an unread dot where set', async () => {
    await render(
      <CountTabs
        items={[
          { value: 'all', label: '전체' },
          { value: 'order', label: '주문', dot: true },
          { value: 'desk', label: '응대', dot: true },
        ]}
        value="all"
        onValueChange={() => {}}
      />
    );
    expect(screen.getAllByTestId('count-tabs-dot')).toHaveLength(2);
    expect(screen.getByLabelText('주문, 새 알림')).toBeTruthy();
  });
});

describe('LockGlyph', () => {
  it('lives in the shared glyphs and stays exported from detail-studio', () => {
    expect(studio.LockGlyph).toBe(glyphs.LockGlyph);
  });
});
