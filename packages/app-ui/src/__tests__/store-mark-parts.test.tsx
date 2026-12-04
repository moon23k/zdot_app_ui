import { fireEvent, render, screen } from '@testing-library/react-native';
import {
  AlimtalkPreview,
  CouponTicket,
  LogoPin,
  LogoTile,
  StoreAvatar,
  StoreHeader,
  ThemeProvider,
  alimtalkText,
  storeMarkOf,
} from '../index';

const hidden = { includeHiddenElements: true };

describe('StoreAvatar', () => {
  it('picks logo, then cover, then nothing', () => {
    expect(storeMarkOf('l', 'c')).toEqual({ uri: 'l', source: 'logo' });
    expect(storeMarkOf(null, 'c')).toEqual({ uri: 'c', source: 'cover' });
    expect(storeMarkOf('l', 'c', ['l'])).toEqual({ uri: 'c', source: 'cover' });
    expect(storeMarkOf(null, null)).toBeNull();
  });

  it('falls back to the cover when the logo fails and leaves an empty frame', async () => {
    await render(
      <ThemeProvider>
        <StoreAvatar logo="https://x/l.png" cover="https://x/c.jpg" />
      </ThemeProvider>
    );
    await fireEvent(screen.getByTestId('store-avatar-logo', hidden), 'error');
    expect(screen.getByTestId('store-avatar-cover', hidden)).toBeTruthy();
    await fireEvent(screen.getByTestId('store-avatar-cover', hidden), 'error');
    expect(screen.queryByTestId('store-avatar-cover', hidden)).toBeNull();
    expect(screen.getByTestId('store-avatar', hidden)).toBeTruthy();
  });

  it('shows the cover in map pins and the tile when a store has no logo', async () => {
    await render(
      <ThemeProvider>
        <LogoPin cover="https://x/c.jpg" label="서교 칼국수" />
        <LogoTile cover="https://x/t.jpg" />
      </ThemeProvider>
    );
    expect(screen.getByTestId('store-avatar-cover', hidden)).toBeTruthy();
    expect(screen.getByLabelText('서교 칼국수')).toBeTruthy();
  });

  it('puts the logo before the store name in the header only when there is one', async () => {
    await render(
      <ThemeProvider>
        <StoreHeader name="서교 한상" logo="https://x/l.png" />
      </ThemeProvider>
    );
    expect(screen.getByTestId('store-avatar-logo', hidden)).toBeTruthy();
    await render(
      <ThemeProvider>
        <StoreHeader name="서교 한상" />
      </ThemeProvider>
    );
    expect(screen.queryByTestId('store-avatar', hidden)).toBeNull();
  });
});

describe('CouponTicket photo stub', () => {
  it('splits two product photos and moves the amount into the body', async () => {
    await render(
      <ThemeProvider>
        <CouponTicket
          value="10"
          unit="%"
          kind="주문 할인"
          amount="10% 할인"
          images={['https://x/a.jpg', 'https://x/b.jpg', 'https://x/c.jpg']}
          title="우드 트레이 · 린넨 테이블 매트"
        />
      </ThemeProvider>
    );
    expect(screen.getAllByTestId('coupon-ticket-photo', hidden)).toHaveLength(
      2
    );
    expect(screen.getByText('10% 할인')).toBeTruthy();
  });

  it('keeps the amount cell when there is no photo', async () => {
    await render(
      <ThemeProvider>
        <CouponTicket value="무료" kind="배송비" title="무료배송 쿠폰" />
      </ThemeProvider>
    );
    expect(screen.queryByTestId('coupon-ticket-photos', hidden)).toBeNull();
    expect(screen.getByText('배송비')).toBeTruthy();
  });
});

describe('AlimtalkPreview', () => {
  it('renders the message with blanks for missing values', async () => {
    const lines = [
      ['[흙손 도예공방] ', { value: '물레 원데이 클래스' }, ' 일정이에요.'],
      ['일시: ', { value: null }],
    ] as const;
    expect(alimtalkText(lines)).toBe(
      '[흙손 도예공방] 물레 원데이 클래스 일정이에요.\n일시: '
    );
    await render(
      <ThemeProvider>
        <AlimtalkPreview
          channel="흙손 도예공방"
          image="https://x/i.jpg"
          lines={lines}
        />
      </ThemeProvider>
    );
    expect(screen.getByText('알림톡 도착', hidden)).toBeTruthy();
    expect(screen.getAllByTestId('alimtalk-blank', hidden)).toHaveLength(1);
    expect(screen.getByTestId('alimtalk-image', hidden)).toBeTruthy();
  });
});
