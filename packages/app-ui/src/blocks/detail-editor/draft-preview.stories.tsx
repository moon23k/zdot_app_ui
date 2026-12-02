import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text } from '../../components/text/text';
import { Section } from '../../__stories__/helpers';
import { DraftPreview } from './draft-preview';

function Demo() {
  return (
    <Section title="초안 미리보기 자르기">
      <DraftPreview height={160} width={120}>
        <Text>초안</Text>
      </DraftPreview>
    </Section>
  );
}

const meta = {
  title: 'Blocks/Detail/DraftPreview',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
