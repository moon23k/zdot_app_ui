import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import {
  DashboardTemplate,
  Settle,
  DetailTemplate,
  Field,
  FormCard,
  ListRow,
  ListSection,
  defaultThemes,
} from '../index';
import { textBox } from '../theme/rhythm';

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
});
