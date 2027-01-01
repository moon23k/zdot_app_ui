import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import {
  DetailTemplate,
  FormTemplate,
  Group,
  ListRow,
  ListSection,
  ListTemplate,
  ResultTemplate,
  ScrollScope,
  StepScreen,
  SystemTemplate,
  KitTemplate,
  PhotoMosaic,
  TabPager,
  useScrollEdge,
} from '../index';

const mockOffset = { value: 0 };

jest.mock('react-native-reanimated', () => ({
  ...jest.requireActual('react-native-reanimated'),
  __esModule: true,
  default: {
    ...jest.requireActual('react-native-reanimated').default,
    ScrollView: (props: { refreshControl?: unknown }) =>
      jest
        .requireActual('react')
        .createElement(
          jest.requireActual('react-native-reanimated').default.ScrollView,
          { ...props, key: props.refreshControl ? 'wrapped' : 'bare' }
        ),
  },
  useScrollOffset: () => mockOffset,
  useSharedValue: (init: unknown) =>
    jest.requireActual('react').useRef({ value: init }).current,
}));

const rows = [
  { id: '1', title: '머그컵 2개' },
  { id: '2', title: '원목 트레이' },
];

function List(
  props: Partial<Parameters<typeof ListTemplate<(typeof rows)[number]>>[0]>
) {
  return (
    <ListTemplate
      data={rows}
      keyExtractor={(row) => row.id}
      renderItem={({ item }) => <ListRow title={item.title} />}
      empty={{ title: '발송할 주문이 없어요' }}
      {...props}
    />
  );
}

describe('ListTemplate', () => {
  it('renders rows when ready', async () => {
    await render(<List />);
    expect(screen.getByText('머그컵 2개')).toBeTruthy();
    expect(screen.queryByText('발송할 주문이 없어요')).toBeNull();
  });

  it('shows the empty state and its action when there is no data', async () => {
    const onPress = jest.fn();
    await render(
      <List
        data={[]}
        empty={{
          title: '발송할 주문이 없어요',
          action: { label: '상품 등록하기', onPress },
        }}
      />
    );
    await fireEvent.press(screen.getByText('상품 등록하기'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('draws only the title when there is no data', async () => {
    const page = (title?: string) => (
      <List
        data={[]}
        empty={title ? { title } : undefined}
        renderSkeleton={(i) => <Text>{`틀 ${i}`}</Text>}
      />
    );
    const view = await render(page('발송할 주문이 없어요'));
    expect(screen.getByText('발송할 주문이 없어요')).toBeTruthy();
    expect(
      screen.queryByText('틀 0', { includeHiddenElements: true })
    ).toBeNull();
    await view.rerender(page());
    expect(screen.queryByText('발송할 주문이 없어요')).toBeNull();
    expect(
      screen.queryByText('틀 0', { includeHiddenElements: true })
    ).toBeNull();
  });

  it('draws the add slot instead of the title and action', async () => {
    const onAdd = jest.fn();
    await render(
      <List
        data={[]}
        filters={<Text>전체</Text>}
        empty={{
          title: '발송할 주문이 없어요',
          action: { label: '상품 등록하기', onPress: jest.fn() },
          add: { label: '상품 추가', onAdd, count: 1 },
        }}
      />
    );
    expect(screen.getByText('전체')).toBeTruthy();
    expect(screen.queryByText('발송할 주문이 없어요')).toBeNull();
    expect(screen.queryByText('상품 등록하기')).toBeNull();
    expect(
      screen.getAllByTestId('empty-slots-empty', {
        includeHiddenElements: true,
      })
    ).toHaveLength(1);
    await fireEvent.press(screen.getByRole('button', { name: '상품 추가' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('draws a custom empty view instead of the title', async () => {
    await render(
      <ListTemplate
        keyExtractor={(item: string) => item}
        renderItem={() => null}
        data={[]}
        empty={{ title: '기본 제목' }}
        renderEmpty={() => <Text>직접 그린 화면</Text>}
      />
    );
    expect(screen.getByText('직접 그린 화면')).toBeTruthy();
    expect(screen.queryByText('기본 제목')).toBeNull();
  });

  it('hides rows while loading', async () => {
    await render(<List status="loading" />);
    expect(screen.queryByText('머그컵 2개')).toBeNull();
  });

  it('shows the error state and retries', async () => {
    const onRetry = jest.fn();
    await render(
      <List status="error" error={{ title: '불러오지 못했어요', onRetry }} />
    );
    expect(screen.queryByText('머그컵 2개')).toBeNull();
    await fireEvent.press(screen.getByText('다시 시도'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('keeps pinned rows above the list', async () => {
    await render(<List pinned={<ListRow title="오늘 발송 마감" />} />);
    expect(screen.getByText('오늘 발송 마감')).toBeTruthy();
  });

  it('brings only the filter row back on reverse scroll', async () => {
    const page = () => (
      <ScrollScope scrollKey="orders">
        <List
          fill="background"
          intro={<Text>신규 주문</Text>}
          filters={<Text>발송 대기</Text>}
          pinned={<ListRow title="오늘 발송 마감" />}
        />
      </ScrollScope>
    );
    const view = await render(page());
    const row = within(screen.getByTestId('list-row'));
    expect(row.getByText('발송 대기')).toBeTruthy();
    expect(row.queryByText('신규 주문')).toBeNull();
    expect(row.queryByText('오늘 발송 마감')).toBeNull();
    expect(
      within(screen.getByTestId('list-intro')).getByText('신규 주문')
    ).toBeTruthy();
    expect(screen.getAllByText('신규 주문')).toHaveLength(1);
    expect(screen.getAllByText('오늘 발송 마감')).toHaveLength(1);
    await fireEvent(screen.getByTestId('list-row'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 200, width: 360, height: 60 } },
    });
    const scroll = async (y: number) => {
      mockOffset.value = y;
      await fireEvent.scroll(screen.getByText('머그컵 2개'), {
        nativeEvent: {
          contentOffset: { x: 0, y },
          contentSize: { width: 360, height: 2000 },
          layoutMeasurement: { width: 360, height: 600 },
        },
      });
      await view.rerender(page());
      const { transform } = StyleSheet.flatten(
        screen.getByTestId('list-row').props.style
      );
      return 200 + transform[0].translateY;
    };
    expect(await scroll(400)).toBe(340);
    expect(await scroll(300)).toBe(296);
    expect(await scroll(500)).toBe(440);
    expect(await scroll(100)).toBe(200);
    expect(await scroll(0)).toBe(200);
  });

  it('starts over at the top when the scroll view is replaced', async () => {
    const edge = { atTop: true };
    function Probe() {
      edge.atTop = useScrollEdge().atTop;
      return null;
    }
    const page = (onRefresh?: () => void) => (
      <ScrollScope scrollKey="orders">
        <Probe />
        <List filters={<Text>발송 대기</Text>} onRefresh={onRefresh} />
      </ScrollScope>
    );
    const view = await render(page());
    const shift = () =>
      StyleSheet.flatten(screen.getByTestId('list-row').props.style)
        .transform[0].translateY;
    mockOffset.value = 400;
    await fireEvent.scroll(screen.getByText('머그컵 2개'), {
      nativeEvent: {
        contentOffset: { x: 0, y: 400 },
        contentSize: { width: 360, height: 2000 },
        layoutMeasurement: { width: 360, height: 600 },
      },
    });
    await view.rerender(page());
    expect(edge.atTop).toBe(false);
    expect(shift()).toBeGreaterThan(0);
    await view.rerender(page(() => {}));
    await view.rerender(page(() => {}));
    expect(edge.atTop).toBe(true);
    expect(shift()).toBe(0);
  });

  it('reports only the page on screen in a pager', async () => {
    const edge = { atTop: true };
    function Probe() {
      edge.atTop = useScrollEdge().atTop;
      return null;
    }
    const page = (value: 'a' | 'b') => (
      <ScrollScope scrollKey="desk">
        <Probe />
        <TabPager
          items={[
            { value: 'a', label: '문의' },
            { value: 'b', label: '리뷰' },
          ]}
          value={value}
          onValueChange={() => {}}
          renderPage={(name) => (
            <List data={[{ id: name, title: `${name} 목록` }]} />
          )}
        />
      </ScrollScope>
    );
    const view = await render(page('a'));
    await fireEvent.scroll(
      screen.getByText('b 목록', { includeHiddenElements: true }),
      {
        nativeEvent: {
          contentOffset: { x: 0, y: 400 },
          contentSize: { width: 360, height: 2000 },
          layoutMeasurement: { width: 360, height: 600 },
        },
      }
    );
    expect(edge.atTop).toBe(true);
    await view.rerender(page('b'));
    expect(edge.atTop).toBe(false);
    await view.rerender(page('a'));
    expect(edge.atTop).toBe(true);
  });

  it('keeps the intro in the list without a filter row or a scope', async () => {
    const view = await render(
      <ScrollScope scrollKey="orders">
        <List intro={<Text>신규 주문</Text>} />
      </ScrollScope>
    );
    expect(screen.getAllByText('신규 주문')).toHaveLength(1);
    expect(screen.queryByTestId('list-row')).toBeNull();
    await view.rerender(
      <List intro={<Text>신규 주문</Text>} filters={<Text>발송 대기</Text>} />
    );
    expect(screen.getAllByText('신규 주문')).toHaveLength(1);
    expect(screen.getAllByText('발송 대기')).toHaveLength(1);
    expect(screen.queryByTestId('list-row')).toBeNull();
  });

  it('leaves pinned rows alone without a filter row', async () => {
    await render(
      <ScrollScope scrollKey="orders">
        <List pinned={<ListRow title="오늘 발송 마감" />} />
      </ScrollScope>
    );
    expect(screen.getByText('오늘 발송 마감')).toBeTruthy();
    expect(screen.queryByTestId('list-row')).toBeNull();
  });

  it('holds the wide floating action while it is loading', async () => {
    const onPress = jest.fn();
    const view = await render(
      <List
        floatingAction={{ label: '2건 모두 발주 확인', wide: true, onPress }}
      />
    );
    await fireEvent.press(screen.getByLabelText('2건 모두 발주 확인'));
    expect(onPress).toHaveBeenCalledTimes(1);
    await view.rerender(
      <List
        floatingAction={{
          label: '2건 모두 발주 확인',
          wide: true,
          loading: true,
          onPress,
        }}
      />
    );
    const fab = screen.getByLabelText('2건 모두 발주 확인');
    expect(fab).toBeBusy();
    await fireEvent.press(fab);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('ResultTemplate', () => {
  const previews = ['1안', '2안', '3안'].map((label) => ({
    key: label,
    label,
    render: () => <Text>{`${label} 사이트`}</Text>,
  }));

  it('opens the full preview of the pressed result and builds from it', async () => {
    const onIndexChange = jest.fn();
    const onBuild = jest.fn();
    await render(
      <ResultTemplate
        previews={previews}
        index={1}
        onIndexChange={onIndexChange}
        primaryAction={{ label: '이 디자인으로 만들기', onPress: onBuild }}
      />
    );
    expect(screen.queryByText('크게 보기')).toBeNull();
    await fireEvent.press(screen.getByLabelText('2안 크게 보기'));
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(screen.queryByText('2안 · 2 / 3')).toBeNull();
    expect(screen.getByLabelText('2안 · 2 / 3')).toBeTruthy();
    expect(screen.getByLabelText('닫기')).toBeTruthy();
    const builds = screen.getAllByText('이 디자인으로 만들기');
    await fireEvent.press(builds[builds.length - 1]!);
    expect(onBuild).toHaveBeenCalledTimes(1);
  });

  it('shows progress instead of results with the action the caller gives', async () => {
    const onRetry = jest.fn();
    const view = await render(
      <ResultTemplate
        previews={previews}
        index={0}
        onIndexChange={() => {}}
        progress={<Text>문구 쓰기</Text>}
      />
    );
    expect(screen.getByText('문구 쓰기')).toBeTruthy();
    expect(screen.queryByText('1안 사이트')).toBeNull();
    expect(screen.queryByText('다시 만들기')).toBeNull();
    await view.rerender(
      <ResultTemplate
        previews={previews}
        index={0}
        onIndexChange={() => {}}
        progress={<Text>문구 쓰기</Text>}
        primaryAction={{ label: '다시 만들기', onPress: onRetry }}
      />
    );
    await fireEvent.press(screen.getByText('다시 만들기'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders cards and the full preview in their own mode', async () => {
    await render(
      <ResultTemplate
        previews={[
          { key: 'a', label: '1안', render: (mode) => <Text>{mode}</Text> },
        ]}
        index={0}
        onIndexChange={() => {}}
      />
    );
    expect(screen.getByText('card')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('1안 크게 보기'));
    expect(screen.getByText('full')).toBeTruthy();
  });
});

describe('DetailTemplate · FormTemplate', () => {
  it('shows the notice and sections with the primary action', async () => {
    const onPress = jest.fn();
    await render(
      <DetailTemplate
        notice={{ reason: 'money', text: '17:00까지 입금이 없으면 취소돼요' }}
        primaryAction={{ label: '송장 입력', onPress }}
      >
        <ListSection inset={false} title="상품">
          <ListRow title="원목 트레이" />
        </ListSection>
      </DetailTemplate>
    );
    expect(screen.getByText('17:00까지 입금이 없으면 취소돼요')).toBeTruthy();
    expect(screen.getByText('상품')).toBeTruthy();
    await fireEvent.press(screen.getByText('송장 입력'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not save while the save action is disabled', async () => {
    const onSave = jest.fn();
    await render(
      <FormTemplate
        saveAction={{ label: '저장', onPress: onSave, disabled: true }}
      >
        <ListRow title="택배" />
      </FormTemplate>
    );
    await fireEvent.press(screen.getByText('저장'));
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe('SystemTemplate', () => {
  it('announces the title as a header and runs the action', async () => {
    const onPress = jest.fn();
    await render(
      <SystemTemplate
        title="새 버전으로 업데이트해 주세요"
        notice={{ reason: 'error', text: '연결이 끊겼어요' }}
        primaryAction={{ label: '업데이트', onPress }}
      />
    );
    expect(screen.getByRole('header')).toBeTruthy();
    expect(screen.getByText('연결이 끊겼어요')).toBeTruthy();
    await fireEvent.press(screen.getByText('업데이트'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('leaves out the header when there is no title', async () => {
    await render(<SystemTemplate asset={<Text>진행</Text>} />);
    expect(screen.queryByRole('header')).toBeNull();
  });
});

describe('PhotoMosaic', () => {
  const layout = { nativeEvent: { layout: { width: 300, height: 0 } } };
  const cells = async (images: string[]) => {
    const view = await render(<PhotoMosaic images={images} />);
    await fireEvent(screen.root!, 'layout', layout);
    const n =
      JSON.stringify(screen.toJSON()).split('"aspectRatio":').length - 1;
    await view.unmount();
    return n;
  };

  it('shows only as many cells as there are photos up to three', async () => {
    expect(await cells([])).toBe(1);
    expect(await cells(['p1'])).toBe(1);
    expect(await cells(['p1', 'p2'])).toBe(2);
    expect(await cells(['p1', 'p2', 'p3', 'p4'])).toBe(3);
  });

  it('counts the hidden photos on the last cell', async () => {
    await render(<PhotoMosaic images={['p1', 'p2', 'p3', 'p4', 'p5']} />);
    await fireEvent(screen.root!, 'layout', layout);
    expect(screen.getByText('+2')).toBeTruthy();
  });
});

describe('StepScreen', () => {
  it('shows the step count in the header instead of a bar', async () => {
    await render(<StepScreen title="어떤 업종인가요?" total={3} current={0} />);
    const count = screen.getByRole('progressbar');
    expect(count.props.accessibilityLabel).toBe('3단계 중 1단계');
    expect(screen.getByText('1')).toBeTruthy();
  });

  it('docks the chosen item beside the action once something is chosen', async () => {
    const onPress = jest.fn();
    const action = { label: '다음', onPress };
    const view = await render(
      <StepScreen
        title="어떤 업종인가요?"
        floatingAction
        chosen={null}
        primaryAction={{ ...action, disabled: true }}
      />
    );
    expect(screen.queryByText('베이커리')).toBeNull();
    expect(screen.getAllByRole('button', { name: '다음' })).toHaveLength(1);
    await view.rerender(
      <StepScreen
        title="어떤 업종인가요?"
        floatingAction
        chosen={{ label: '베이커리' }}
        primaryAction={action}
      />
    );
    expect(screen.getByText('베이커리')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '다음' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows a notice above the action only when given', async () => {
    const view = await render(
      <StepScreen
        title="사이트 만드는 중"
        primaryAction={{ label: '다시 만들기', onPress: () => {} }}
      />
    );
    expect(screen.queryByText('쓴 크레딧은 돌려드려요')).toBeNull();
    await view.rerender(
      <StepScreen
        title="사이트 만드는 중"
        notice={{ reason: 'money', text: '쓴 크레딧은 돌려드려요' }}
        primaryAction={{ label: '다시 만들기', onPress: () => {} }}
      />
    );
    expect(screen.getByText('쓴 크레딧은 돌려드려요')).toBeTruthy();
  });
});

describe('Group', () => {
  it('labels its content as a header with an optional aside', async () => {
    await render(
      <Group title="분위기" aside="선택">
        <Text>포근한</Text>
      </Group>
    );
    expect(screen.getByRole('header')).toBeTruthy();
    expect(screen.getByText('선택')).toBeTruthy();
    expect(screen.getByText('포근한')).toBeTruthy();
  });
});

describe('KitTemplate', () => {
  const pages = (['color', 'logo', 'font'] as const).map((key, i) => ({
    key,
    label: ['컬러', '로고', '폰트'][i]!,
    render: () => <Text>{`${key} 본문`}</Text>,
  }));

  it('selects a tab on press and keeps the action', async () => {
    const onPress = jest.fn();
    await render(
      <KitTemplate
        pages={pages}
        tint="#294C74"
        primaryAction={{ label: '디자인 고르기', onPress }}
      />
    );
    expect(
      screen.getByLabelText('컬러').props.accessibilityState
    ).toMatchObject({
      selected: true,
    });
    await fireEvent.press(screen.getByLabelText('폰트'));
    expect(
      screen.getByLabelText('폰트').props.accessibilityState
    ).toMatchObject({
      selected: true,
    });
    await fireEvent.press(screen.getByText('디자인 고르기'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
