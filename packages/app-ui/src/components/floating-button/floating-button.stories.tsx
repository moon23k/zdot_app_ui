import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { FloatingButton } from './floating-button';

function Demo() {
  const t = useTheme();
  return (
    <Section title="탭 막대 위에 떠 있는 주 단추">
      <View
        style={{
          height: 200,
          maxWidth: 390,
          borderRadius: t.radius.lg,
          backgroundColor: t.colors.background,
        }}
      >
        <FloatingButton bottom={t.space[4]} onPress={() => {}}>
          2건 모두 발주 확인
        </FloatingButton>
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/FloatingButton',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
