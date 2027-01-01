import { lead } from '../theme/rhythm';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { CountTabs } from '../components/count-tabs/count-tabs';
import { LedgerRow } from '../components/ledger-row/ledger-row';
import { ListRow } from '../components/list-row/list-row';
import { Switch } from '../components/switch/switch';
import { WeekStrip } from '../components/week-strip/week-strip';
import { defaultThemes } from '../theme/create-theme';

const t = defaultThemes.light;

type Node = {
  type: string;
  props: Record<string, unknown> & { style?: unknown };
  children?: (Node | string)[] | null;
};

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) ?? {};

function walk(node: Node | string | null, out: Node[] = []): Node[] {
  if (!node || typeof node === 'string') return out;
  out.push(node);
  for (const child of node.children ?? []) walk(child, out);
  return out;
}

const tree = () => walk(screen.toJSON() as unknown as Node);

const widthOf = (size: number) =>
  tree().filter((node) => flat(node).width === size).length;

describe('switch sizes', () => {
  it('draws the setting switch 52 × 32 and the list switch 38 × 24', async () => {
    expect(t.switchSize).toMatchObject({
      md: { width: 52, height: 32, thumb: 26, inset: 3 },
      sm: { width: 38, height: 24, thumb: 20, inset: 2 },
    });
    await render(
      <>
        <Switch value onValueChange={() => {}} accessibilityLabel="알림" />
        <Switch
          size="sm"
          value={false}
          onValueChange={() => {}}
          accessibilityLabel="판매"
        />
      </>
    );
    const [md, sm] = screen.getAllByTestId('switch-track');
    expect(flat(md!)).toMatchObject({
      width: t.switchSize.md.width,
      height: t.switchSize.md.height,
    });
    expect(flat(sm!)).toMatchObject({
      width: t.switchSize.sm.width,
      height: t.switchSize.sm.height,
    });
    const [mdThumb, smThumb] = screen.getAllByTestId('switch-thumb');
    expect(flat(mdThumb!).width).toBe(t.switchSize.md.thumb);
    expect(flat(smThumb!).width).toBe(t.switchSize.sm.thumb);
  });

  it('widens the press area of both sizes to the platform minimum', async () => {
    await render(
      <>
        <Switch value onValueChange={() => {}} accessibilityLabel="알림" />
        <Switch
          size="sm"
          value
          onValueChange={() => {}}
          accessibilityLabel="판매"
        />
      </>
    );
    for (const [name, size] of [
      ['알림', t.switchSize.md],
      ['판매', t.switchSize.sm],
    ] as const) {
      const slop = screen.getByLabelText(name).props.hitSlop as {
        top: number;
        bottom: number;
        left: number;
        right: number;
      };
      expect(size.height + slop.top + slop.bottom).toBeGreaterThanOrEqual(
        t.minTouchSize
      );
      expect(size.width + slop.left + slop.right).toBeGreaterThanOrEqual(
        t.minTouchSize
      );
    }
  });

  it('flips on press and stays put while disabled', async () => {
    const onValueChange = jest.fn();
    await render(
      <>
        <Switch
          size="sm"
          value={false}
          onValueChange={onValueChange}
          accessibilityLabel="판매"
        />
        <Switch
          size="sm"
          value
          onValueChange={onValueChange}
          disabled
          accessibilityLabel="잠김"
        />
      </>
    );
    await fireEvent.press(screen.getByLabelText('판매'));
    await fireEvent.press(screen.getByLabelText('잠김'));
    expect(onValueChange.mock.calls).toEqual([[true]]);
    expect(screen.getByLabelText('잠김').props.accessibilityState).toEqual({
      checked: true,
      disabled: true,
    });
  });
});

describe('photo list rows', () => {
  it('keeps the photo box on a row without a picture', async () => {
    expect(t.photoSize).toEqual({ md: 56, lg: 84 });
    await render(
      <>
        <ListRow title="사진 있음" image="https://example.com/a.jpg" />
        <ListRow title="사진 없음" image={null} />
      </>
    );
    expect(widthOf(t.photoSize.md)).toBe(2);
  });

  it('draws no photo box on a list that does not use photos', async () => {
    await render(<ListRow title="글자 줄" description="설명" />);
    expect(widthOf(t.photoSize.md)).toBe(0);
  });

  it('pads rows so text rows sit 32 apart and photo rows 12 from the line', async () => {
    expect(t.layout.visible).toEqual({
      text: 4,
      control: 8,
      part: 12,
      field: 16,
      row: 32,
      group: 48,
    });
    await render(
      <>
        <ListRow testID="text" title="글자 줄" description="설명" />
        <ListRow
          testID="photo"
          title="사진 줄"
          description="설명"
          image={null}
        />
        <ListRow
          testID="large"
          title="큰 사진 줄"
          overline="발송 기한"
          description="설명"
          summary="12,000원"
          image={null}
          imageSize="lg"
        />
      </>
    );
    const text = flat(screen.getByTestId('text'));
    expect(text).toMatchObject({
      paddingTop: t.layout.visible.row / 2 - lead(t, 'body'),
      paddingBottom: t.layout.visible.row / 2 - lead(t, 'label'),
      paddingHorizontal: t.layout.screenX,
    });
    expect(
      text.paddingBottom + lead(t, 'label') + text.paddingTop + lead(t, 'body')
    ).toBe(t.layout.visible.row);
    expect(flat(screen.getByTestId('photo'))).toMatchObject({
      paddingTop: t.layout.visible.part,
      paddingBottom: t.layout.visible.part,
    });
    expect(flat(screen.getByTestId('large')).paddingTop).toBe(
      t.layout.visible.part
    );
    expect(widthOf(t.photoSize.lg)).toBe(1);
  });
});

describe('row end', () => {
  it('draws › 18 on a row that moves to a screen', async () => {
    await render(<ListRow title="배송 설정" onPress={() => {}} />);
    expect(screen.getByTestId('list-row-end-nav')).toBeTruthy();
    expect(screen.queryByTestId('list-row-end-sheet')).toBeNull();
    expect(t.iconFixed.rowEnd).toBe(18);
  });

  it('draws ⌄ on a row that opens a sheet', async () => {
    await render(<ListRow title="택배사" end="sheet" onPress={() => {}} />);
    const end = screen.getByTestId('list-row-end-sheet');
    expect(flat(end).transform).toEqual([{ rotate: '90deg' }]);
    expect(screen.queryByTestId('list-row-end-nav')).toBeNull();
  });

  it('draws nothing on other rows', async () => {
    await render(
      <>
        <ListRow title="버전" value="1.0.0" />
        <ListRow title="알림" end="none" onPress={() => {}} />
      </>
    );
    expect(screen.queryByTestId('list-row-end-nav')).toBeNull();
    expect(screen.queryByTestId('list-row-end-sheet')).toBeNull();
  });

  it('gives the ledger row the three ends', async () => {
    const press = () => {};
    const { rerender } = await render(
      <>
        <LedgerRow title="주문 결제" amount="+12,000원" onPress={press} />
      </>
    );
    expect(screen.getAllByTestId('row-end-nav')).toHaveLength(1);
    await rerender(
      <>
        <LedgerRow title="환불" amount="-3,000원" end="sheet" onPress={press} />
      </>
    );
    const sheets = screen.getAllByTestId('row-end-sheet');
    expect(sheets).toHaveLength(1);
    for (const end of sheets) {
      expect(flat(end).transform).toEqual([{ rotate: '90deg' }]);
    }
    expect(screen.queryByTestId('row-end-nav')).toBeNull();
    await rerender(
      <>
        <LedgerRow title="정산" amount="5,000원" end="none" onPress={press} />
        <LedgerRow title="수수료" amount="-500원" />
      </>
    );
    expect(screen.queryByTestId('row-end-nav')).toBeNull();
    expect(screen.queryByTestId('row-end-sheet')).toBeNull();
  });
});

describe('line limit', () => {
  const long = '제주 감귤 3kg 선물 세트 · 당일 수확 노지 감귤 가정용 대과';

  it('cuts a title at 2 lines and keeps the count in its own box', async () => {
    await render(
      <ListRow
        testID="row"
        title={long}
        titleLines={2}
        titleSuffix="외 2건"
        description="이하은 · 2개"
        summary="36,000원"
        image={null}
        imageSize="lg"
      />
    );
    const title = screen.getByText(long, { exact: false });
    expect(title.props.numberOfLines).toBe(2);
    expect(flat(title).flexShrink).toBe(1);
    const suffix = screen.getByTestId('list-row-title-suffix');
    expect(suffix.props.numberOfLines).toBe(1);
    expect(flat(suffix).flexShrink).toBeUndefined();
    expect(screen.getByTestId('list-row-summary').props.numberOfLines).toBe(1);
  });

  it('cuts a title at 1 line unless the row asks for 2', async () => {
    await render(
      <>
        <ListRow title={long} titleLines={2} />
        <ListRow title="12월 24일 입금" />
      </>
    );
    expect(screen.getByText(long).props.numberOfLines).toBe(2);
    expect(screen.getByText('12월 24일 입금').props.numberOfLines).toBe(1);
  });

  it('grows with the system font scale instead of clipping', async () => {
    await render(
      <ListRow
        testID="row"
        title={long}
        titleLines={2}
        description="이하은 · 2개"
        image={null}
      />
    );
    const row = flat(screen.getByTestId('row'));
    expect(row.height).toBeUndefined();
    expect(row.minHeight).toBe(t.listRow.twoLine);
    const title = screen.getByText(long, { exact: false });
    expect(title.props.allowFontScaling).not.toBe(false);
    expect(flat(title).lineHeight).toBe(t.typography.body.lineHeight);
  });

  it('draws the first line 13/18 medium', async () => {
    await render(<ListRow title="주문" overline="오늘 발송" image={null} />);
    expect(flat(screen.getByText('오늘 발송'))).toMatchObject({
      fontSize: 13,
      lineHeight: 18,
      fontWeight: t.weight.medium,
    });
  });

  it('writes a state word at the row end 14/20', async () => {
    await render(
      <ListRow title="라탄 바구니" value="판매대기" valueSize="sm" />
    );
    expect(flat(screen.getByText('판매대기'))).toMatchObject({
      fontSize: t.typography.label.fontSize,
      lineHeight: t.typography.label.lineHeight,
    });
  });
});

describe('counts on tabs and days', () => {
  it('puts the count next to the tab name and hides zero', async () => {
    await render(
      <CountTabs
        value="new"
        onValueChange={() => {}}
        items={[
          { value: 'new', label: '신규 주문', count: 3 },
          { value: 'claim', label: '취소 요청', count: 0 },
        ]}
      />
    );
    expect(screen.getAllByTestId('count-tabs-count')).toHaveLength(1);
    expect(screen.getByLabelText('신규 주문 3건')).toBeTruthy();
    expect(screen.getByLabelText('취소 요청')).toBeTruthy();
    expect(flat(screen.getByTestId('count-tabs-count'))).toMatchObject({
      fontSize: t.typography.label.fontSize,
      color: t.colors.mutedForeground,
      marginLeft: t.space[1],
    });
  });

  it('writes the day count as a 13/18 number in place of the dot', async () => {
    await render(
      <WeekStrip
        title="12월 넷째 주"
        value="12-22"
        onValueChange={() => {}}
        days={[
          { value: '12-21', weekday: '월', day: 21, count: 0 },
          { value: '12-22', weekday: '화', day: 22, count: 4 },
          { value: '12-23', weekday: '수', day: 23, count: 12 },
        ]}
      />
    );
    const counts = screen.getAllByTestId('week-strip-count');
    expect(counts).toHaveLength(3);
    expect(flat(counts[1]!)).toMatchObject({
      fontSize: 13,
      lineHeight: 18,
      minHeight: 18,
      color: t.colors.primary,
    });
    expect(flat(counts[2]!).color).toBe(t.colors.mutedForeground);
    expect(counts[0]!.props.children).toBe('');
    expect(screen.getByText('4')).toBeTruthy();
    expect(screen.getByLabelText(/22.*4건/)).toBeTruthy();
  });
});

describe('photo row actions', () => {
  const row = {
    title: '원목 트레이',
    summary: '24,000원',
    image: null,
    imageSize: 'lg' as const,
    end: 'none' as const,
  };
  const toggle = (
    <Switch
      size="sm"
      value
      onValueChange={() => {}}
      accessibilityLabel="판매"
    />
  );

  it('puts the buttons in the lower corner and the trailing on top', async () => {
    const stock = jest.fn();
    const edit = jest.fn();
    const open = jest.fn();
    await render(
      <ListRow
        {...row}
        trailing={toggle}
        onPress={open}
        rowActions={[
          { label: '재고 수정', onPress: stock },
          { label: '상품 수정', onPress: edit },
        ]}
      />
    );
    expect(flat(screen.getByTestId('list-row-corner')).height).toBe(
      t.photoSize.lg
    );
    expect(flat(screen.getByTestId('list-row-actions'))).toMatchObject({
      justifyContent: 'flex-end',
      gap: t.space[2],
    });
    expect(
      flat(screen.getByTestId('list-row-trailing')).alignSelf
    ).toBeUndefined();
    await fireEvent.press(screen.getByText('재고 수정'));
    await fireEvent.press(screen.getByText('상품 수정'));
    expect(stock).toHaveBeenCalledTimes(1);
    expect(edit).toHaveBeenCalledTimes(1);
    expect(open).not.toHaveBeenCalled();
  });

  it('keeps the centered trailing without buttons', async () => {
    await render(<ListRow {...row} trailing={toggle} />);
    expect(screen.queryByTestId('list-row-corner')).toBeNull();
    expect(screen.queryByTestId('list-row-actions')).toBeNull();
    expect(flat(screen.getByTestId('list-row-trailing')).alignSelf).toBe(
      'center'
    );
  });
});
