import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { ClockGlyph, ReceiptGlyph, TruckGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { MenuGrid } from './menu-grid';

const noop = () => {};

function Demo() {
  const t = useTheme();
  return (
    <Section title="전체 탭 · 2열 메뉴">
      <View style={{ backgroundColor: t.colors.surface, padding: t.space[4] }}>
        <MenuGrid
          title="판매 · 배송"
          items={[
            { key: 'ship', icon: TruckGlyph, label: '배송', onPress: noop },
            {
              key: 'hours',
              icon: ClockGlyph,
              label: '영업시간',
              onPress: noop,
            },
            {
              key: 'pay',
              icon: ReceiptGlyph,
              label: '결제 설정',
              flag: { label: '미등록' },
              onPress: noop,
            },
          ]}
        />
      </View>
    </Section>
  );
}

const meta = { title: 'Components/MenuGrid', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
