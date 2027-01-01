import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import {
  BottomBar,
  CardBlock,
  DashboardTemplate,
  FormCard,
  Group,
  ListSection,
  Settle,
  Text,
  HeaderIcon,
  FolderPlusGlyph,
  NavHeader,
  NoticeTemplate,
  Sheet,
  SheetSave,
  StatStrip,
  StepScreen,
  ValueTiles,
} from '../index';
import { tokens } from '../theme/tokens';

const TOUCH = tokens.minTouchSize;
const noop = () => {};

type Node = {
  props: { style?: ViewStyle; onLayout?: unknown };
  parent: Node | null;
  children: (Node | string)[];
};

const flat = (node: unknown) =>
  StyleSheet.flatten((node as Node).props.style) as ViewStyle & {
    textAlign?: string;
  };

const up = (node: unknown) => (node as Node).parent!;

const button = (name: string) => screen.getByRole('button', { name });

const line = (node: unknown): Node[] =>
  node ? [node as Node, ...line((node as Node).parent)] : [];

const pairOf = (first: string, second: string) => {
  const mains = line(button(first));
  const quiets = line(button(second));
  const row = mains.find((node) => quiets.includes(node))!;
  return {
    main: mains[mains.indexOf(row) - 1]!,
    quiet: quiets[quiets.indexOf(row) - 1]!,
    row,
  };
};

const layout = (node: unknown, width: number) =>
  fireEvent(node as never, 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width, height: 52 } },
  });

const names = () =>
  screen.getAllByRole('button').map((node) => node.props.accessibilityLabel);

describe('two actions', () => {
  const pair = {
    primaryAction: { label: '저장', onPress: noop },
    secondaryAction: { label: '나중에', onPress: noop },
  };
  const places: [string, ReactElement][] = [
    ['bottom bar', <BottomBar key="bar" {...pair} />],
    [
      'sheet',
      <Sheet key="sheet" open onOpenChange={noop} title="시트">
        <SheetSave {...pair}>{null}</SheetSave>
      </Sheet>,
    ],
    ['step screen', <StepScreen key="step" title="단계" {...pair} />],
    ['notice', <NoticeTemplate key="notice" title="안내" {...pair} />],
  ];

  it.each(places)('sit side by side 1:1 in a %s', async (_, place) => {
    await render(place);
    const { main, quiet, row } = pairOf('저장', '나중에');
    expect(flat(row).flexDirection).toBe('row');
    expect(flat(main).flex).toBe(1);
    expect(flat(quiet).flex).toBe(1);
    expect(row.children.indexOf(quiet)).toBeLessThan(
      row.children.indexOf(main)
    );
  });

  it.each(places)(
    'stack with the primary on top in a %s when a label is too long',
    async (_, place) => {
      await render(place);
      const { row } = pairOf('저장', '나중에');
      const ghosts = row.children.slice(2);
      expect(ghosts).toHaveLength(2);
      await layout(row, 300);
      await layout(ghosts[0], 100);
      await layout(ghosts[1], 100);
      expect(flat(pairOf('저장', '나중에').row).flexDirection).toBe('row');
      await layout(ghosts[1], 200);
      const next = pairOf('저장', '나중에');
      expect(flat(next.row).flexDirection).toBeUndefined();
      expect(flat(next.main)?.flex).toBeUndefined();
      expect(next.row.children.indexOf(next.main)).toBeLessThan(
        next.row.children.indexOf(next.quiet)
      );
    }
  );

  it('keeps a single action without a pair measure', async () => {
    await render(<BottomBar primaryAction={pair.primaryAction} />);
    expect(names()).toHaveLength(1);
    expect(up(button('저장')).parent!.children).toHaveLength(1);
  });
});

describe('NavHeader', () => {
  it('lets a long title yield to two right icons', async () => {
    await render(
      <NavHeader
        title="아주 긴 제목이 들어와서 오른쪽 아이콘 두 개와 만나는 화면"
        leading="back"
        onLeadingPress={noop}
        right={
          <>
            <HeaderIcon icon={FolderPlusGlyph} label="하나" onPress={noop} />
            <HeaderIcon icon={FolderPlusGlyph} label="둘" onPress={noop} />
          </>
        }
      />
    );
    const title = screen.getByRole('header');
    expect(title.props.numberOfLines).toBe(1);
    expect(flat(up(title)).flexShrink).toBe(1);
    const icons = up(button('둘'));
    expect(flat(up(icons)).minWidth).toBe(TOUCH * 2);
    expect(flat(up(button('뒤로'))).minWidth).toBe(TOUCH * 2);
    await layout(icons, 120);
    expect(flat(up(up(button('둘')))).minWidth).toBe(120);
    expect(flat(up(button('뒤로'))).minWidth).toBe(120);
  });
});

describe('StatStrip', () => {
  it('says so when a fifth item does not fit', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(noop);
    await render(
      <StatStrip
        items={['가', '나', '다', '라', '마'].map((label) => ({
          label,
          value: '1',
        }))}
      />
    );
    expect(screen.getByText('라')).toBeTruthy();
    expect(screen.queryByText('마')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('5'));
    warn.mockRestore();
  });

  it('shrinks a long value and drops the unit below it', async () => {
    await render(
      <StatStrip
        items={[{ label: '매출', value: '1,234,567,890', unit: '원' }]}
      />
    );
    const value = screen.getByText('1,234,567,890');
    expect(value.props.adjustsFontSizeToFit).toBe(true);
    expect(flat(value).maxWidth).toBe('100%');
    expect(flat(up(value))).toMatchObject({
      flexWrap: 'wrap',
      maxWidth: '100%',
    });
  });
});

describe('ValueTiles', () => {
  it('shrinks a long value and drops the unit below it', async () => {
    await render(
      <ValueTiles
        items={[
          {
            key: 'sales',
            label: '매출',
            value: '1,234,567,890',
            unit: '원',
          },
          { key: 'orders', label: '주문', value: '3', unit: '건' },
        ]}
      />
    );
    const value = screen.getByText('1,234,567,890');
    expect(value.props.adjustsFontSizeToFit).toBe(true);
    expect(flat(up(value)).flexWrap).toBe('wrap');
  });
});

describe('NoticeTemplate', () => {
  it('centres the description with the title', async () => {
    await render(
      <NoticeTemplate
        title="안내"
        notice={{ reason: 'error', text: '설명이에요' }}
        center
        primaryAction={{ label: '확인', onPress: noop }}
      />
    );
    expect(flat(screen.getByText('설명이에요')).textAlign).toBe('center');
  });
});

describe('group distance', () => {
  const { groupGap, screenX, visible } = tokens.layout;
  const group = visible.row + screenX * 2;
  const card = (name: string) => (
    <FormCard key={name}>
      <Text>{name}</Text>
    </FormCard>
  );
  const tops = (name: string) =>
    line(screen.getByText(name)).map((node) =>
      Number(flat(node)?.marginTop ?? 0)
    );
  const shift = (name: string) => tops(name).reduce((sum, top) => sum + top, 0);
  const flexGap = (name: string) =>
    line(screen.getByText(name))
      .filter((node) => node.children.length > 1)
      .reduce((sum, node) => sum + Number(flat(node)?.gap ?? 0), 0);
  const before = (name: string) => {
    const root = line(screen.getByText(name)).find(
      (node) => flat(node)?.marginTop === group
    )!;
    const all = root.parent!.children;
    return all[all.indexOf(root) - 1];
  };
  const placed = (node: unknown, y: number, height = 0) =>
    fireEvent(node as never, 'layout', {
      nativeEvent: { layout: { x: 0, y, width: 300, height } },
    });

  it('pulls the first group back past an empty Settle', async () => {
    await render(
      <DashboardTemplate>
        <Settle loading={false} skeleton={null}>
          {null}
        </Settle>
        {card('첫 묶음')}
      </DashboardTemplate>
    );
    expect(shift('첫 묶음')).toBe(0);
    await placed(before('첫 묶음'), 0);
    expect(shift('첫 묶음')).toBe(0);
  });

  it('keeps the group distance below content that takes room', async () => {
    await render(
      <DashboardTemplate>
        <View>
          <Text>알림</Text>
        </View>
        {card('첫 묶음')}
      </DashboardTemplate>
    );
    await placed(before('첫 묶음'), 40);
    expect(shift('첫 묶음')).toBe(group);
    await placed(before('첫 묶음'), 0);
    expect(shift('첫 묶음')).toBe(0);
  });

  it('replaces the stack gap of a Group inside an untitled section', async () => {
    await render(
      <DashboardTemplate>
        <ListSection>
          <Group>
            {card('하나')}
            {card('둘')}
          </Group>
        </ListSection>
      </DashboardTemplate>
    );
    expect(shift('하나')).toBe(0);
    expect(shift('둘')).toBe(0);
    expect(flexGap('둘')).toBe(0);
  });

  it('gives an empty item between groups no room', async () => {
    const Nothing = () => null;
    await render(
      <DashboardTemplate>
        <ListSection>
          {card('하나')}
          <Nothing />
          {card('둘')}
        </ListSection>
      </DashboardTemplate>
    );
    const slots = line(screen.getByText('둘')).find(
      (node) => node.parent?.children.length === 3
    )!.parent!.children;
    expect(flat(slots[1]).marginTop).toBe(tokens.layout.visible.part);
    await placed(slots[1], 100);
    expect(flat(slots[1])?.marginTop).toBeUndefined();
  });

  it('replaces the stack gap of a Group straight in a template', async () => {
    await render(
      <DashboardTemplate>
        <Group>
          {card('하나')}
          {card('둘')}
        </Group>
      </DashboardTemplate>
    );
    expect(shift('하나')).toBe(0);
    expect(shift('둘')).toBe(0);
    expect(flexGap('둘')).toBe(0);
  });

  it('pulls a CardBlock group back past an empty item', async () => {
    const Nothing = () => null;
    await render(
      <DashboardTemplate>
        <CardBlock>
          <Nothing />
          {card('하나')}
        </CardBlock>
      </DashboardTemplate>
    );
    expect(flat(before('하나')).marginTop).toBe(-groupGap * 2);
    await placed(before('하나'), -groupGap * 2);
    expect(shift('하나')).toBe(0);
    expect(flat(before('하나')).marginTop).toBe(-groupGap);
    await placed(before('하나'), 40);
    expect(flat(before('하나')).marginTop).toBe(-groupGap * 2);
    expect(shift('하나')).toBe(group);
  });
});
