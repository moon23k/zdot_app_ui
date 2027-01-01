import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps, ReactNode } from 'react';
import { Animated, StyleSheet } from 'react-native';
import {
  Button,
  Field,
  FolderPlusGlyph,
  Group,
  ListRow,
  Sheet,
  SheetActionList,
  SheetDeleteRow,
  SheetOptions,
  SheetSave,
  SheetScroll,
} from '../index';

const noop = () => {};

const tree = async (children: ReactNode) => {
  const view = await render(
    <Sheet open onOpenChange={noop} title="시트" bottomInset={24}>
      {children}
    </Sheet>
  );
  const json = JSON.stringify(view.toJSON(), (_, value) =>
    typeof value === 'function' ? 'fn' : value
  );
  await view.unmount();
  return json;
};

const same = async (part: ReactNode, written: ReactNode) => {
  const [a, b] = [await tree(part), await tree(written)];
  expect(a).toContain('시트');
  expect(a).toBe(b);
};

describe('SheetSave', () => {
  const fields = [
    <Field key="a" label="이름" value="온기" />,
    <Field key="b" label="연락처" value="010" />,
  ];

  it('matches fields and a large button written in a Group', async () => {
    for (const state of [
      {},
      { disabled: true },
      { loading: true },
      { done: true },
    ])
      await same(
        <SheetSave primaryAction={{ label: '저장', onPress: noop, ...state }}>
          {fields}
        </SheetSave>,
        <Group>
          {fields}
          <Button size="lg" onPress={noop} {...state}>
            저장
          </Button>
        </Group>
      );
  });

  it('matches a lone button in a Group after a scroll', async () => {
    await same(
      <SheetSave primaryAction={{ label: '저장', onPress: noop }} />,
      <Group>
        <Button size="lg" onPress={noop}>
          저장
        </Button>
      </Group>
    );
  });

  it('puts the ghost second action beside the first at equal width', async () => {
    await render(
      <Sheet open onOpenChange={noop} title="시트" bottomInset={24}>
        <SheetSave
          primaryAction={{ label: '켜기', onPress: noop }}
          secondaryAction={{ label: '나중에', onPress: noop }}
        >
          {fields}
        </SheetSave>
      </Sheet>
    );
    const [left, right] = ['나중에', '켜기'].map(
      (name) => screen.getByRole('button', { name }).parent!
    );
    expect(left!.parent).toBe(right!.parent);
    expect(StyleSheet.flatten(left!.parent!.props.style).flexDirection).toBe(
      'row'
    );
    for (const half of [left!, right!]) {
      expect(StyleSheet.flatten(half.props.style).flex).toBe(1);
    }
  });

  it('draws a quiet first action as a secondary button', async () => {
    await same(
      <SheetSave
        primaryAction={{ label: '직접 요청', quiet: true, onPress: noop }}
      >
        {fields}
      </SheetSave>,
      <Group>
        {fields}
        <Button size="lg" variant="secondary" onPress={noop}>
          직접 요청
        </Button>
      </Group>
    );
  });

  it('adds only the Group wrapper to a button written directly', async () => {
    const button = (
      <Button size="lg" onPress={noop}>
        저장
      </Button>
    );
    const part = await tree(
      <SheetSave primaryAction={{ label: '저장', onPress: noop }} />
    );
    expect(part).not.toBe(await tree(button));
    expect(part).toBe(await tree(<Group>{button}</Group>));
  });

  it('reports the press', async () => {
    const onPress = jest.fn();
    await render(<SheetSave primaryAction={{ label: '저장', onPress }} />);
    await fireEvent.press(screen.getByRole('button', { name: '저장' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('Sheet primaryAction', () => {
  const sheet = async (
    props: Partial<ComponentProps<typeof Sheet>>,
    children?: ReactNode
  ) => {
    const view = await render(
      <Sheet open onOpenChange={noop} title="시트" bottomInset={24} {...props}>
        {children}
      </Sheet>
    );
    const json = JSON.stringify(view.toJSON(), (_, value) =>
      typeof value === 'function' ? 'fn' : value
    );
    await view.unmount();
    return json;
  };
  const primaryAction = { label: '저장', onPress: noop };
  const secondaryAction = { label: '나중에', onPress: noop };
  const field = <Field label="이름" value="온기" />;

  it('matches a sheet whose only child is SheetSave', async () => {
    for (const bleed of [false, true]) {
      expect(await sheet({ primaryAction, bleed }, field)).toBe(
        await sheet(
          { bleed },
          <SheetSave primaryAction={primaryAction}>{field}</SheetSave>
        )
      );
      expect(
        await sheet({ primaryAction, secondaryAction, bleed }, field)
      ).toBe(
        await sheet(
          { bleed },
          <SheetSave
            primaryAction={primaryAction}
            secondaryAction={secondaryAction}
          >
            {field}
          </SheetSave>
        )
      );
    }
    expect(await sheet({ primaryAction })).toBe(
      await sheet({}, <SheetSave primaryAction={primaryAction} />)
    );
  });

  it('reports the press', async () => {
    const onPress = jest.fn();
    await render(
      <Sheet
        open
        onOpenChange={noop}
        primaryAction={{ label: '저장', onPress }}
      />
    );
    await fireEvent.press(screen.getByRole('button', { name: '저장' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('SheetOptions', () => {
  it('shows the value text beside the check mark and on the other rows', async () => {
    await render(
      <SheetOptions
        items={[
          { value: 'a', label: '첫째', valueText: '3개' },
          { value: 'b', label: '둘째', valueText: '5개' },
        ]}
        value="a"
        onValueChange={noop}
      />
    );
    expect(screen.getByText('3개')).toBeTruthy();
    expect(screen.getByText('5개')).toBeTruthy();
  });
});

describe('SheetDeleteRow', () => {
  it('matches the danger row in a Group and directly in a sheet', async () => {
    const row = <ListRow title="삭제" tone="danger" onPress={noop} />;
    await same(<SheetDeleteRow onPress={noop} />, row);
    await same(
      <Group>
        <SheetDeleteRow onPress={noop} />
      </Group>,
      <Group>{row}</Group>
    );
  });

  it('keeps another label and the disabled state', async () => {
    await same(
      <SheetDeleteRow label="회차 취소" disabled onPress={noop} />,
      <ListRow title="회차 취소" tone="danger" disabled onPress={noop} />
    );
  });
});

describe('SheetScroll', () => {
  const at = (y: number, time: number) => ({
    touchHistory: {
      touchBank: [
        {
          touchActive: true,
          currentPageX: 0,
          currentPageY: y,
          currentTimeStamp: time,
          previousPageX: 0,
          previousPageY: 0,
          previousTimeStamp: 0,
        },
      ],
      numberActiveTouches: 1,
      indexOfSingleActiveTouch: 0,
      mostRecentTimeStamp: time,
    },
    nativeEvent: { touches: [{}] },
  });

  const open = async () => {
    const onOpenChange = jest.fn();
    const onScroll = jest.fn();
    await render(
      <Sheet open onOpenChange={onOpenChange} title="시트" bottomInset={24}>
        <SheetScroll onScroll={onScroll} scrollEventThrottle={200}>
          <ListRow title="상품" testID="row" />
        </SheetScroll>
      </Sheet>
    );
    const above = (prop: string) => {
      let node = screen.getByTestId('row').parent;
      while (node && !node.props[prop]) node = node.parent;
      return node!;
    };
    return {
      area: above('onMoveShouldSetResponderCapture'),
      list: above('onScrollEndDrag'),
      onOpenChange,
      onScroll,
    };
  };

  const claim = (
    area: { props: Record<string, any> },
    y: number,
    touch: object = { target: null, currentTarget: null }
  ) => {
    area.props.onStartShouldSetResponderCapture(at(0, 1));
    area.props.onTouchStart(touch);
    return area.props.onMoveShouldSetResponderCapture(at(y, 100));
  };

  const drag = async (area: { props: Record<string, any> }, y: number) => {
    expect(claim(area, 20)).toBe(true);
    await act(() => area.props.onResponderGrant(at(20, 100)));
    await act(() => area.props.onResponderMove(at(y, 1000)));
    await act(() => area.props.onResponderRelease(at(y, 1000)));
  };

  it('moves the sheet when dragged down from the top', async () => {
    const setValue = jest.spyOn(Animated.Value.prototype, 'setValue');
    const { area, onOpenChange } = await open();
    expect(claim(area, -20)).toBe(false);
    await drag(area, 60);
    expect(setValue).toHaveBeenCalledWith(60);
    expect(onOpenChange).not.toHaveBeenCalled();
    await drag(area, 120);
    expect(setValue).toHaveBeenCalledWith(120);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    setValue.mockRestore();
  });

  it('leaves the drag to the list while it is scrolled', async () => {
    const { area, list, onScroll } = await open();
    await fireEvent.scroll(list, {
      nativeEvent: { contentOffset: { x: 0, y: 40 } },
    });
    expect(onScroll).toHaveBeenCalledTimes(1);
    expect(claim(area, 20)).toBe(false);
  });

  it('bounces again once it leaves the top', async () => {
    await open();
    const list = () => {
      let node = screen.getByTestId('row').parent;
      while (node && !('bounces' in node.props)) node = node.parent;
      return node!;
    };
    const at0 = { nativeEvent: { contentOffset: { x: 0, y: 0 } } };
    expect(list().props.bounces).toBe(false);
    expect(list().props.overScrollMode).toBeUndefined();
    await fireEvent.scroll(list(), {
      nativeEvent: { contentOffset: { x: 0, y: 40 } },
    });
    expect(list().props.bounces).toBe(true);
    await fireEvent(list(), 'momentumScrollEnd', at0);
    expect(list().props.bounces).toBe(false);
  });

  it('leaves the drag to a scroller inside the list', async () => {
    const { area } = await open();
    const root = {};
    const outer = { tagName: 'RN:ScrollView', parentElement: root };
    const wheel = { tagName: 'RN:ScrollView', parentElement: outer };
    expect(claim(area, 20, { target: wheel, currentTarget: root })).toBe(false);
    expect(claim(area, 20, { target: outer, currentTarget: root })).toBe(true);
  });
});

describe('SheetActionList', () => {
  it('matches rows written directly in a sheet and skips empty items', async () => {
    await same(
      <SheetActionList
        items={[
          false,
          {
            label: '수수료 받기',
            value: '5,000원',
            valueTone: 'muted',
            onPress: noop,
          },
          null,
          { label: '새 앨범', leading: FolderPlusGlyph, onPress: noop },
          { label: '여름', image: null, disabled: true, onPress: noop },
        ]}
      />,
      <>
        <ListRow
          title="수수료 받기"
          value="5,000원"
          valueTone="muted"
          end="none"
          onPress={noop}
        />
        <ListRow
          title="새 앨범"
          leading={FolderPlusGlyph}
          end="none"
          onPress={noop}
        />
        <ListRow title="여름" image={null} disabled end="none" onPress={noop} />
      </>
    );
  });

  it('reports the pressed row', async () => {
    const onPress = jest.fn();
    await render(<SheetActionList items={[{ label: '다시 시도', onPress }]} />);
    await fireEvent.press(screen.getByRole('button', { name: '다시 시도' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
