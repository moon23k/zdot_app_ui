import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text } from '../../components/text/text';
import { DeskPage } from './desk-page';
import { DeskButton } from './desk-screen';

function Demo() {
  return (
    <DeskPage
      title="팔레트"
      left={{ icon: 'back', label: '뒤로', onPress: () => {} }}
      right={{ icon: 'sliders', label: '세부 조정', onPress: () => {} }}
      footer={
        <DeskButton
          kind="accent"
          icon="arrow"
          label="다음"
          onPress={() => {}}
        />
      }
    >
      <Text>내용</Text>
    </DeskPage>
  );
}

const meta = {
  title: 'Blocks/DeskPage',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
