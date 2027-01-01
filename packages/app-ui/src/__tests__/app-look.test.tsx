import { render } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import {
  Field,
  FormCard,
  Group,
  ListRow,
  ListSection,
  Text,
  ThemeProvider,
  ValueRows,
  type FieldProps,
  type ValueListRow,
} from '../index';

type Drawn = {
  type: string;
  props: Record<string, unknown>;
  children: (Drawn | string)[] | null;
};

const visibleTree = (node: Drawn | string): (Drawn | string)[] => {
  if (typeof node === 'string') return [node];
  const children = (node.children ?? []).flatMap(visibleTree);
  const { style, ...props } = node.props;
  const { gap, ...look } = StyleSheet.flatten(style as ViewStyle) ?? {};
  const blank =
    (node.type === 'View' || !node.type) &&
    Object.keys(props).every((key) => key === 'onLayout') &&
    !Object.keys(look).length &&
    (!gap || (node.children ?? []).length < 2);
  return blank ? children : [{ ...node, children }];
};

const text = (node: unknown) =>
  JSON.stringify(node, (key, value: unknown) =>
    typeof value === 'function'
      ? 'fn'
      : key === 'nativeID' || key === 'id'
        ? 'id'
        : value
  );

async function draw(node: ReactElement, scheme: 'light' | 'dark' = 'light') {
  const view = await render(
    <ThemeProvider colorScheme={scheme}>{node}</ThemeProvider>
  );
  const out = text(
    [view.toJSON()]
      .flat()
      .filter(Boolean)
      .flatMap((item) => visibleTree(item as Drawn))
  );
  await view.unmount();
  return out;
}

const rows: ValueListRow[] = [
  { label: '상품 금액', value: '69,000원' },
  { label: '객실', value: '2개', caption: '스탠다드 · 디럭스' },
  { label: '긴 저장 공간 이름', value: '1.2GB', labelLines: 1 },
  { label: '옵션' },
  { id: 'again', label: '상품 금액', value: '12,000원' },
];

const appRows = rows.map((row, i) => (
  <ListRow
    key={i}
    tone="info"
    title={row.label}
    titleLines={row.labelLines}
    description={row.caption}
    value={row.value}
  />
));

const places: [string, (children: ReactNode) => ReactElement][] = [
  ['alone', (children) => <>{children}</>],
  ['FormCard', (children) => <FormCard title="주문">{children}</FormCard>],
  [
    'FormCard between rows',
    (children) => (
      <FormCard>
        <ListRow title="앞" onPress={() => {}} />
        {children}
        <ListRow title="뒤" onPress={() => {}} />
      </FormCard>
    ),
  ],
  [
    'ListSection Group',
    (children) => (
      <ListSection inset title="주문">
        <Group>{children}</Group>
        <Group>
          <ListRow title="뒤" />
        </Group>
      </ListSection>
    ),
  ],
];

describe('ValueRows list', () => {
  for (const [name, place] of places) {
    for (const scheme of ['light', 'dark'] as const) {
      it(`matches the info rows · ${name} · ${scheme}`, async () => {
        expect(
          await draw(place(<ValueRows variant="list" rows={rows} />), scheme)
        ).toBe(await draw(place(appRows), scheme));
      });

      it(`matches the loading info rows · ${name} · ${scheme}`, async () => {
        const labels = ['결제 수단', '결제일'];
        expect(
          await draw(
            place(<ValueRows variant="list" loading rows={labels} />),
            scheme
          )
        ).toBe(
          await draw(
            place(
              labels.map((label) => (
                <ListRow key={label} loading tone="info" title={label} value />
              ))
            ),
            scheme
          )
        );
      });
    }
  }

  it('leaves no gap when every row is absent', async () => {
    for (const [, place] of places) {
      expect(await draw(place(<ValueRows variant="list" rows={[]} />))).toBe(
        await draw(place(null))
      );
    }
  });

  it('matches two lists around a total row', async () => {
    const around = (before: ReactNode, after: ReactNode) => (
      <FormCard title="결제">
        {before}
        <ListRow tone="total" title="결제 금액" value="90,000원" />
        {after}
      </FormCard>
    );
    const one = rows.slice(0, 1);
    expect(
      await draw(
        around(
          <ValueRows variant="list" rows={rows} />,
          <ValueRows variant="list" rows={one} />
        )
      )
    ).toBe(await draw(around(appRows, appRows.slice(0, 1))));
  });

  it('keeps the compact look as the default', async () => {
    const compact = [{ label: '상품 금액', value: '69,000원' }];
    const drawn = await draw(<ValueRows rows={compact} />);
    expect(drawn).toBe(
      await draw(<ValueRows variant="compact" rows={compact} />)
    );
    expect(drawn).not.toBe(
      await draw(<ValueRows variant="list" rows={compact} />)
    );
  });
});

const cases: [string, FieldProps][] = [
  ['value', { label: '가격', value: '3000' }],
  ['empty', { label: '가격', value: '', placeholder: '0' }],
  ['no label', { accessibilityLabel: '가격', value: '3000' }],
  ['error', { label: '가격', value: '3000', error: '값을 확인해 주세요' }],
  ['valid', { label: '주소', value: 'shop', valid: true, state: '사용 가능' }],
  ['warning', { label: '이름', value: '상점', warning: '이전 주소가 끊겨요' }],
  ['read only', { label: '가격', value: '3000', editable: false }],
  ['counted', { label: '이름', value: '상점', maxLength: 100 }],
];

describe('Field unitAlign start', () => {
  for (const [name, props] of cases) {
    for (const scheme of ['light', 'dark'] as const) {
      it(`matches the trailing unit · ${name} · ${scheme}`, async () => {
        expect(
          await draw(<Field {...props} unit="원" unitAlign="start" />, scheme)
        ).toBe(
          await draw(
            <Field
              {...props}
              trailing={
                <Text variant="body" tone="muted">
                  원
                </Text>
              }
            />,
            scheme
          )
        );
      });
    }
  }

  it('keeps the end aligned unit as the default', async () => {
    const props = { label: '가격', value: '3000', unit: '원' };
    const drawn = await draw(<Field {...props} />);
    expect(drawn).toBe(await draw(<Field {...props} unitAlign="end" />));
    expect(drawn).not.toBe(await draw(<Field {...props} unitAlign="start" />));
  });
});
