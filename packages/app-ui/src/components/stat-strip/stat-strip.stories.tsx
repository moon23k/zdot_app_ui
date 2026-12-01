import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { StatStrip } from './stat-strip';

function Demo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    padding: t.space[4],
    backgroundColor: t.colors.background,
  };
  return (
    <Section title="쿠폰 상세 · 발급 · 사용 · 사용률">
      <View style={page}>
        <StatStrip
          items={[
            { label: '발급', value: '2' },
            { label: '사용', value: '1' },
            { label: '사용률', value: '50%' },
          ]}
        />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/StatStrip',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
