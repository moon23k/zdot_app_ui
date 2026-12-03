import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { formatPhoneNumber, NumberPad, setHaptics } from '../index';

function Controlled({
  initial = '',
  maxLength,
  format,
  onChange,
}: {
  initial?: string;
  maxLength?: number;
  format?: (digits: string) => string;
  onChange?: (next: string) => void;
}) {
  const [value, setValue] = useState(initial);
  return (
    <NumberPad
      value={value}
      onChange={(next) => {
        onChange?.(next);
        setValue(next);
      }}
      maxLength={maxLength}
      format={format}
      placeholder="010-0000-0000"
      testID="pad"
    />
  );
}

async function press(...keys: string[]) {
  for (const key of keys) {
    await fireEvent.press(screen.getByRole('button', { name: key }));
  }
}

describe('formatPhoneNumber', () => {
  it('formats Korean mobile numbers as they are typed', () => {
    expect(formatPhoneNumber('')).toBe('');
    expect(formatPhoneNumber('010')).toBe('010');
    expect(formatPhoneNumber('0101')).toBe('010-1');
    expect(formatPhoneNumber('0101234')).toBe('010-1234');
    expect(formatPhoneNumber('01012345')).toBe('010-1234-5');
    expect(formatPhoneNumber('0111234567')).toBe('011-123-4567');
    expect(formatPhoneNumber('01012345678')).toBe('010-1234-5678');
  });
});

describe('NumberPad', () => {
  afterEach(() => setHaptics(null));

  it('shows the placeholder when empty and twelve cells of keys', async () => {
    await render(<Controlled />);
    expect(screen.getByText('010-0000-0000')).toBeTruthy();
    for (const digit of '0123456789') {
      expect(screen.getByRole('button', { name: digit })).toBeTruthy();
    }
    expect(screen.getByRole('button', { name: '지우기' })).toBeTruthy();
  });

  it('types digits and shows them formatted', async () => {
    const onChange = jest.fn();
    const buzz = jest.fn();
    setHaptics(buzz);
    await render(<Controlled onChange={onChange} />);
    await press('0', '1', '0', '1', '2', '3', '4', '5', '6', '7', '8');
    expect(onChange).toHaveBeenLastCalledWith('01012345678');
    expect(screen.getByTestId('pad-value').props.children).toBe(
      '010-1234-5678'
    );
    expect(buzz).toHaveBeenCalledWith('select');
  });

  it('keeps every digit when keys are pressed before the parent re-renders', async () => {
    const onChange = jest.fn();
    await render(<NumberPad value="" onChange={onChange} testID="pad" />);
    await press('0', '1', '0');
    expect(onChange.mock.calls.map(([next]) => next)).toEqual([
      '0',
      '01',
      '010',
    ]);
  });

  it('stops at maxLength', async () => {
    const onChange = jest.fn();
    await render(<Controlled maxLength={4} onChange={onChange} />);
    await press('1', '2', '3', '4', '5', '6');
    expect(onChange).toHaveBeenCalledTimes(4);
    expect(onChange).toHaveBeenLastCalledWith('1234');
  });

  it('erases one digit with backspace and clears all on long press', async () => {
    const onChange = jest.fn();
    await render(<Controlled initial="0101234" onChange={onChange} />);
    await press('지우기');
    expect(onChange).toHaveBeenLastCalledWith('010123');
    expect(screen.getByTestId('pad-value').props.children).toBe('010-123');
    await fireEvent(
      screen.getByRole('button', { name: '지우기' }),
      'longPress'
    );
    expect(onChange).toHaveBeenLastCalledWith('');
    expect(screen.getByText('010-0000-0000')).toBeTruthy();
  });

  it('uses a custom format', async () => {
    await render(
      <Controlled initial="1234" format={(d) => d.split('').join(' ')} />
    );
    expect(screen.getByTestId('pad-value').props.children).toBe('1 2 3 4');
  });

  it('ignores presses when disabled', async () => {
    const onChange = jest.fn();
    await render(
      <NumberPad value="010" onChange={onChange} disabled testID="pad" />
    );
    await press('1', '지우기');
    expect(onChange).not.toHaveBeenCalled();
  });
});
