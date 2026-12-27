import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { NoticeRow } from './notice-row';

function Demo() {
  const t = useTheme();
  const page = {
    maxWidth: 390,
    padding: t.space[4],
    backgroundColor: t.colors.background,
  };
  return (
    <Section title="요금 변경 알림 · 주황 점 + 확인">
      <View style={page}>
        <NoticeRow
          reason="money"
          text="1월 1일부터 월 35,000원으로 바뀌어요"
          action={{ label: '확인', onPress: () => {} }}
        />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/NoticeRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
