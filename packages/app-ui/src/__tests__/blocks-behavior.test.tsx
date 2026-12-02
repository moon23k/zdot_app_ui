import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { defaultThemes, QuestionPager } from '../index';

describe('QuestionPager', () => {
  const question = (key: string) => ({
    key,
    label: `${key} 질문`,
    options: ['a', 'b', 'c', 'd'].map((o) => ({
      value: o,
      label: `${key}-${o}`,
    })),
  });
  const groups = [
    { key: 'g1', label: '손님', questions: [question('q1'), question('q2')] },
    { key: 'g2', label: '구매', questions: [question('q3'), question('q4')] },
  ];

  function setup(active: string, value: Record<string, string | undefined>) {
    const onValueChange = jest.fn();
    const onActiveGroupChange = jest.fn();
    const view = render(
      <QuestionPager
        groups={groups}
        value={value}
        onValueChange={onValueChange}
        activeGroup={active}
        onActiveGroupChange={onActiveGroupChange}
      />
    );
    return { view, onValueChange, onActiveGroupChange };
  }

  it('shows every group in one flow as one-of radios', async () => {
    const { view } = setup('g1', { q1: 'b' });
    await view;
    expect(screen.getAllByRole('radio')).toHaveLength(16);
    expect(screen.getByText('q3 질문')).toBeTruthy();
    expect(
      screen.getByRole('radio', { name: 'q1-b' }).props.accessibilityState
    ).toMatchObject({ checked: true });
    expect(
      screen.getByRole('tab', { name: '손님' }).props.accessibilityState
    ).toMatchObject({ selected: true });
  });

  it('picks one option and ignores pressing the chosen one', async () => {
    const { view, onValueChange, onActiveGroupChange } = setup('g1', {
      q1: 'b',
    });
    await view;
    await fireEvent.press(screen.getByRole('radio', { name: 'q1-b' }));
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('radio', { name: 'q1-c' }));
    expect(onValueChange).toHaveBeenLastCalledWith('q1', 'c');
    expect(onActiveGroupChange).not.toHaveBeenCalled();
  });

  it('moves to any group from the strip', async () => {
    const { view, onActiveGroupChange } = setup('g1', {});
    await view;
    await fireEvent.press(screen.getByRole('tab', { name: '구매' }));
    expect(onActiveGroupChange).toHaveBeenLastCalledWith('g2');
    expect(
      screen.getByRole('tab', { name: '구매' }).props.accessibilityState
    ).toMatchObject({ selected: true });
  });

  describe('after the last open question', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('advances after a short hold when the pick completes the group', async () => {
      const { view, onValueChange, onActiveGroupChange } = setup('g1', {
        q1: 'a',
      });
      await view;
      await fireEvent.press(screen.getByRole('radio', { name: 'q2-d' }));
      expect(onValueChange).toHaveBeenLastCalledWith('q2', 'd');
      expect(onActiveGroupChange).not.toHaveBeenCalled();
      await act(() => jest.advanceTimersByTime(300));
      expect(onActiveGroupChange).toHaveBeenLastCalledWith('g2');
    });

    it('cancels the advance when touched during the hold', async () => {
      const { view, onActiveGroupChange } = setup('g1', { q1: 'a' });
      await view;
      await fireEvent.press(screen.getByRole('radio', { name: 'q2-d' }));
      await fireEvent(
        screen.getByRole('radio', { name: 'q3-a' }),
        'touchStart'
      );
      await act(() => jest.advanceTimersByTime(300));
      expect(onActiveGroupChange).not.toHaveBeenCalled();
    });

    it('stays when changing an answer in a finished group', async () => {
      const { view, onValueChange, onActiveGroupChange } = setup('g1', {
        q1: 'a',
        q2: 'b',
      });
      await view;
      await fireEvent.press(screen.getByRole('radio', { name: 'q2-c' }));
      expect(onValueChange).toHaveBeenLastCalledWith('q2', 'c');
      await act(() => jest.advanceTimersByTime(300));
      expect(onActiveGroupChange).not.toHaveBeenCalled();
    });

    it('stays on the last group when it is completed', async () => {
      const { view, onValueChange, onActiveGroupChange } = setup('g2', {
        q1: 'a',
        q2: 'b',
        q3: 'a',
      });
      await view;
      await fireEvent.press(screen.getByRole('radio', { name: 'q4-a' }));
      expect(onValueChange).toHaveBeenLastCalledWith('q4', 'a');
      await act(() => jest.advanceTimersByTime(300));
      expect(onActiveGroupChange).not.toHaveBeenCalled();
    });
  });

  it('marks a finished group that is not active', async () => {
    const { mutedForeground } = defaultThemes.light.colors;
    const { view } = setup('g1', { q3: 'a', q4: 'b' });
    await view;
    expect(screen.getByText('구매')).toHaveStyle({ color: mutedForeground });
  });

  it('sinks open tiles and lifts the picked one', async () => {
    const { recess, raised, disabledForeground } = defaultThemes.light.colors;
    const { view } = setup('g1', { q1: 'b' });
    await view;
    const flat = (name: string) =>
      StyleSheet.flatten(screen.getByRole('radio', { name }).props.style);
    expect(flat('q1-a').backgroundColor).toBe(recess);
    expect(flat('q1-b')).toMatchObject({
      backgroundColor: raised,
      boxShadow: defaultThemes.light.shadow.liftSm,
    });
    expect(screen.getByText('구매')).toHaveStyle({ color: disabledForeground });
  });
});
