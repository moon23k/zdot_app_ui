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
      <View style={page}>
        <StatStrip
          layout="start"
          items={[
            { label: '이번 주 AI 답변', value: '84', unit: '건' },
            { label: '직접 답변', value: '15', unit: '건' },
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

function LoadingDemo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    padding: t.space[4],
    backgroundColor: t.colors.background,
  };
  return (
    <Section title="불러오는 중">
      <View style={page}>
        <StatStrip loading items={['발급', '사용', '사용률']} />
      </View>
      <View style={page}>
        <StatStrip
          items={[
            { label: '발급', value: '2' },
            { label: '사용', value: '1' },
            { label: '사용률', value: '50%' },
          ]}
        />
      </View>
      <View style={page}>
        <StatStrip
          loading
          layout="start"
          items={['이번 주 AI 답변', '직접 답변']}
        />
      </View>
    </Section>
  );
}

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
