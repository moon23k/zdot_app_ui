import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import {
  BalanceHero,
  defaultThemes,
  EmptyState,
  FormCard,
  GlobeGlyph,
  InlineField,
  LedgerRow,
  LinkGlyph,
  ListRow,
  MemberRow,
  NoticeRow,
  PaymentCardFace,
  SheetOptions,
  StatStrip,
} from '../index';

const colors = defaultThemes.light.colors;

function styleOf(text: string) {
  return StyleSheet.flatten(screen.getByText(text).props.style);
}

describe('BalanceHero', () => {
  it('shows the figure with its unit and up to two buttons', async () => {
    const onCharge = jest.fn();
    await render(
      <BalanceHero
        label="자사닷 구독"
        status={{ label: '이용 중' }}
        value="9,900"
        unit="원 / 월"
        caption="다음 결제 12월 31일"
        actions={[
          { label: '충전', onPress: onCharge },
          { label: '내역', onPress: () => {} },
          { label: '셋째', onPress: () => {} },
        ]}
      />
    );
    expect(screen.getByLabelText('자사닷 구독 9,900원 / 월')).toBeTruthy();
    expect(styleOf('9,900')).toMatchObject({ fontSize: 34, fontWeight: '500' });
    expect(styleOf('이용 중')).toMatchObject({ color: colors.mutedForeground });
    expect(screen.queryByText('셋째')).toBeNull();
    await fireEvent.press(screen.getByText('충전'));
    expect(onCharge).toHaveBeenCalledTimes(1);
  });
});

describe('NoticeRow', () => {
  it('presses through its action', async () => {
    const onPress = jest.fn();
    await render(
      <NoticeRow
        text="1월 1일부터 월 35,000원으로 바뀌어요"
        action={{ label: '확인', onPress }}
      />
    );
    await fireEvent.press(
      screen.getByLabelText('1월 1일부터 월 35,000원으로 바뀌어요, 확인')
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('StatStrip', () => {
  it('reads each cell as label and value', async () => {
    await render(
      <StatStrip
        items={[
          { label: '발급', value: '2' },
          { label: '사용', value: '1' },
          { label: '사용률', value: '50%' },
        ]}
      />
    );
    expect(screen.getByLabelText('사용률 50%')).toBeTruthy();
    expect(styleOf('50%')).toMatchObject({ fontSize: 20, fontWeight: '500' });
  });
});

describe('PaymentCardFace', () => {
  it('masks all but the last four digits', async () => {
    await render(
      <PaymentCardFace last4="5555" brand="신한카드" usage="정기결제" />
    );
    expect(screen.getByText('•••• •••• •••• 5555')).toBeTruthy();
    expect(screen.getByLabelText('신한카드 5555, 정기결제')).toBeTruthy();
  });
});

describe('ListRow in a divided card', () => {
  it('uses a text action, a danger row and the group metrics', async () => {
    const onShare = jest.fn();
    await render(
      <FormCard divided>
        <ListRow
          title="매니저 초대 링크"
          description="12월 6일까지"
          action={{ label: '공유', onPress: onShare }}
        />
        <ListRow title="구독 해지" tone="danger" onPress={() => {}} />
      </FormCard>
    );
    await fireEvent.press(screen.getByRole('button', { name: '공유' }));
    expect(onShare).toHaveBeenCalledTimes(1);
    expect(styleOf('공유')).toMatchObject({
      color: colors.mutedForeground,
      fontWeight: '500',
    });
    expect(styleOf('구독 해지')).toMatchObject({ color: colors.danger });
    expect(styleOf('12월 6일까지')).toMatchObject({
      fontSize: 13,
      color: colors.mutedForeground,
    });
  });
});

describe('LedgerRow', () => {
  it('colors plus amounts and quiets minus amounts', async () => {
    await render(
      <>
        <LedgerRow title="구독 포함" caption="09:35" amount="+3,000" />
        <LedgerRow title="소멸" caption="09:35" amount="−3,000" />
      </>
    );
    expect(styleOf('+3,000')).toMatchObject({
      color: colors.success,
      fontWeight: '500',
    });
    expect(styleOf('−3,000')).toMatchObject({
      color: colors.title,
      fontWeight: '400',
    });
  });
});

describe('InlineField plain', () => {
  it('edits the figure as text and turns primary while focused', async () => {
    await render(
      <InlineField
        variant="plain"
        label="적립률"
        unit="%"
        value="1"
        onChangeText={() => {}}
      />
    );
    const input = screen.getByLabelText('적립률');
    expect(
      StyleSheet.flatten(screen.getByTestId('inline-field-box').props.style)
        .backgroundColor
    ).toBeUndefined();
    await fireEvent(input, 'focus');
    expect(StyleSheet.flatten(input.props.style)).toMatchObject({
      color: colors.primary,
    });
    expect(screen.getByText('%')).toBeTruthy();
  });
});

describe('SheetOptions radio', () => {
  it('marks the chosen amount and shows its hint', async () => {
    const onValueChange = jest.fn();
    await render(
      <SheetOptions
        mark="radio"
        items={[
          { value: '10000', label: '10,000', hint: '부가세 포함 11,000원' },
          { value: '30000', label: '30,000', hint: '부가세 포함 33,000원' },
        ]}
        value="30000"
        onValueChange={onValueChange}
      />
    );
    expect(screen.getByText('부가세 포함 11,000원')).toBeTruthy();
    const radios = screen.getAllByRole('radio');
    expect(radios[1]!.props.accessibilityState).toMatchObject({
      checked: true,
    });
    await fireEvent.press(radios[0]!);
    expect(onValueChange).toHaveBeenCalledWith('10000');
  });
});

describe('EmptyState inline', () => {
  it('offers a text retry', async () => {
    const onRetry = jest.fn();
    await render(
      <EmptyState
        variant="inline"
        icon={GlobeGlyph}
        title="미리보기를 불러오지 못했어요"
        action={{ label: '다시 시도', onPress: onRetry }}
      />
    );
    await fireEvent.press(screen.getByRole('button', { name: '다시 시도' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('MemberRow', () => {
  it('takes a text action and never draws an initial', async () => {
    const onShare = jest.fn();
    await render(
      <MemberRow
        name="매니저 초대 링크"
        caption="12월 6일까지"
        icon={LinkGlyph}
        action={{ label: '공유', onPress: onShare }}
      />
    );
    await fireEvent.press(screen.getByRole('button', { name: '공유' }));
    expect(onShare).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByText('매', { includeHiddenElements: true })
    ).toBeNull();
  });
});
