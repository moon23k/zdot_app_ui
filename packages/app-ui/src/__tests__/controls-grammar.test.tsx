import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import {
  Bubble,
  defaultThemes,
  IconButton,
  PencilGlyph,
  StatStrip,
  Stepper,
} from '../index';

const t = defaultThemes.light;

function flat(node: { props: { style?: unknown } }) {
  return StyleSheet.flatten(node.props.style as never) ?? {};
}

function styleOf(text: string) {
  return StyleSheet.flatten(screen.getByText(text).props.style);
}

describe('StatStrip summary', () => {
  it('centers bare cells and dims zero counts', async () => {
    await render(
      <StatStrip
        variant="summary"
        items={[
          { label: '신규 주문', value: '5' },
          { label: '배송 중', value: '0' },
        ]}
      />
    );
    expect(styleOf('5')).toMatchObject({
      fontSize: t.typography.amount.fontSize,
      fontWeight: t.weight.regular,
      color: t.colors.title,
    });
    expect(styleOf('0')).toMatchObject({ color: t.colors.disabledForeground });
    const cell = flat(screen.getByLabelText('배송 중 0'));
    expect(cell.alignItems).toBe('center');
    expect(cell.borderLeftWidth).toBeUndefined();
  });

  it('opens the pressed cell only', async () => {
    const ready = jest.fn();
    const fresh = jest.fn();
    await render(
      <StatStrip
        variant="summary"
        items={[
          { label: '신규 주문', value: '3', onPress: fresh },
          { label: '배송 준비', value: '2', onPress: ready },
        ]}
      />
    );
    fireEvent.press(screen.getByRole('button', { name: '배송 준비 2' }));
    expect(ready).toHaveBeenCalledTimes(1);
    expect(fresh).not.toHaveBeenCalled();
  });
});

describe('Bubble quote', () => {
  it('uses the tile surface with a small leading corner', async () => {
    const view = await render(
      <Bubble variant="quote">모서리가 깨져서 왔어요</Bubble>
    );
    const box = flat(view.toJSON() as { props: { style?: unknown } });
    expect(box).toMatchObject({
      backgroundColor: t.colors.tile,
      borderTopLeftRadius: t.radius.sm,
      paddingVertical: t.space[3],
      paddingHorizontal: t.space[4],
    });
    expect(styleOf('모서리가 깨져서 왔어요')).toMatchObject({
      fontSize: t.typography.body.fontSize,
      lineHeight: t.typography.body.lineHeight,
    });
  });
});

describe('Stepper', () => {
  it('draws outlined circles, widens the touch area and blocks the floor', async () => {
    const onValueChange = jest.fn();
    await render(
      <Stepper
        label="객실 수"
        value={1}
        min={1}
        divided
        onValueChange={onValueChange}
      />
    );
    const down = screen.getByLabelText('객실 수 줄이기');
    const up = screen.getByLabelText('객실 수 늘리기');
    expect(flat(up)).toMatchObject({
      width: t.buttonSize.sm,
      height: t.buttonSize.sm,
      borderWidth: t.lineWidth.hairline,
      borderColor: 'transparent',
      backgroundColor: t.colors.background,
      borderRadius: t.radius.full,
    });
    expect(flat(down).opacity).toBe(t.opacity.disabled);
    expect(flat(screen.getByText('1'))).toMatchObject({
      minWidth: t.controlSize.sm,
      fontSize: t.typography.bodyLg.fontSize,
    });
    const reach = up.props.hitSlop.top;
    expect(t.buttonSize.sm + reach * 2).toBeGreaterThanOrEqual(t.minTouchSize);
    await fireEvent.press(down);
    await fireEvent.press(up);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(2);
  });
});

describe('IconButton round', () => {
  it('sits raised on the screen face', async () => {
    await render(
      <IconButton
        icon={PencilGlyph}
        accessibilityLabel="편집"
        onPress={() => {}}
      />
    );
    expect(flat(screen.getByLabelText('편집'))).toMatchObject({
      width: t.controlSize.md,
      height: t.controlSize.md,
      backgroundColor: t.colors.background,
    });
  });
});
