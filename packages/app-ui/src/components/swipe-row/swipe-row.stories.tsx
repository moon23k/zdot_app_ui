import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Section } from '../../__stories__/helpers';
import { ListRow } from '../list-row/list-row';
import { SwipeRow } from './swipe-row';

const PHRASES = ['주문 감사합니다', '오늘 발송됩니다', '재입고 알림 신청 완료'];

function Demo() {
  const [rows, setRows] = useState(PHRASES);
  return (
    <GestureHandlerRootView>
      <Section title="자주 쓰는 문구 · 왼쪽으로 밀어 삭제">
        <View>
          {rows.map((row) => (
            <SwipeRow
              key={row}
              onDelete={() => setRows((list) => list.filter((r) => r !== row))}
            >
              <ListRow title={row} />
            </SwipeRow>
          ))}
        </View>
      </Section>
      <Section title="밀기 꺼짐">
        <SwipeRow disabled onDelete={() => {}}>
          <ListRow title="기본 카테고리" />
        </SwipeRow>
      </Section>
    </GestureHandlerRootView>
  );
}

const meta = {
  title: 'Components/SwipeRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
