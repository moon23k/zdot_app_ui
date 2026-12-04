import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { demoPhotoIds, sample, Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { EstimatePaper } from './estimate-paper';

const rows = [
  { label: '제품 촬영', value: '400,000원' },
  { label: '보정 · 리터칭', value: '50,000원' },
  { label: '계약금 20%', value: '90,000원' },
  { label: '유효 기간', value: '12월 9일까지' },
];

function Demo() {
  const t = useTheme();
  const page = { maxWidth: 390, padding: t.space[4], gap: t.space[4] };
  return (
    <>
      <Section title="견적 요청 상세 · 잘린 견적서">
        <View style={page}>
          <EstimatePaper
            store="한컷 스튜디오"
            logo={sample(demoPhotoIds.camera, 120).uri}
            number="Q20261122-00001 · 1차"
            rows={rows}
            total={{ label: '총액', value: '450,000원' }}
            height={212}
            onPress={() => {}}
          />
        </View>
      </Section>
      <Section title="견적서 미리보기 · 전체">
        <View style={page}>
          <EstimatePaper
            store="한컷 스튜디오"
            rows={rows}
            total={{ label: '총액', value: '450,000원' }}
            note={{
              label: '취소 · 환불 조건',
              value: '촬영 3일 전까지 계약금 전액 환불',
            }}
          />
        </View>
      </Section>
    </>
  );
}

const meta = {
  title: 'Blocks/Quote/EstimatePaper',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
