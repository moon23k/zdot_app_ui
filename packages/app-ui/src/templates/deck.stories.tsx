import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Phone } from '../__stories__/phone';
import { SwatchRow } from '../blocks/brand-palette-art/swatch-row';
import { DeckTemplate } from './deck-template';

function Art({
  width,
  height,
  color,
}: {
  width: number;
  height: number;
  color: string;
}) {
  return <View style={{ width, height, backgroundColor: color }} />;
}

const cards = [
  { key: 'cover', title: '브랜드 키트를 만들었어요', color: '#E9E5DF' },
  { key: 'feel', title: '균형 잡힌 분위기예요', color: '#F7F3F0' },
  { key: 'color', title: '메인 컬러는 GREY MOSS예요', color: '#717A59' },
  { key: 'type', title: '군더더기 없이 또렷해요', color: '#EFE7D6' },
].map(({ key, title, color }) => ({
  key,
  title,
  art: (size: { width: number; height: number }) => (
    <Art {...size} color={color} />
  ),
  overlay:
    key === 'color' ? (
      <SwatchRow
        swatches={[
          {
            label: '배경',
            color: '#F7F3F0',
            ink: '#2D251E',
            name: 'PALE PORCELAIN',
          },
          {
            label: '보조',
            color: '#DAE7D0',
            ink: '#2D251E',
            name: 'LIGHT CELERY',
          },
          {
            label: '글자',
            color: '#2D251E',
            ink: '#F7F3F0',
            name: 'DARK PATCHOULI',
          },
        ]}
      />
    ) : undefined,
}));

function Demo() {
  return (
    <Phone>
      <DeckTemplate
        brand={{ name: '소담', color: '#717A59', onColor: '#FFFFFF' }}
        cards={cards}
        primaryAction={{ label: '디자인 고르기', onPress: () => {} }}
      />
    </Phone>
  );
}

const meta = { title: 'Templates/0 카드 덱', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
