import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import {
  ChoiceRail,
  CostIconButton,
  CreditPill,
  LayersGlyph,
  NumberTabs,
  OutlineCard,
  OutlineRows,
  OutlineText,
  PlanOutline,
  RetryGlyph,
  StudioBar,
  TypeGlyph,
} from '../index';

describe('ChoiceRail', () => {
  it('marks the picked tile and opens the more button without picking', async () => {
    const pick = jest.fn();
    const more = jest.fn();
    await render(
      <ChoiceRail
        width={120}
        height={160}
        items={[
          {
            key: 'a',
            accessibilityLabel: '글 1',
            selected: true,
            onPress: () => pick('a'),
            more: { label: '글 1 보기', onPress: more },
            children: <PlanOutline title="첫 안" rows={[{ text: '특징' }]} />,
          },
          {
            key: 'b',
            accessibilityLabel: '글 2',
            selected: false,
            onPress: () => pick('b'),
            children: <Text>둘째 안</Text>,
          },
        ]}
      />
    );
    expect(
      screen.getByLabelText('글 1').props.accessibilityState
    ).toMatchObject({ checked: true });
    expect(
      screen.getByLabelText('글 2').props.accessibilityState
    ).toMatchObject({ checked: false });
    await fireEvent.press(screen.getByLabelText('글 2'));
    expect(pick).toHaveBeenCalledWith('b');
    await fireEvent.press(screen.getByLabelText('글 1 보기'));
    expect(more).toHaveBeenCalledTimes(1);
    expect(screen.getByText('첫 안')).toBeTruthy();
  });

  it('puts the check in the bottom corner when asked so a title stays readable', async () => {
    await render(
      <ChoiceRail
        markAt="bottom"
        width={80}
        height={80}
        items={[{ key: 'a', label: '브랜드', selected: true, children: null }]}
      />
    );
    const styles: Record<string, unknown>[] = [];
    const walk = (node: unknown): void => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) return node.forEach(walk);
      const host = node as { props?: { style?: unknown }; children?: unknown };
      const flat = [host.props?.style].flat(3).filter(Boolean);
      styles.push(Object.assign({}, ...(flat as object[])));
      walk(host.children);
    };
    walk(screen.toJSON());
    const disc = styles.find(
      (style) =>
        style.position === 'absolute' &&
        style.left === undefined &&
        !!style.right
    );
    expect(disc).toMatchObject({ bottom: expect.any(Number) });
    expect(disc?.top).toBeUndefined();
  });

  it('toggles as checkboxes and keeps a disabled tile from pressing', async () => {
    const press = jest.fn();
    await render(
      <ChoiceRail
        mark="toggle"
        width={80}
        height={80}
        items={[
          {
            key: 'a',
            label: '특징',
            selected: true,
            onPress: press,
            children: null,
          },
          {
            key: 'b',
            label: '정보',
            selected: false,
            disabled: true,
            onPress: press,
            children: null,
          },
        ]}
      />
    );
    const off = screen.getByLabelText('정보');
    expect(off.props.accessibilityRole).toBe('checkbox');
    expect(off.props.accessibilityState).toMatchObject({
      checked: false,
      disabled: true,
    });
    await fireEvent.press(off);
    expect(press).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('특징'));
    expect(press).toHaveBeenCalledTimes(1);
  });
});

describe('NumberTabs · CostIconButton', () => {
  it('switches plans and shows the regenerate cost', async () => {
    const change = jest.fn();
    const again = jest.fn();
    await render(
      <NumberTabs
        count={3}
        value={1}
        onValueChange={change}
        label={(i) => `글 ${i + 1}`}
        aside={
          <CostIconButton
            icon={RetryGlyph}
            accessibilityLabel="다시 생성"
            cost={50}
            onPress={again}
          />
        }
      />
    );
    expect(
      screen.getByLabelText('글 2').props.accessibilityState
    ).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByLabelText('글 3'));
    expect(change).toHaveBeenCalledWith(2);
    expect(screen.getByText('50')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('다시 생성'));
    expect(again).toHaveBeenCalledTimes(1);
  });

  it('does not press while loading', async () => {
    const again = jest.fn();
    await render(
      <CostIconButton
        icon={RetryGlyph}
        accessibilityLabel="다시 생성"
        cost={50}
        loading
        onPress={again}
      />
    );
    await fireEvent.press(screen.getByLabelText('다시 생성'));
    expect(again).not.toHaveBeenCalled();
  });
});

describe('OutlineCard', () => {
  it('opens editing on press and edits text in place', async () => {
    const open = jest.fn();
    const change = jest.fn();
    const view = await render(
      <OutlineCard icon={TypeGlyph} label="인트로" onPress={open}>
        <OutlineText variant="title" value="첫 제목" />
      </OutlineCard>
    );
    await fireEvent.press(screen.getByLabelText('인트로'));
    expect(open).toHaveBeenCalledTimes(1);
    await view.rerender(
      <OutlineCard icon={TypeGlyph} label="인트로" active onPress={open}>
        <OutlineText
          variant="title"
          value="첫 제목"
          editable
          onChangeText={change}
          accessibilityLabel="제목"
        />
      </OutlineCard>
    );
    expect(screen.queryByRole('button', { name: '인트로' })).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('제목'), '새 제목');
    expect(change).toHaveBeenCalledWith('새 제목');
  });

  it('shows a lock mark and fact rows for a locked section', async () => {
    await render(
      <OutlineCard icon={LayersGlyph} label="제품 정보" locked>
        <OutlineRows rows={[{ label: '용량', value: '200g' }]} />
      </OutlineCard>
    );
    expect(screen.getByLabelText('잠금')).toBeTruthy();
    expect(screen.getByText('200g')).toBeTruthy();
  });
});

describe('StudioBar end', () => {
  it('puts the balance at the bar end', async () => {
    await render(
      <StudioBar
        title="확인"
        leading="back"
        onClose={() => {}}
        end={<CreditPill balance={2400} />}
      />
    );
    expect(screen.getByLabelText('크레딧 잔액 2,400')).toBeTruthy();
  });
});
