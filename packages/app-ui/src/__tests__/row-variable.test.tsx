import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { AlertRow } from '../blocks/alert-row/alert-row';
import { ConsentList } from '../blocks/consent-list/consent-list';
import { ClaimCard } from '../blocks/desk/claim-card';
import { EstimatePaper } from '../blocks/estimate-paper/estimate-paper';
import { TodoBlock } from '../blocks/todo-block/todo-block';
import { Checkbox } from '../components/checkbox/checkbox';
import { ItemLine } from '../components/item-line/item-line';
import { LedgerRow } from '../components/ledger-row/ledger-row';
import { ListRow } from '../components/list-row/list-row';
import { MemberRow } from '../components/member-row/member-row';
import { NoticeRow } from '../components/notice-row/notice-row';
import { StoreCard } from '../components/store-card/store-card';
import { ValueRows } from '../components/value-rows/value-rows';
import { defaultThemes } from '../theme/create-theme';
import { isNumericValue } from '../internal/value-fit';
import { CardGlyph } from '../internal/glyphs';

const t = defaultThemes.light;
const LONG = '제주 감귤 3kg 선물 세트 당일 수확 노지 감귤 가정용 대과 '.repeat(
  4
);
const LABEL = '배송지 변경으로 추가된 도서 산간 지역 운임 '.repeat(4);
const MONEY = '-1,234,567,890원';
const noop = () => {};

const flat = (node: { props: { style?: unknown } }) =>
  (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<
    string,
    unknown
  >;

const textOf = (text: string) =>
  screen.getByText(text.trim(), { exact: false });

function expectNumeric(text: string) {
  const node = textOf(text);
  expect(flat(node).flexShrink).toBe(0);
  expect(node.props.numberOfLines).toBeUndefined();
}

function expectWraps(text: string) {
  const node = textOf(text);
  expect(flat(node)).toMatchObject({ flexShrink: 1, textAlign: 'right' });
  expect(node.props.numberOfLines).toBeUndefined();
}

function expectLabelYields(text: string) {
  const node = textOf(text);
  expect(flat(node).flexShrink).toBe(1);
  expect(node.props.numberOfLines).toBeUndefined();
}

describe('numeric value', () => {
  it.each([
    '36,000원',
    '+1,200',
    '3건',
    '12월 24일',
    '12월 24일 (목) 오후 3:00',
    '2026.12.24',
    '30%',
  ])('%s keeps its width', (value) => {
    expect(isNumericValue(value)).toBe(true);
  });

  it.each(['', '오후', '서울시 강남구 12', '3일 안에 발송', '판매대기'])(
    '%s wraps',
    (value) => {
      expect(isNumericValue(value)).toBe(false);
    }
  );
});

describe('leading mark beside text', () => {
  it.each([
    ['ListRow icon', <ListRow title={LONG} leading={CardGlyph} />],
    [
      'ListRow check',
      <ListRow title={LONG} selection="check" onPress={noop} />,
    ],
    ['ListRow loading icon', <ListRow loading title={LONG} leading />],
    ['NoticeRow', <NoticeRow reason="money" text={LONG} />],
    ['Checkbox', <Checkbox label={LONG} value onValueChange={noop} />],
    ['LedgerRow', <LedgerRow title={LONG} icon={CardGlyph} amount={MONEY} />],
    ['MemberRow', <MemberRow name={LONG} />],
    ['StoreCard', <StoreCard name={LONG} />],
    ['ItemLine', <ItemLine title={LONG} caption="2개" />],
    ['AlertRow', <AlertRow title={LONG} icon={CardGlyph} />],
  ])('%s holds the mark at the first line', async (_, element) => {
    await render(element);
    expect(flat(screen.getByTestId('lead-slot'))).toMatchObject({
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: expect.any(Number),
    });
  });

  it('is as tall as the first line, up to the font scale cap', async () => {
    await render(<NoticeRow reason="money" text={LONG} />);
    const { minHeight } = flat(screen.getByTestId('lead-slot'));
    expect([1, t.maxFontScale]).toContain(
      Number(minHeight) / t.typography.body.lineHeight
    );
  });

  it('ConsentList holds every mark at the first line', async () => {
    await render(
      <ConsentList
        items={[{ key: 'a', label: LONG, required: true, checked: false }]}
        onChange={noop}
        onChangeAll={noop}
      />
    );
    const slots = screen.getAllByTestId('lead-slot');
    expect(slots).toHaveLength(2);
    for (const slot of slots) expect(flat(slot).alignSelf).toBe('flex-start');
  });

  it('adds no slot when the row has no mark', async () => {
    await render(
      <>
        <ListRow title="버전" />
        <LedgerRow title="수수료" amount="-500원" />
        <Checkbox value onValueChange={noop} />
      </>
    );
    expect(screen.queryByTestId('lead-slot')).toBeNull();
  });
});

describe('long label and value in one row', () => {
  it('ListRow', async () => {
    const { rerender } = await render(<ListRow title={LABEL} value={MONEY} />);
    expect(flat(textOf('-1,234')).flexShrink).toBe(0);
    expect(textOf('-1,234').props.numberOfLines).toBeUndefined();
    expect(flat(screen.getByTestId('list-row-trailing')).flexShrink).toBe(0);
    await rerender(<ListRow title="주소" value={LONG} />);
    expectWraps(LONG);
    expect(flat(screen.getByTestId('list-row-trailing'))).toMatchObject({
      flexShrink: 1,
      maxWidth: '62%',
    });
  });

  it('ValueRows', async () => {
    await render(
      <ValueRows
        rows={[
          { label: LABEL, value: '12월 24일' },
          { label: '주소', value: LONG },
        ]}
      />
    );
    expectLabelYields(LABEL);
    expectNumeric('12월 24일');
    expectWraps(LONG);
  });

  it('EstimatePaper', async () => {
    await render(
      <EstimatePaper
        store="가게"
        rows={[
          { label: LABEL, value: MONEY },
          { label: '주소', value: LONG },
        ]}
        total={{ label: '합계', value: '9,000원' }}
      />
    );
    expectLabelYields(LABEL);
    expectNumeric(MONEY);
    expectNumeric('9,000원');
    expectWraps(LONG);
  });

  it('EstimatePaper keeps the number whole beside a long store name', async () => {
    await render(
      <EstimatePaper
        store={LONG}
        logo="https://example.com/a.png"
        number="2026-1224"
        rows={[]}
        total={{ label: '합계', value: '9,000원' }}
      />
    );
    expectNumeric('2026-1224');
    expect(flat(textOf(LONG)).flexShrink).toBe(1);
    expect(textOf(LONG).props.numberOfLines).toBe(2);
    expect(flat(screen.getByTestId('lead-slot')).alignSelf).toBe('flex-start');
  });

  it('ClaimCard', async () => {
    await render(
      <ClaimCard
        title="취소 요청"
        rows={[
          { label: LABEL, value: MONEY },
          { label: '사유', value: LONG },
        ]}
      />
    );
    expectLabelYields(LABEL);
    expectNumeric(MONEY);
    expectWraps(LONG);
  });

  it('LedgerRow keeps the amount whole', async () => {
    await render(<LedgerRow title={LONG} amount={MONEY} />);
    expectNumeric(MONEY);
  });

  it('MemberRow leaves room for the name beside a long role', async () => {
    const { rerender } = await render(<MemberRow name="이하은" role={LONG} />);
    expect(flat(textOf(LONG)).maxWidth).toBe('62%');
    await rerender(<MemberRow name="이하은" role={LONG} onRolePress={noop} />);
    expect(flat(textOf(LONG)).flexShrink).toBe(1);
    expect(flat(screen.getByRole('button')).maxWidth).toBe('62%');
  });
});

describe('row title', () => {
  it('ListRow cuts at 1 line by default', async () => {
    await render(<ListRow title={LONG} />);
    expect(textOf(LONG).props.numberOfLines).toBe(1);
  });

  it.each([
    ['ListRow loading', <ListRow loading title={LONG} />],
    ['LedgerRow', <LedgerRow title={LONG} amount={MONEY} />],
    ['MemberRow', <MemberRow name={LONG} />],
    ['StoreCard', <StoreCard name={LONG} />],
    ['AlertRow', <AlertRow title={LONG} />],
    ['TodoBlock', <TodoBlock items={[{ key: 'a', label: LONG, count: 1 }]} />],
  ])('%s cuts at 2 lines', async (_, element) => {
    await render(element);
    expect(textOf(LONG).props.numberOfLines).toBe(2);
  });
});
