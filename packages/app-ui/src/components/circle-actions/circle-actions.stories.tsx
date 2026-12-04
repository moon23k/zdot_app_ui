import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import {
  AddProductGlyph,
  ChecklistGlyph,
  SparklesGlyph,
  TruckGlyph,
} from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { CircleActions } from './circle-actions';

const noop = () => {};

function Demo() {
  const t = useTheme();
  return (
    <>
      <Section title="홈 바로가기 · 흰 원 52">
        <View
          style={{ backgroundColor: t.colors.background, padding: t.space[3] }}
        >
          <CircleActions
            items={[
              {
                key: 'new',
                icon: AddProductGlyph,
                label: '상품 등록',
                onPress: noop,
              },
              {
                key: 'bulk',
                icon: ChecklistGlyph,
                label: '일괄 발송',
                onPress: noop,
              },
              {
                key: 'ship',
                icon: TruckGlyph,
                label: '송장 입력',
                onPress: noop,
              },
              {
                key: 'ai',
                icon: SparklesGlyph,
                label: 'AI 응대',
                onPress: noop,
              },
            ]}
          />
        </View>
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/CircleActions',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
