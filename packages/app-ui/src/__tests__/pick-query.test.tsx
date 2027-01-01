import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import {
  FillField,
  ItemState,
  PickField,
  QueryState,
  SegmentedControl,
  Text,
  defaultThemes,
  useLoadStatus,
  type QuerySource,
} from '../index';
import { MobileGlyph, MonitorGlyph } from '../internal/glyphs';

type Row = { id: string; name: string };

const source = (over: Partial<QuerySource<Row[]>>): QuerySource<Row[]> => ({
  data: undefined,
  isError: false,
  isPlaceholderData: false,
  error: null,
  refetch: () => {},
  ...over,
});

const rows: Row[] = [
  { id: 'mug', name: '머그' },
  { id: 'plate', name: '접시' },
];

const names = (data: Row[]) =>
  data.map((row) => <Text key={row.id}>{row.name}</Text>);

describe('FillField', () => {
  it('draws the editing edge in the primary colour', async () => {
    await render(
      <FillField editing label="용량" value="350ml" onChangeText={() => {}} />
    );
    const colors: unknown[] = [];
    for (
      let node = screen.getByLabelText('용량').parent;
      node;
      node = node.parent
    ) {
      colors.push(StyleSheet.flatten(node.props.style)?.borderColor);
    }
    expect(colors).toContain(defaultThemes.light.colors.primary);
    expect(colors).not.toContain(defaultThemes.light.colors.title);
  });
});

describe('QueryState', () => {
  it('shows content once data is there', async () => {
    await render(
      <QueryState query={source({ data: rows })}>{names}</QueryState>
    );
    expect(screen.getByText('머그')).toBeTruthy();
  });

  it('holds content back while loading', async () => {
    const children = jest.fn(names);
    await render(<QueryState query={source({})}>{children}</QueryState>);
    expect(children).not.toHaveBeenCalled();
    expect(screen.queryByText('불러오지 못했어요')).toBeNull();
  });

  it('offers a retry on failure and lets the caller word the error', async () => {
    const refetch = jest.fn();
    const query = source({ isError: true, error: 'offline', refetch });
    const view = await render(<QueryState query={query}>{names}</QueryState>);
    expect(screen.getByText('불러오지 못했어요')).toBeTruthy();
    await fireEvent.press(screen.getByText('다시 시도'));
    expect(refetch).toHaveBeenCalledTimes(1);
    await view.rerender(
      <QueryState
        query={query}
        failText="실패"
        errorText={(error, fallback) => `${String(error)} ${fallback}`}
      >
        {names}
      </QueryState>
    );
    expect(screen.getByText('offline 실패')).toBeTruthy();
  });

  it('draws only the title when the caller says it is empty', async () => {
    const page = (data?: Row[]) => (
      <QueryState
        query={source({ data })}
        empty={{ title: '카테고리가 없어요' }}
        skeleton={<Text>틀</Text>}
      >
        {names}
      </QueryState>
    );
    const view = await render(page());
    expect(screen.queryByText('카테고리가 없어요')).toBeNull();
    await view.unmount();
    await render(page([]));
    expect(screen.getByText('카테고리가 없어요')).toBeTruthy();
    expect(
      screen.queryByText('틀', { includeHiddenElements: true })
    ).toBeNull();
  });

  it('draws the add slot instead of the title when add is given', async () => {
    const onAdd = jest.fn();
    const page = (data?: Row[]) => (
      <QueryState
        query={source({ data })}
        empty={{
          title: '카테고리가 없어요',
          add: { label: '카테고리 추가', onAdd },
        }}
      >
        {names}
      </QueryState>
    );
    const view = await render(page());
    expect(screen.queryByText('카테고리 추가')).toBeNull();
    await view.unmount();
    await render(page([]));
    expect(screen.queryByText('카테고리가 없어요')).toBeNull();
    await fireEvent.press(
      screen.getByRole('button', { name: '카테고리 추가' })
    );
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('keeps earlier data until the keep time runs out', async () => {
    jest.useFakeTimers();
    const { result } = await renderHook(() =>
      useLoadStatus({ data: rows, isError: false, isPlaceholderData: true })
    );
    expect(result.current).toBe('ready');
    await act(async () => {
      jest.advanceTimersByTime(defaultThemes.light.motion.loading.keep);
    });
    expect(result.current).toBe('loading');
    jest.useRealTimers();
  });
});

describe('ItemState', () => {
  it('finds the row and passes null when there is none', async () => {
    const query = source({ data: rows });
    const body = (row: Row | null) => <Text>{row?.name ?? '새로'}</Text>;
    const view = await render(
      <ItemState query={query} id="plate">
        {body}
      </ItemState>
    );
    expect(screen.getByText('접시')).toBeTruthy();
    await view.rerender(
      <ItemState query={query} id="gone">
        {body}
      </ItemState>
    );
    expect(screen.getByText('새로')).toBeTruthy();
    await view.rerender(
      <ItemState query={source({})} id={null}>
        {body}
      </ItemState>
    );
    expect(screen.getByText('새로')).toBeTruthy();
  });
});

describe('PickField', () => {
  it('opens on press and never brings up the keyboard', async () => {
    const open = jest.fn();
    await render(<PickField label="카테고리" value="머그컵" onPress={open} />);
    const input = screen.getByDisplayValue('머그컵');
    expect(input.props.showSoftInputOnFocus).toBe(false);
    await fireEvent(input, 'pressIn');
    await fireEvent.press(screen.getByLabelText('카테고리 선택'));
    expect(open).toHaveBeenCalledTimes(2);
  });

  it('has nothing to open when read only', async () => {
    const open = jest.fn();
    await render(
      <PickField label="카테고리" value="머그컵" readOnly onPress={open} />
    );
    expect(screen.queryByLabelText('카테고리 선택')).toBeNull();
    expect(open).not.toHaveBeenCalled();
  });
});

describe('SegmentedControl pill', () => {
  const items = [
    { value: 'web', label: '웹', icon: MonitorGlyph, note: '4개' },
    { value: 'mobile', label: '모바일', icon: MobileGlyph },
  ] as const;

  it('shows notes, names on hold and changes only to another item', async () => {
    const change = jest.fn();
    await render(
      <SegmentedControl
        variant="pill"
        items={items}
        value="web"
        onValueChange={change}
      />
    );
    expect(screen.getByText('4개')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('웹 4개'));
    expect(change).not.toHaveBeenCalled();
    await fireEvent(screen.getByLabelText('모바일'), 'longPress');
    expect(screen.getByText('모바일')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('모바일'));
    expect(change).toHaveBeenCalledWith('mobile');
  });

  it('leaves the default look alone', async () => {
    const both = [
      { value: 'a', label: '배치' },
      { value: 'b', label: '배경' },
    ] as const;
    const plain = await render(
      <SegmentedControl items={both} value="a" onValueChange={() => {}} />
    );
    const before = JSON.stringify(plain.toJSON());
    await plain.unmount();
    const bar = await render(
      <SegmentedControl
        variant="bar"
        items={both}
        value="a"
        onValueChange={() => {}}
      />
    );
    expect(JSON.stringify(bar.toJSON())).toBe(before);
  });
});
