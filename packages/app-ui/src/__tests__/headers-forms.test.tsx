import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text, View } from 'react-native';
import {
  ControlRow,
  defaultThemes,
  FormCard,
  FormTemplate,
  HeaderAction,
  InlineField,
  ListRow,
  NavHeader,
  PageHeader,
  SearchGlyph,
  BellGlyph,
  StoreHeader,
  WizardSteps,
} from '../index';

const { colors } = defaultThemes.light;

describe('NavHeader', () => {
  it('reads the title and right slot from navigation options', async () => {
    const goBack = jest.fn();
    await render(
      <NavHeader
        navigation={{ goBack }}
        options={{
          title: '배송',
          headerRight: () => <HeaderAction label="저장" onPress={() => {}} />,
        }}
        back={{ title: '메뉴' }}
        route={{ name: 'Shipping' }}
      />
    );
    expect(screen.getByRole('header', { name: '배송' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '저장' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '뒤로' }));
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it('shows a close button for task screens and no leading without back', async () => {
    const onClose = jest.fn();
    await render(
      <>
        <NavHeader title="상품 등록" leading="close" onLeadingPress={onClose} />
        <NavHeader title="주문" navigation={{ goBack: () => {} }} />
      </>
    );
    await fireEvent.press(screen.getByRole('button', { name: '닫기' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: '뒤로' })).toBeNull();
  });
});

describe('NavHeader grammar', () => {
  it('draws the title at weight 400', async () => {
    await render(<NavHeader title="배송" />);
    expect(screen.getByRole('header', { name: '배송' })).toHaveStyle({
      fontWeight: '400',
    });
  });

  it('uses back for pushed screens and close only for modals', async () => {
    const pushed = jest.fn();
    const modal = jest.fn();
    await render(
      <>
        <NavHeader
          navigation={{ goBack: pushed }}
          options={{ title: '질문 추가' }}
          back={{ title: '자주 묻는 질문' }}
        />
        <NavHeader
          navigation={{ goBack: modal }}
          options={{ title: '초대', presentation: 'modal' }}
          back={{ title: '홈' }}
        />
      </>
    );
    await fireEvent.press(screen.getByRole('button', { name: '뒤로' }));
    await fireEvent.press(screen.getByRole('button', { name: '닫기' }));
    expect(pushed).toHaveBeenCalledTimes(1);
    expect(modal).toHaveBeenCalledTimes(1);
  });
});

describe('HeaderAction', () => {
  it('colors the active action and ignores presses while disabled', async () => {
    const onSave = jest.fn();
    const onDraft = jest.fn();
    await render(
      <>
        <HeaderAction label="저장" disabled onPress={onSave} />
        <HeaderAction label="임시저장" quiet onPress={onDraft} />
        <HeaderAction label="등록" onPress={() => {}} />
      </>
    );
    await fireEvent.press(screen.getByText('저장'));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('저장')).toHaveStyle({
      color: colors.disabledForeground,
    });
    expect(screen.getByText('등록')).toHaveStyle({ color: colors.primary });
    await fireEvent.press(screen.getByText('임시저장'));
    expect(onDraft).toHaveBeenCalledTimes(1);
  });
});

describe('PageHeader · StoreHeader', () => {
  it('shows up to two icon actions', async () => {
    const onSearch = jest.fn();
    await render(
      <PageHeader
        title="주문"
        actions={[
          { icon: SearchGlyph, label: '검색', onPress: onSearch },
          { icon: BellGlyph, label: '알림', onPress: () => {} },
          { icon: BellGlyph, label: '세 번째', onPress: () => {} },
        ]}
      />
    );
    await fireEvent.press(screen.getByRole('button', { name: '검색' }));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: '세 번째' })).toBeNull();
  });

  it('shows the store name without an initial box', async () => {
    await render(
      <StoreHeader
        name="주문 데모 리빙"
        onPress={() => {}}
        actions={[{ icon: BellGlyph, label: '알림', onPress: () => {} }]}
      />
    );
    expect(screen.getByText('주문 데모 리빙')).toBeTruthy();
    expect(screen.queryByText('주')).toBeNull();
    expect(screen.getByRole('button', { name: '알림' })).toBeTruthy();
  });
});

describe('InlineField', () => {
  it('clears the value from the end of the row', async () => {
    const onClear = jest.fn();
    await render(
      <InlineField
        variant="plain"
        label="유효 기간"
        value="365"
        onChangeText={() => {}}
        onClear={onClear}
      />
    );
    await fireEvent.press(screen.getByLabelText('지우기'));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('shows quick amounts only while focused and outlines the box', async () => {
    const onAdd = jest.fn();
    await render(
      <FormCard title="배송비">
        <InlineField
          label="무료 배송 기준"
          unit="원"
          value="50,000"
          onChangeText={() => {}}
          quick={[{ label: '+1만', onPress: onAdd }]}
        />
      </FormCard>
    );
    expect(screen.queryByText('+1만')).toBeNull();
    const input = screen.getByLabelText('무료 배송 기준');
    expect(input.props.keyboardType).toBe('number-pad');
    await fireEvent(input, 'focus');
    await fireEvent.press(screen.getByText('+1만'));
    expect(onAdd).toHaveBeenCalledTimes(1);
    const box = StyleSheet.flatten(
      screen.getByTestId('inline-field-box').props.style
    );
    expect(box).toMatchObject({
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    });
    expect(screen.getByText('원')).toBeTruthy();
  });

  it('hides the unit while the value is empty', async () => {
    await render(<InlineField label="할인 전 가격" unit="원" value="" />);
    expect(screen.queryByText('원')).toBeNull();
  });
});

describe('ControlRow', () => {
  it('lays two controls side by side with equal width', async () => {
    await render(
      <ControlRow>
        <View testID="left" />
        <View testID="right" />
      </ControlRow>
    );
    const style = (node: { props: { style?: unknown } } | null) =>
      StyleSheet.flatten(node!.props.style as never) ?? {};
    const left = screen.getByTestId('left').parent!;
    const right = screen.getByTestId('right').parent!;
    expect(style(left.parent)).toMatchObject({
      flexDirection: 'row',
      gap: defaultThemes.light.layout.itemGap,
    });
    expect(style(left).flex).toBe(1);
    expect(style(right).flex).toBe(1);
  });
});

describe('FormTemplate', () => {
  it('renders without a bottom save button', async () => {
    await render(
      <FormTemplate>
        <Text>배송</Text>
      </FormTemplate>
    );
    expect(screen.getByText('배송')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('WizardSteps', () => {
  it('names every pressable step and marks the current one', async () => {
    await render(
      <WizardSteps
        steps={['사진', '정보', '상세페이지', '판매']}
        current={1}
        onStepPress={() => {}}
      />
    );
    expect(screen.getByText('사진')).toHaveStyle({
      color: colors.mutedForeground,
    });
    expect(screen.getByText('정보')).toHaveStyle({ color: colors.primary });
    expect(screen.getByText('판매')).toHaveStyle({
      color: colors.disabledForeground,
    });
  });
});

describe('ListRow', () => {
  it('shows a quiet value next to a trailing preview', async () => {
    await render(
      <ListRow
        title="배송"
        value="5만 원 이상 무료"
        valueTone="muted"
        trailing={<Text>미리보기</Text>}
        onPress={() => {}}
      />
    );
    expect(screen.getByText('5만 원 이상 무료')).toHaveStyle({
      color: colors.mutedForeground,
    });
    expect(screen.getByText('미리보기')).toBeTruthy();
  });
});

describe('WizardSteps bar', () => {
  it('draws only the bar without step names', async () => {
    await render(<WizardSteps steps={['업종', '로고', '정보']} current={1} />);
    expect(screen.getByLabelText('3단계 중 2단계, 로고')).toBeTruthy();
    expect(screen.queryByText('로고')).toBeNull();
    expect(screen.queryByText(/2\/3/)).toBeNull();
  });
});
