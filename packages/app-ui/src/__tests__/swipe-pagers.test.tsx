import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { ColumnPager, CountTabs, ListRow, TabPager } from '../index';

type ScrollHandlers = Record<
  string,
  (event: { contentOffset: { x: number } }) => void
>;

const mockScroll: { current: ScrollHandlers } = { current: {} };

jest.mock('react-native-reanimated', () => ({
  ...jest.requireActual('react-native-reanimated'),
  useAnimatedScrollHandler: (handlers: ScrollHandlers) => {
    mockScroll.current = handlers;
    return handlers;
  },
}));

const scrollHandlers = () => mockScroll.current;

const scrollAt = (x: number) => ({ contentOffset: { x } });

type Section = 'inquiry' | 'review' | 'quote';

const items = [
  { value: 'inquiry' as const, label: '문의', count: 2 },
  { value: 'review' as const, label: '리뷰', count: 1 },
  { value: 'quote' as const, label: '견적' },
];

function Pager({
  initial = 'inquiry',
  onChange,
  render: page = (value: Section) => <Text>{`page ${value}`}</Text>,
}: {
  initial?: Section;
  onChange?: (value: Section) => void;
  render?: (value: Section) => React.ReactNode;
}) {
  const [value, setValue] = useState<Section>(initial);
  return (
    <TabPager
      items={items}
      value={value}
      onValueChange={(next) => {
        onChange?.(next);
        setValue(next);
      }}
      renderPage={page}
    />
  );
}

describe('TabPager', () => {
  it('renders the current page and its neighbours only', async () => {
    const page = jest.fn((value: Section) => <Text>{`page ${value}`}</Text>);
    await render(<Pager render={page} />);
    expect(screen.getByText('page inquiry')).toBeTruthy();
    expect(
      screen.getByText('page review', { includeHiddenElements: true })
    ).toBeTruthy();
    expect(
      screen.queryByText('page quote', { includeHiddenElements: true })
    ).toBeNull();
    expect(page.mock.calls.map(([value]) => value).sort()).toEqual(
      expect.arrayContaining(['inquiry', 'review'])
    );
    expect(page.mock.calls.some(([value]) => value === 'quote')).toBe(false);
  });

  it('switches on tab press and keeps a visited page mounted', async () => {
    const onChange = jest.fn();
    await render(<Pager onChange={onChange} />);
    await fireEvent.press(screen.getByRole('tab', { name: /견적/ }));
    expect(onChange).toHaveBeenCalledWith('quote');
    expect(screen.getByText('page quote')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: /문의/ }));
    expect(
      screen.getByText('page quote', { includeHiddenElements: true })
    ).toBeTruthy();
    expect(screen.queryByText('page quote')).toBeNull();
    expect(
      screen.getByRole('tab', { name: /문의/ }).props.accessibilityState
    ).toEqual(expect.objectContaining({ selected: true }));
  });

  it('hides off-screen pages from assistive tech', async () => {
    await render(<Pager initial="review" />);
    expect(
      screen.getByTestId('tab-page-review').props.importantForAccessibility
    ).toBe('auto');
    expect(
      screen.getByTestId('tab-page-inquiry', { includeHiddenElements: true })
        .props.importantForAccessibility
    ).toBe('no-hide-descendants');
    expect(
      screen.getByTestId('tab-page-quote', { includeHiddenElements: true })
        .props.accessibilityElementsHidden
    ).toBe(true);
  });

  it('changes the tab only after the scroll comes to rest', async () => {
    const onChange = jest.fn();
    await render(<Pager onChange={onChange} />);
    const scroll = scrollHandlers();
    const span = screen.getByTestId('tab-page-inquiry').props.style.width;
    await act(() => {
      scroll.onBeginDrag!(scrollAt(0));
      scroll.onScroll!(scrollAt(span * 0.7));
      scroll.onEndDrag!(scrollAt(span * 0.7));
    });
    expect(onChange).not.toHaveBeenCalled();
    await act(() => scroll.onMomentumEnd!(scrollAt(span)));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('review');
  });

  it('stays on the tab when dragged past half and back', async () => {
    const onChange = jest.fn();
    await render(<Pager onChange={onChange} />);
    const scroll = scrollHandlers();
    const span = screen.getByTestId('tab-page-inquiry').props.style.width;
    await act(() => {
      scroll.onBeginDrag!(scrollAt(0));
      scroll.onScroll!(scrollAt(span * 0.6));
      scroll.onScroll!(scrollAt(span * 0.2));
      scroll.onEndDrag!(scrollAt(span * 0.2));
      scroll.onMomentumEnd!(scrollAt(0));
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps tab counts', async () => {
    await render(<Pager />);
    expect(screen.getByRole('tab', { name: /문의/ })).toHaveTextContent(/2/);
    expect(screen.getByRole('tab', { name: /리뷰/ })).toHaveTextContent(/1/);
  });
});

describe('CountTabs progress', () => {
  it('still selects by press when driven by a pager', async () => {
    const onValueChange = jest.fn();
    const progress = { value: 0 } as SharedValue<number>;
    await render(
      <CountTabs
        items={items}
        value="inquiry"
        onValueChange={onValueChange}
        progress={progress}
      />
    );
    await fireEvent.press(screen.getByRole('tab', { name: /리뷰/ }));
    expect(onValueChange).toHaveBeenCalledWith('review');
  });
});

describe('ColumnPager', () => {
  const rows = Array.from({ length: 9 }, (_, i) => ({
    id: `p${i}`,
    name: `상품 ${i + 1}`,
  }));

  it('stacks rows into columns of four', async () => {
    await render(
      <ColumnPager
        testID="columns"
        items={rows}
        keyOf={(row) => row.id}
        renderRow={(row) => <ListRow title={row.name} />}
      />
    );
    expect(screen.getByTestId('columns-column-0')).toHaveTextContent(
      /상품 1.*상품 4/
    );
    expect(screen.getByTestId('columns-column-2')).toHaveTextContent('상품 9');
    expect(screen.queryByTestId('columns-column-3')).toBeNull();
  });

  it('snaps by column and leaves the next column in view', async () => {
    await render(
      <ColumnPager
        testID="columns"
        items={rows}
        keyOf={(row) => row.id}
        renderRow={(row) => <ListRow title={row.name} />}
      />
    );
    const pager = screen.getByTestId('columns');
    const column = StyleSheet.flatten(
      screen.getByTestId('columns-column-0').props.style
    ).width as number;
    expect(pager.props.snapToInterval).toBeGreaterThan(column);
    expect(column).toBeLessThan(750);
  });

  it('does not scroll with a single column', async () => {
    await render(
      <ColumnPager
        testID="columns"
        items={rows.slice(0, 3)}
        keyOf={(row) => row.id}
        renderRow={(row) => <ListRow title={row.name} />}
      />
    );
    expect(screen.getByTestId('columns').props.scrollEnabled).toBe(false);
  });
});
