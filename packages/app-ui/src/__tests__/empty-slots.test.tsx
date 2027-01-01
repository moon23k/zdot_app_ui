import { fireEvent, render, screen } from '@testing-library/react-native';
import { EmptySlots } from '../index';

const hidden = { includeHiddenElements: true };

describe('EmptySlots', () => {
  it('calls onAdd once when the add slot is pressed', async () => {
    const onAdd = jest.fn();
    await render(<EmptySlots label="답변 추가" onAdd={onAdd} />);
    await fireEvent.press(screen.getByRole('button', { name: '답변 추가' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('draws count empty slots that cannot be pressed', async () => {
    const onAdd = jest.fn();
    await render(<EmptySlots label="답변 추가" onAdd={onAdd} count={3} />);
    const slots = screen.getAllByTestId('empty-slots-empty', hidden);
    expect(slots).toHaveLength(3);
    for (const slot of slots) await fireEvent.press(slot);
    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getAllByRole('button', hidden)).toHaveLength(1);
    expect(screen.queryAllByTestId('empty-slots-empty')).toHaveLength(0);
  });
});
