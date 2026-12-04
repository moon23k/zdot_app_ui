import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { semantic, frame } from '../theme/base';
import {
  HeaderMenu,
  MiniScreen,
  MiniSiteRows,
  NavHeader,
  PerkCoupon,
  PhotoPair,
  ScreenThumb,
  ThemeProvider,
} from '../index';

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) ?? {};

const left = {
  name: '서교 한상',
  photo: 'https://x/l.jpg',
  logo: 'https://x/l.png',
};
const right = {
  name: '서교 베이커리',
  photo: 'https://x/r.jpg',
  logo: 'https://x/r.png',
};

describe('PerkCoupon', () => {
  it('shows who · amount · where over the photo and greys the amount when muted', async () => {
    await render(
      <ThemeProvider>
        <PerkCoupon
          who="서교 한상 손님"
          amount="2,000원 할인"
          at="서교 베이커리에서"
          photo="https://x/p.jpg"
          logo="https://x/l.png"
        />
      </ThemeProvider>
    );
    expect(
      screen.getByLabelText('서교 한상 손님, 2,000원 할인, 서교 베이커리에서')
    ).toBeTruthy();
    expect(flat(screen.getByTestId('perk-coupon-amount')).color).toBe(
      semantic.light.primary
    );
    expect(
      screen.getByTestId('perk-coupon-photo', { includeHiddenElements: true })
    ).toBeTruthy();
    await render(
      <ThemeProvider>
        <PerkCoupon muted who="서교 베이커리 손님" amount="혜택 없음" />
      </ThemeProvider>
    );
    expect(
      flat(
        screen.getByTestId('perk-coupon-amount', {
          includeHiddenElements: true,
        })
      ).color
    ).toBe(semantic.light.mutedForeground);
    expect(
      screen.queryByTestId('perk-coupon-photo', { includeHiddenElements: true })
    ).toBeNull();
  });
});

describe('PhotoPair', () => {
  it('blurs both covers behind the cards and leaves room for a transparent header', async () => {
    await render(
      <ThemeProvider>
        <PhotoPair
          backdrop
          headerInset={24}
          left={left}
          right={right}
          title="서교 한상 × 서교 베이커리"
          caption={{ label: '링크 요청 · 12.04 14:32', dot: 'primary' }}
        />
      </ThemeProvider>
    );
    expect(screen.getByText('서교 한상 × 서교 베이커리')).toBeTruthy();
    expect(screen.getByText('링크 요청 · 12.04 14:32')).toBeTruthy();
    const backdrop = screen.getByTestId('photo-pair-backdrop', {
      includeHiddenElements: true,
    });
    await act(async () => {
      fireEvent(backdrop, 'layout', {
        nativeEvent: { layout: { width: 390, height: 330 } },
      });
    });
    const tree = JSON.stringify(screen.toJSON());
    expect(tree).toContain('RNSVGFeGaussianBlur');
    expect(tree).toContain('RNSVGMask');
    expect(tree.match(/RNSVGImage/g)).toHaveLength(2);
    expect(flat(backdrop.parent!).paddingTop).toBe(24 + frame.header);
    expect(
      screen.queryByTestId('photo-pair-ring', { includeHiddenElements: true })
    ).toBeNull();
    expect(
      screen.getAllByTestId('logo-tile', { includeHiddenElements: true })
    ).toHaveLength(2);
  });

  it('groups the two logos in the link ring when joined and skips the backdrop without photos', async () => {
    await render(
      <ThemeProvider>
        <PhotoPair
          backdrop
          joined
          left={{ name: '서교 한상' }}
          right={{ name: '서교 베이커리' }}
          title="서교 한상 × 서교 베이커리"
          overline={{ label: '링크됨', dot: 'primary' }}
        />
      </ThemeProvider>
    );
    expect(
      screen.queryByTestId('photo-pair-backdrop', {
        includeHiddenElements: true,
      })
    ).toBeNull();
    const ring = screen.getByTestId('photo-pair-ring', {
      includeHiddenElements: true,
    });
    expect(flat(ring).borderColor).toBe(semantic.light.primaryEdge);
    expect(
      screen.getAllByTestId('logo-tile', { includeHiddenElements: true })
    ).toHaveLength(2);
    expect(screen.getByText('링크됨')).toBeTruthy();
  });
});

describe('MiniScreen', () => {
  it('frames a mini site with the url bar and marks the new row', async () => {
    await render(
      <ThemeProvider>
        <MiniScreen label="내 손님 사이트" url="seogyo-bakery.zdot.kr">
          <MiniSiteRows
            title="우리 동네 가게"
            rows={[
              {
                key: 'a',
                name: '서교 한상',
                dong: '서교동',
                perk: '1,000원 할인',
                marked: true,
              },
              { key: 'b', name: '와우 커피', dong: null, perk: null },
            ]}
          />
        </MiniScreen>
        <ScreenThumb image="https://x/t.jpg" />
      </ThemeProvider>
    );
    expect(screen.getByText('seogyo-bakery.zdot.kr')).toBeTruthy();
    expect(screen.getByText('우리 동네 가게')).toBeTruthy();
    expect(screen.getByTestId('mini-site-mark-a')).toBeTruthy();
    expect(screen.queryByTestId('mini-site-mark-b')).toBeNull();
    expect(screen.getByText('1,000원 할인')).toBeTruthy();
    expect(
      screen.getByTestId('screen-thumb', { includeHiddenElements: true })
    ).toBeTruthy();
  });
});

describe('NavHeader overlay', () => {
  it('drops the background and tints icons for a photo backdrop', async () => {
    await render(
      <ThemeProvider>
        <NavHeader
          title=""
          leading="back"
          onLeadingPress={() => {}}
          overlay
          right={<HeaderMenu items={[]} />}
        />
      </ThemeProvider>
    );
    const tree = JSON.stringify(screen.toJSON());
    expect(tree).toContain('"backgroundColor":"transparent"');
    expect(tree).not.toContain(semantic.light.title);
    expect(tree).not.toContain(semantic.light.mutedForeground);
  });
});
