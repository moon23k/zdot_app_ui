import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { sample, Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { AlimtalkPreview } from './alimtalk-preview';

function Demo() {
  const t = useTheme();
  return (
    <>
      <Section title="손님 수업 알림">
        <View style={{ padding: t.space[4], maxWidth: 390 }}>
          <AlimtalkPreview
            channel="흙손 도예공방"
            cover={sample(1060, 96).uri}
            image={sample(1060, 492, 248).uri}
            lines={[
              '[흙손 도예공방] 물레 원데이 클래스 일정이에요.',
              '일시: 12월 6일 14:00',
              '주문번호: 20261203-00007',
            ]}
          />
        </View>
      </Section>
      <Section title="값 없음 · 단추">
        <View style={{ padding: t.space[4], maxWidth: 390 }}>
          <AlimtalkPreview
            channel="흙손 도예공방"
            lines={[
              ['[흙손 도예공방] ', { value: null }, ' 일정이에요.'],
              ['일시: ', { value: null }],
              ['주문번호: ', { value: null }],
            ]}
            button="예약 확인"
            time="오전 10:00"
          />
        </View>
      </Section>
    </>
  );
}

const meta = {
  title: 'Blocks/AlimtalkPreview',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
