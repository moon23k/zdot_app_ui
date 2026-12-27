import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import {
  CardBlock,
  DashboardTemplate,
  Settle,
  DetailTemplate,
  Field,
  FormCard,
  ListRow,
  Group,
  ListSection,
  MenuTemplate,
  PreviewEditTemplate,
  ResultTemplate,
  SheetBlock,
  SheetFormTemplate,
  Text,
  WizardSteps,
  defaultThemes,
} from '../index';
import { lead, textBox } from '../theme/rhythm';

const t = defaultThemes.light;
const v = t.layout.visible;

type Node = {
  type: string;
  props: { style?: unknown };
  children: (Node | string)[] | null;
};

type Box = { node: Node; top: number; height: number };

function flat(style: unknown) {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, number>;
}

function edges(style: Record<string, number>, side: 'Top' | 'Bottom') {
  const pick = (base: string) =>
    style[`${base}${side}`] ?? style[`${base}Vertical`] ?? style[base] ?? 0;
  return { margin: pick('margin'), padding: pick('padding') };
}

function nodes(list: (Node | string)[] | null): Node[] {
  return (list ?? []).filter((c): c is Node => typeof c !== 'string');
}

function layout(node: Node, top: number, boxes: Box[]): number {
  const style = flat(node.props.style);
  const word = style as unknown as Record<string, string | undefined>;
  if (word.position === 'absolute' || word.display === 'none') return 0;
  const head = edges(style, 'Top');
  const tail = edges(style, 'Bottom');
  const start = top + head.margin;
  const inner = start + head.padding + (style.borderTopWidth ?? 0);
  let height: number;
  if (node.type === 'Text') {
    height = style.lineHeight ?? 0;
  } else {
    const kids = nodes(node.children);
    if (word.flexDirection === 'row') {
      const sizes = kids.map((kid) => layout(kid, inner, []));
      const tallest = Math.max(0, ...sizes);
      const box = Math.max(
        tallest,
        (style.minHeight ?? 0) -
          head.padding -
          tail.padding -
          (style.borderTopWidth ?? 0)
      );
      kids.forEach((kid, i) => {
        const shift =
          word.alignItems === 'center' ? (box - (sizes[i] ?? 0)) / 2 : 0;
        layout(kid, inner + shift, boxes);
      });
      height = box;
    } else {
      const between = style.rowGap ?? style.gap ?? 0;
      let y = inner;
      kids.forEach((kid, i) => {
        const size = layout(kid, y + (i ? between : 0), boxes);
        y += size + (i ? between : 0);
      });
      height = y - inner;
    }
    if (typeof style.height === 'number') height = style.height;
  }
  const outer =
    head.padding +
    (style.borderTopWidth ?? 0) +
    height +
    tail.padding +
    (style.borderBottomWidth ?? 0);
  boxes.push({ node, top: start, height: outer });
  return head.margin + outer + tail.margin;
}

function measure() {
  const boxes: Box[] = [];
  layout(screen.toJSON() as unknown as Node, 0, boxes);
  return (text: string) => {
    const box = boxes.find(
      (b) =>
        b.node.type === 'Text' &&
        nodes(b.node.children).length === 0 &&
        (b.node.children ?? []).join('') === text
    );
    if (!box) throw new Error(`no text ${text}`);
    const style = flat(box.node.props.style);
    const pad = ((style.lineHeight ?? 0) - textBox(style.fontSize ?? 0)) / 2;
    return {
      top: box.top + Math.round(pad * 2) / 2,
      bottom: box.top + box.height - Math.round(pad * 2) / 2,
    };
  };
}

function sideOf(name: string) {
  let node = screen.getByText(name) as unknown as {
    props: { style?: unknown; contentContainerStyle?: unknown };
    parent: never;
  } | null;
  let sum = 0;
  while (node) {
    const style = flat([node.props.style, node.props.contentContainerStyle]);
    sum +=
      (style.marginLeft ?? style.marginHorizontal ?? style.margin ?? 0) +
      (style.paddingLeft ?? style.paddingHorizontal ?? style.padding ?? 0);
    node = node.parent;
  }
  return sum;
}

function whites() {
  const found: Record<string, unknown>[] = [];
  const walk = (node: Node) => {
    found.push(flat(node.props.style));
    nodes(node.children).forEach(walk);
  };
  walk(screen.toJSON() as unknown as Node);
  return found.filter(
    (style) =>
      style.borderRadius === t.radius.xl &&
      style.backgroundColor === t.colors.surface
  );
}

const header =
  v.row -
  Math.round((t.headerHeight - textBox(t.typography.title.fontSize)) / 2);

function contentTop() {
  const find = (node: Node): number | undefined => {
    const own = (node.props as { contentContainerStyle?: unknown })
      .contentContainerStyle;
    if (own) return flat(own).paddingTop;
    for (const kid of nodes(node.children)) {
      const top = find(kid);
      if (top !== undefined) return top;
    }
    return undefined;
  };
  return find(screen.toJSON() as unknown as Node);
}

const line = (title: string) => <ListRow key={title} title={title} />;

function gap(above: { bottom: number }, below: { top: number }) {
  return Math.round(below.top - above.bottom);
}

describe('visible distance', () => {
  it('keeps the v4 steps between titles, rows and groups', async () => {
    await render(
      <DetailTemplate>
        <ListSection title="주문">
          <ListRow title="주문 번호" value="A-1" />
          <ListRow title="결제 수단" value="카드" />
        </ListSection>
        <ListSection title="배송">
          <ListRow title="받는 분" value="윤서연" />
        </ListSection>
      </DetailTemplate>
    );
    const at = measure();
    expect(gap(at('주문'), at('주문 번호'))).toBe(v.part);
    expect(gap(at('주문 번호'), at('결제 수단'))).toBe(v.row);
    expect(gap(at('결제 수단'), at('배송'))).toBe(v.group);
    expect(gap(at('배송'), at('받는 분'))).toBe(v.part);
  });

  it('keeps label to input and field to field', async () => {
    await render(
      <DetailTemplate>
        <FormCard title="상품">
          <Field label="이름" value="" onChangeText={() => undefined} />
          <Field label="가격" value="" onChangeText={() => undefined} />
        </FormCard>
      </DetailTemplate>
    );
    const at = measure();
    expect(gap(at('상품'), at('이름'))).toBe(v.part);
    expect(gap(at('이름'), at('가격'))).toBe(
      v.control + t.controlSize.lg + v.field
    );
  });

  it('keeps groups apart inside an untitled stacking section', async () => {
    await render(
      <DashboardTemplate>
        <Settle loading={false} skeleton={null}>
          {null}
        </Settle>
        <ListSection stack>
          <FormCard title="발송 기한">
            <ListRow title="오늘 발송" value="2건" />
          </FormCard>
          <FormCard title="문의">
            <ListRow title="미답변 문의" value="2건" />
          </FormCard>
        </ListSection>
      </DashboardTemplate>
    );
    const at = measure();
    expect(at('발송 기한').top).toBe(0);
    expect(gap(at('발송 기한'), at('오늘 발송'))).toBe(v.part);
    expect(gap(at('오늘 발송'), at('문의'))).toBe(v.group);
  });

  it('keeps groups apart straight inside a Group', async () => {
    await render(
      <DashboardTemplate>
        <Group>
          <FormCard title="하나">{line('가')}</FormCard>
          <FormCard title="둘">{line('나')}</FormCard>
          <FormCard>{line('다')}</FormCard>
        </Group>
      </DashboardTemplate>
    );
    const at = measure();
    expect(contentTop()).toBe(header);
    expect(at('하나').top).toBe(0);
    expect(gap(at('가'), at('둘'))).toBe(v.group);
    expect(gap(at('나'), at('다'))).toBe(v.group);
  });

  it.each([
    ['ready', 'ready' as const],
    ['plain', undefined],
  ])('keeps groups apart in a section Group (%s)', async (_, status) => {
    await render(
      <DetailTemplate>
        <ListSection>
          <Group status={status}>
            <FormCard title="하나">{line('가')}</FormCard>
            <FormCard title="둘">{line('나')}</FormCard>
            <FormCard>{line('다')}</FormCard>
          </Group>
        </ListSection>
      </DetailTemplate>
    );
    const at = measure();
    expect(contentTop()).toBe(header);
    expect(at('하나').top).toBe(0);
    expect(gap(at('가'), at('둘'))).toBe(v.group);
    expect(gap(at('나'), at('다'))).toBe(v.group);
    expect(sideOf('가')).toBe(t.layout.screenX);
  });

  it('insets a CardBlock once and keeps its groups apart', async () => {
    await render(
      <MenuTemplate>
        <CardBlock>
          <Text variant="body">팔레트</Text>
          <FormCard>{line('로고')}</FormCard>
          <FormCard title="계정">{line('기기')}</FormCard>
        </CardBlock>
      </MenuTemplate>
    );
    const at = measure();
    expect(at('팔레트').top).toBe(lead(t, 'body'));
    expect(at('로고').top - at('팔레트').bottom).toBe(
      v.group + lead(t, 'body')
    );
    expect(gap(at('로고'), at('계정'))).toBe(v.group);
    expect(sideOf('팔레트')).toBe(t.layout.screenX);
    expect(sideOf('로고')).toBe(t.layout.screenX);
    expect(sideOf('계정')).toBe(t.layout.screenX);
  });

  it('starts a CardBlock of settled groups at the header step', async () => {
    await render(
      <MenuTemplate>
        <CardBlock>
          <Settle loading={false} skeleton={null}>
            <FormCard>{line('이름')}</FormCard>
            <FormCard title="계정">{line('기기')}</FormCard>
          </Settle>
        </CardBlock>
      </MenuTemplate>
    );
    const at = measure();
    expect(contentTop()).toBe(header);
    expect(at('이름').top).toBe(0);
    expect(gap(at('이름'), at('계정'))).toBe(v.group);
  });

  it('draws the sheet form as plain groups', async () => {
    const Nothing = () => null;
    await render(
      <SheetFormTemplate title="상품 수정">
        <FormCard>{line('이름')}</FormCard>
        <SheetBlock title="상세페이지">
          {line('사진')}
          <Nothing />
        </SheetBlock>
        <SheetBlock title="판매">
          {line('고시')}
          {line('옵션')}
        </SheetBlock>
      </SheetFormTemplate>
    );
    const at = measure();
    expect(contentTop()).toBe(header);
    expect(at('이름').top).toBe(t.headerHeight);
    expect(gap(at('이름'), at('상세페이지'))).toBe(v.group);
    expect(gap(at('상세페이지'), at('사진'))).toBe(v.part);
    expect(gap(at('고시'), at('옵션'))).toBe(v.row);
    ['이름', '상세페이지', '사진', '판매', '고시'].forEach((name) =>
      expect(sideOf(name)).toBe(t.layout.screenX)
    );
    expect(whites()).toHaveLength(0);
    expect(flat(screen.getByTestId('nav-header').props.style)).toMatchObject({
      backgroundColor: t.colors.surface,
    });
  });

  it('opens an untitled sheet block a group apart', async () => {
    await render(
      <SheetFormTemplate title="상품 수정">
        <FormCard>{line('이름')}</FormCard>
        <SheetBlock>{line('사진')}</SheetBlock>
        <SheetBlock title="판매">{line('고시')}</SheetBlock>
      </SheetFormTemplate>
    );
    const at = measure();
    expect(gap(at('이름'), at('사진'))).toBe(v.group);
    expect(gap(at('사진'), at('판매'))).toBe(v.group);
  });

  it.each([undefined, 'ready', 'loading'] as const)(
    'keeps cards from one component a group apart when %s',
    async (status) => {
      const Cards = () => (
        <>
          <FormCard>{line('상품')}</FormCard>
          <FormCard title="배송지">{line('주소')}</FormCard>
          <FormCard>{line('금액')}</FormCard>
        </>
      );
      await render(
        <DetailTemplate>
          <ListSection>
            <Group status={status} skeleton={<Cards />}>
              <Cards />
            </Group>
          </ListSection>
        </DetailTemplate>
      );
      const at = measure();
      expect(contentTop()).toBe(header);
      expect(gap(at('상품'), at('배송지'))).toBe(v.group);
      expect(gap(at('주소'), at('금액'))).toBe(v.group);
    }
  );

  it.each([undefined, 'ready'] as const)(
    'keeps the title distance with one card or several when %s',
    async (status) => {
      const One = () => <FormCard>{line('상품')}</FormCard>;
      const Two = () => (
        <>
          <FormCard>{line('상품')}</FormCard>
          <FormCard>{line('금액')}</FormCard>
        </>
      );
      const below = async (cards: ReactNode) => {
        const view = await render(
          <DetailTemplate>
            <ListSection>
              <Group title="주문" status={status}>
                {cards}
              </Group>
            </ListSection>
          </DetailTemplate>
        );
        const at = measure();
        const size = gap(at('주문'), at('상품'));
        await view.unmount();
        return size;
      };
      expect(await below(<Two />)).toBe(await below(<One />));
    }
  );

  it('keeps loading cards given side by side a group apart', async () => {
    await render(
      <DetailTemplate>
        <ListSection>
          <Group
            status="loading"
            skeleton={
              <>
                <FormCard>{line('상태')}</FormCard>
                <FormCard>{line('상품')}</FormCard>
              </>
            }
          >
            {null}
          </Group>
        </ListSection>
      </DetailTemplate>
    );
    const at = measure();
    expect(contentTop()).toBe(header);
    expect(gap(at('상태'), at('상품'))).toBe(v.group);
  });

  it('keeps the sheet form tabs under the header', async () => {
    await render(
      <SheetFormTemplate
        title="상품 등록"
        tabs={
          <ListSection>
            <WizardSteps
              steps={['사진', '정보']}
              current={0}
              onStepPress={() => undefined}
            />
          </ListSection>
        }
      >
        <FormCard>{line('이름')}</FormCard>
      </SheetFormTemplate>
    );
    const at = measure();
    expect(at('사진').top).toBeLessThan(t.headerHeight + v.row);
    expect(contentTop()).toBe(v.row);
    expect(at('이름').top - at('사진').bottom).toBeLessThan(4);
  });

  it('draws the preview editor and the result on the plain surface', async () => {
    const save = { label: '저장', onPress: () => undefined };
    const editor = await render(
      <PreviewEditTemplate
        title="결제"
        saveAction={save}
        device="mobile"
        onDeviceChange={() => undefined}
        tools={[]}
        tool=""
        onToolChange={() => undefined}
      >
        {null}
      </PreviewEditTemplate>
    );
    const root = () => flat((screen.toJSON() as unknown as Node).props.style);
    expect(root()).toMatchObject({ backgroundColor: t.colors.surface });
    expect(flat(screen.getByTestId('nav-header').props.style)).toMatchObject({
      backgroundColor: t.colors.surface,
    });
    await editor.unmount();
    await render(
      <ResultTemplate
        index={0}
        onIndexChange={() => undefined}
        previews={['1', '2'].map((key) => ({
          key,
          label: `${key}안`,
          render: () => null,
        }))}
        tray={<ListSection title="테마">{line('밤')}</ListSection>}
        primaryAction={save}
      />
    );
    expect(root()).toMatchObject({ backgroundColor: t.colors.surface });
    const boxes: Box[] = [];
    layout(screen.toJSON() as unknown as Node, 0, boxes);
    const dots = boxes.find(
      (box) =>
        flat(box.node.props.style).paddingVertical === t.layout.groupGap &&
        nodes(box.node.children).length === 2
    )!;
    const at = measure();
    expect(
      Math.round(at('테마').top - (dots.top + dots.height - t.layout.groupGap))
    ).toBe(v.group);
  });
});
