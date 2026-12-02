import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Section } from '../../__stories__/helpers';
import { ListRow } from '../list-row/list-row';
import { ValueSheet } from './value-sheet';

type Key = 'weekday' | 'weekend' | 'days' | 'name';

const ROWS: {
  key: Key;
  title: string;
  kind: 'amount' | 'number' | 'text';
  unit?: string;
}[] = [
  { key: 'weekday', title: '주중', kind: 'amount', unit: '원' },
  { key: 'weekend', title: '주말(금 · 토)', kind: 'amount', unit: '원' },
  { key: 'days', title: '발송 기한', kind: 'number', unit: '일' },
  { key: 'name', title: '객실 이름', kind: 'text' },
];

const GROUP = /\B(?=(\d{3})+(?!\d))/g;

function Demo() {
  const [values, setValues] = useState<Record<Key, string>>({
    weekday: '120000',
    weekend: '160000',
    days: '3',
    name: '바다 앞 독채',
  });
  const [open, setOpen] = useState<Key | null>(null);
  const row = ROWS.find((item) => item.key === open);
  const label = (key: Key) => {
    const item = ROWS.find((r) => r.key === key)!;
    const raw =
      item.kind === 'amount' ? values[key].replace(GROUP, ',') : values[key];
    return item.unit ? `${raw}${item.unit}` : raw;
  };
  return (
    <Section title="값 줄 → 시트 입력">
      {ROWS.map((item) => (
        <ListRow
          key={item.key}
          title={item.title}
          value={label(item.key)}
          onPress={() => setOpen(item.key)}
        />
      ))}
      <ValueSheet
        open={!!row}
        onOpenChange={(next) => {
          if (!next) setOpen(null);
        }}
        title={row?.title ?? ''}
        kind={row?.kind}
        unit={row?.unit}
        value={row ? values[row.key] : ''}
        onSubmit={(next) => {
          if (row) setValues((all) => ({ ...all, [row.key]: next }));
          setOpen(null);
        }}
      />
    </Section>
  );
}

const meta = {
  title: 'Components/ValueSheet',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const WithRows: StoryObj<typeof meta> = {};

export const Open: StoryObj<typeof meta> = {
  render: () => (
    <ValueSheet
      open
      onOpenChange={() => {}}
      title="기본 배송비"
      kind="amount"
      unit="원"
      value="3000"
      onSubmit={() => {}}
    />
  ),
};
