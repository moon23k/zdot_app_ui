import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Stepper } from '../../components/stepper/stepper';
import {
  LinkGlyph,
  MessageGlyph,
  ReceiptGlyph,
  TruckGlyph,
} from '../../internal/glyphs';
import {
  Panel,
  SummaryHeader,
  TimeSpanCard,
  ValueTiles,
  YearBand,
} from './summary-cards';

function Demo() {
  const [units, setUnits] = useState(2);
  return (
    <>
      <SummaryHeader
        title="숲속 복층 객실"
        image={null}
        badge="판매 중"
        people="기준 4인 · 최대 6인"
      >
        <Stepper
          label="객실 수"
          value={units}
          onValueChange={setUnits}
          min={1}
        />
      </SummaryHeader>
      <TimeSpanCard
        startLabel="입실"
        start="16:00"
        endLabel="퇴실"
        end="11:00"
        middle="1~5박"
      />
      <ValueTiles
        items={[
          { key: 'a', label: '주중', value: '90,000원', emphasis: true },
          { key: 'b', label: '주말', value: '130,000원' },
        ]}
      />
      <YearBand
        label="2026년"
        months={Array.from({ length: 12 }, (_, i) => i > 9)}
      />
      <Panel>
        <Stepper
          label="계약금"
          value={20}
          suffix="%"
          step={5}
          onValueChange={() => {}}
        />
      </Panel>
    </>
  );
}

const meta = {
  title: 'Blocks/Summary/Cards',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const LargeTiles: StoryObj<typeof meta> = {
  render: () => (
    <>
      <ValueTiles
        size="lg"
        items={[
          {
            key: 'orders',
            label: '오늘 주문',
            icon: ReceiptGlyph,
            value: '23',
            unit: '건',
          },
          {
            key: 'ship',
            label: '발송 마감',
            icon: TruckGlyph,
            value: '2',
            unit: '건',
            alert: true,
          },
          {
            key: 'unanswered',
            label: '미답변',
            icon: MessageGlyph,
            value: '1',
            unit: '건',
            alert: true,
          },
          {
            key: 'neighbor',
            label: '동네 손님',
            icon: LinkGlyph,
            value: '4',
            unit: '명',
          },
        ]}
      />
      <ValueTiles
        loading
        size="lg"
        items={[
          { key: 'orders', label: '오늘 주문', icon: ReceiptGlyph },
          { key: 'ship', label: '발송 마감', icon: TruckGlyph },
        ]}
      />
    </>
  ),
};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <>
      <SummaryHeader loading image people badge />
      <SummaryHeader
        title="숲속 복층 객실"
        image={null}
        badge="판매 중"
        people="기준 4인 · 최대 6인"
      />
      <TimeSpanCard loading startLabel="입실" endLabel="퇴실" />
      <TimeSpanCard
        startLabel="입실"
        start="16:00"
        endLabel="퇴실"
        end="11:00"
        middle="1~5박"
      />
      <ValueTiles
        loading
        items={[
          { key: 'orders', label: '주문' },
          { key: 'average', label: '객단가' },
        ]}
      />
      <ValueTiles
        items={[
          { key: 'orders', label: '주문', value: '8건' },
          { key: 'average', label: '객단가', value: '28,125원' },
        ]}
      />
    </>
  ),
};
