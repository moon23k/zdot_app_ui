import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import {
  DeskMessage,
  EstimatePaper,
  LedgerRow,
  RequestCard,
  ThemeProvider,
} from '../index';

const wrap = (node: ReactElement) =>
  render(<ThemeProvider>{node}</ThemeProvider>);

describe('RequestCard photos', () => {
  it('shows the first photo with +N only when the request has photos', async () => {
    await wrap(
      <RequestCard
        name="박비회원"
        summary="1~5개 · 연출 컷"
        photos={['https://x/1.jpg', 'https://x/2.jpg', 'https://x/3.jpg']}
      />
    );
    expect(screen.getByTestId('request-card-photo')).toBeTruthy();
    expect(screen.getByText('+2')).toBeTruthy();
    await wrap(<RequestCard name="최비회원" summary="50개 이상" />);
    expect(screen.queryByTestId('request-card-photo')).toBeNull();
  });
});

describe('DeskMessage avatar', () => {
  it('puts the party logo and name before their bubble, keeps the space when hidden', async () => {
    await wrap(
      <>
        <DeskMessage
          body="안녕하세요"
          avatar={{ uri: 'https://x/logo.png', name: '서교 베이커리' }}
        />
        <DeskMessage body="이어서" avatar={{ hidden: true }} />
        <DeskMessage body="내 말" mine avatar={{ name: '나' }} />
      </>
    );
    expect(screen.getAllByTestId('logo-tile')).toHaveLength(1);
    expect(screen.getByText('서교 베이커리')).toBeTruthy();
    expect(screen.queryByText('나')).toBeNull();
  });
});

describe('LedgerRow image', () => {
  it('shows the result image in place of the icon when given', async () => {
    await wrap(
      <LedgerRow
        image="https://x/page.jpg"
        imageKind="page"
        title="상세페이지 만들기"
        amount="−1,000"
      />
    );
    expect(screen.getByTestId('ledger-row-image')).toBeTruthy();
    await wrap(<LedgerRow title="구독 포함" amount="+3,000" />);
    expect(screen.queryByTestId('ledger-row-image')).toBeNull();
  });
});

describe('EstimatePaper', () => {
  it('renders store · rows · total and opens on press', async () => {
    const onPress = jest.fn();
    await wrap(
      <EstimatePaper
        store="한컷 스튜디오"
        number="Q1 · 1차"
        rows={[{ label: '제품 촬영', value: '400,000원' }]}
        total={{ label: '총액', value: '400,000원' }}
        height={212}
        onPress={onPress}
      />
    );
    expect(screen.getByText('견적서')).toBeTruthy();
    expect(screen.getByText('제품 촬영')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('한컷 스튜디오 견적서'));
    expect(onPress).toHaveBeenCalled();
  });

  it('draws the logo cell only when there is a logo', async () => {
    const paper = (logo?: string) => (
      <EstimatePaper
        store="한컷 스튜디오"
        logo={logo}
        number="Q1 · 1차"
        rows={[]}
        total={{ label: '총액', value: '400,000원' }}
        height={212}
        onPress={() => {}}
      />
    );
    await wrap(paper('https://x/logo.png'));
    expect(screen.getByTestId('logo-tile')).toBeTruthy();
    await wrap(paper());
    expect(screen.queryByTestId('logo-tile')).toBeNull();
  });
});
