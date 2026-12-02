import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { AiMark } from '../components/ai-mark/ai-mark';
import { PencilGlyph, SparklesGlyph, StoreGlyph } from '../internal/glyphs';
import { Phone } from '../__stories__/phone';
import { StartTemplate } from './start-template';

function Demo() {
  return (
    <Phone>
      <StartTemplate
        art={<AiMark size={84} />}
        title="AI 응대"
        items={[
          {
            key: 'a',
            icon: SparklesGlyph,
            label: '자주 묻는 문의는 AI가 바로 답변해요',
          },
          {
            key: 'b',
            icon: PencilGlyph,
            label: '어려운 문의는 답변 초안을 써 둬요',
          },
          {
            key: 'c',
            icon: StoreGlyph,
            label: '등록한 상품 정보로만 답변해요',
          },
        ]}
        primaryLabel="시작하기"
        onPrimary={() => {}}
        secondaryLabel="나중에"
        onSecondary={() => {}}
      />
    </Phone>
  );
}

const meta = { title: 'Templates/시작', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
