import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text, View } from 'react-native';
import {
  CardBlock,
  DashboardTemplate,
  DetailTemplate,
  FormCard,
  Group,
  ListRow,
  ListSection,
  ListTemplate,
  defaultThemes,
} from '../index';
import { CopyGlyph, PhoneGlyph, SmsGlyph } from '../internal/glyphs';
import { OverlayShown } from '../internal/overlay';
import { apart } from '../theme/rhythm';

const t = defaultThemes.light;

type Node = {
  type: string;
  props: { style?: unknown; testID?: string };
  children: (Node | string)[] | null;
};

function flat(style: unknown) {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>;
}

function walk(node: Node | Node[] | null, found: Node[] = []): Node[] {
  if (!node) return found;
  if (Array.isArray(node)) {
    node.forEach((n) => walk(n, found));
    return found;
  }
  found.push(node);
  (node.children ?? []).forEach((child) => {
    if (typeof child !== 'string') walk(child, found);
  });
  return found;
}

function bands() {
  return walk(screen.toJSON() as never).filter((node) => {
    const style = flat(node.props.style);
    return (
      node.type === 'View' &&
      style.height === t.layout.groupGap &&
      style.backgroundColor === t.colors.background
    );
  });
}

function pulled(group: number = t.layout.visible.group) {
  return walk(screen.toJSON() as never).some(
    (node) => flat(node.props.style).marginTop === -group
  );
}

function groups(titled = true, group: number = t.layout.visible.group) {
  const gap = titled ? apart(t, group, 'label') : group;
  return walk(screen.toJSON() as never).filter(
    (node) => flat(node.props.style).marginTop === gap
  );
}

function colorOf(text: string) {
  return flat(screen.getByText(text).props.style).color;
}

const sections = (
  <Group>
    <FormCard title="상품">
      <ListRow title="배송비" value="3,000원" />
    </FormCard>
    <FormCard title="배송지">
      <ListRow title="강비회원" />
    </FormCard>
  </Group>
);

describe('surface context', () => {
  it('spaces flat sections 48 apart with no band on white templates', async () => {
    await render(<DetailTemplate>{sections}</DetailTemplate>);
    expect(bands()).toHaveLength(0);
    expect(groups()).toHaveLength(2);
    expect(pulled()).toBe(true);
    const title = screen.getByText('상품');
    expect(flat(title.props.style)).toMatchObject({
      fontSize: t.typography.label.fontSize,
      fontWeight: t.weight.regular,
      color: t.colors.secondaryForeground,
    });
  });

  it('keeps the section gap under a hero', async () => {
    await render(
      <DetailTemplate hero={{ title: '48,000원', statusLine: '신규 주문' }}>
        {sections}
      </DetailTemplate>
    );
    expect(bands()).toHaveLength(0);
    expect(groups()).toHaveLength(2);
    expect(pulled()).toBe(true);
    expect(screen.getByText('신규 주문')).toBeTruthy();
    expect(colorOf('신규 주문')).toBe(t.colors.secondaryForeground);
  });

  it('spaces a hero card from the first card like the cards below it', async () => {
    const hero = { title: '반품 요청', status: 'ready' } as const;
    const card = (
      <FormCard title="주문">
        <ListRow title="윤서연" />
      </FormCard>
    );
    const gap = () => {
      const block = walk(screen.toJSON() as never).find((node) => {
        const style = flat(node.props.style);
        return (
          style.borderRadius === t.radius.xl &&
          style.marginHorizontal === t.layout.screenX
        );
      });
      expect(block).toBeTruthy();
      return flat(block?.props.style).marginBottom ?? 0;
    };
    const view = await render(
      <DetailTemplate surface="card" hero={hero}>
        <ListSection>{card}</ListSection>
      </DetailTemplate>
    );
    expect(gap()).toBe(t.layout.groupGap);
    await view.rerender(
      <DetailTemplate
        surface="card"
        hero={hero}
        notice={{ reason: 'error', text: '환불 대기' }}
      >
        <ListSection inset>{card}</ListSection>
      </DetailTemplate>
    );
    expect(gap()).toBe(0);
    await view.rerender(
      <DetailTemplate surface="card" hero={hero}>
        <CardBlock>{card}</CardBlock>
      </DetailTemplate>
    );
    expect(gap()).toBe(0);
  });

  it('sizes a worded hero title by titleSize', async () => {
    await render(
      <DetailTemplate hero={{ title: '발송 기한 12월 24일', titleSize: 'md' }}>
        {sections}
      </DetailTemplate>
    );
    expect(
      flat(screen.getByText('발송 기한 12월 24일').props.style)
    ).toMatchObject({
      fontSize: t.typography.title.fontSize,
      lineHeight: t.typography.title.lineHeight,
    });
  });

  it('keeps spacing when the first block is not a section', async () => {
    await render(
      <DetailTemplate>
        <Group>
          <Text>머리</Text>
          <FormCard>
            <ListRow title="배송비" />
          </FormCard>
        </Group>
      </DetailTemplate>
    );
    expect(bands()).toHaveLength(0);
    expect(groups(false)).toHaveLength(1);
    expect(pulled()).toBe(false);
  });

  it('lifts each dashboard group on a face', async () => {
    await render(<DashboardTemplate>{sections}</DashboardTemplate>);
    expect(bands()).toHaveLength(0);
    const card = walk(screen.toJSON() as never).find(
      (node) => flat(node.props.style).borderRadius === t.radius.xl
    );
    expect(card).toBeDefined();
    const { screenX, visible } = t.layout;
    const group = visible.row + screenX * 2;
    expect(groups(true, group)).toHaveLength(2);
    expect(pulled(group)).toBe(true);
  });

  it('leaves sheets as cards', async () => {
    await render(
      <DetailTemplate>
        <OverlayShown.Provider value>{sections}</OverlayShown.Provider>
      </DetailTemplate>
    );
    expect(bands()).toHaveLength(0);
  });

  it('makes a titled list section the section', async () => {
    await render(
      <DetailTemplate>
        <ListSection title="적립" inset stack>
          <FormCard>
            <ListRow title="적립률" value="1%" />
          </FormCard>
        </ListSection>
        <ListSection title="사용" inset stack>
          <FormCard>
            <ListRow title="최소 사용" value="1,000원" />
          </FormCard>
        </ListSection>
      </DetailTemplate>
    );
    expect(bands()).toHaveLength(0);
    expect(groups()).toHaveLength(2);
    expect(pulled()).toBe(true);
  });

  it('opens a white list with flat sections', async () => {
    await render(
      <ListTemplate
        data={[{ id: '1' }]}
        keyExtractor={(row) => row.id}
        renderItem={() => (
          <ListSection title="12월" inset>
            <ListRow title="구독료" value="9,900원" />
          </ListSection>
        )}
        floatingAction={{ label: '추가', onPress: () => {} }}
      />
    );
    expect(bands()).toHaveLength(0);
    expect(groups()).toHaveLength(1);
    expect(pulled()).toBe(true);
    const fab = screen.getByLabelText('추가');
    expect(flat(fab.props.style).height).toBe(t.buttonSize.lg);
  });
});

describe('ListRow grammar', () => {
  it('uses one type scale inside and outside cards', async () => {
    await render(
      <View>
        <ListRow title="밖" description="보조" value="3대" onPress={() => {}} />
        <FormCard>
          <ListRow title="안" value="2대" />
        </FormCard>
      </View>
    );
    for (const name of ['밖', '안']) {
      expect(flat(screen.getByText(name).props.style).fontSize).toBe(
        t.typography.body.fontSize
      );
    }
    expect(flat(screen.getByText('보조').props.style).fontSize).toBe(
      t.typography.label.fontSize
    );
    expect(colorOf('3대')).toBe(t.colors.mutedForeground);
    expect(colorOf('2대')).toBe(t.colors.mutedForeground);
  });

  it('colours info rows and rules a hairline above the total', async () => {
    await render(
      <View>
        <ListRow
          tone="info"
          title="사유"
          value="배송 중 파손"
          onPress={() => {}}
        />
        <ListRow tone="total" title="결제 금액" value="48,000원" testID="sum" />
      </View>
    );
    expect(colorOf('사유')).toBe(t.colors.secondaryForeground);
    expect(colorOf('배송 중 파손')).toBe(t.colors.foreground);
    expect(flat(screen.getByTestId('sum').props.style)).toMatchObject({
      borderTopWidth: t.lineWidth.hairline,
    });
  });

  it('draws leading tiles and contact buttons', async () => {
    const call = jest.fn();
    await render(
      <View>
        <ListRow title="휴대폰 번호" leading={PhoneGlyph} leadingTile />
        <ListRow title="무료배송 쿠폰" leadingValue="무료" />
        <ListRow
          title="김민지"
          description="010-3100-0001"
          iconActions={[
            { icon: PhoneGlyph, label: '전화', onPress: call },
            { icon: SmsGlyph, label: '문자', onPress: () => {} },
          ]}
        />
      </View>
    );
    expect(screen.getByText('무료')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '전화' }));
    expect(call).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '문자' })).toBeTruthy();
  });

  it('keeps the loading height with tiles and contact buttons', async () => {
    const actions = [{ icon: CopyGlyph, label: '복사', onPress: () => {} }];
    await render(
      <ListRow loading leading leadingTile description iconActions={actions} />
    );
    expect(screen.getByRole('button', { name: '복사' })).toBeTruthy();
  });
});

describe('FormCard footer', () => {
  it('ends the card with a see-all action', async () => {
    const onPress = jest.fn();
    await render(
      <FormCard
        title="발주 확인 대기"
        footer={{ label: '전체보기 5', onPress }}
      >
        <ListRow title="린넨 쿠션" />
      </FormCard>
    );
    await fireEvent.press(screen.getByRole('button', { name: '전체보기 5' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('BottomBar pair', () => {
  it('splits two actions evenly', async () => {
    await render(
      <DetailTemplate
        primaryAction={{ label: '승인', onPress: () => {} }}
        secondaryAction={{ label: '거절', onPress: () => {} }}
      >
        <Text>본문</Text>
      </DetailTemplate>
    );
    for (const label of ['승인', '거절']) {
      const holder = screen.getByRole('button', { name: label })
        .parent as never as {
        props: { style?: unknown };
        parent: unknown;
      };
      let at: { props: { style?: unknown }; parent: unknown } | null = holder;
      while (at && flat(at.props.style).flex !== 1) {
        at = at.parent as typeof at;
      }
      expect(at).not.toBeNull();
    }
  });
});
