import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { TruckGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { DotLabel } from '../dot-label/dot-label';
import { FaceStack, MiniChip, PreviewRow, SwatchStack } from './preview-row';

const noop = () => {};

function Demo() {
  const t = useTheme();
  return (
    <Section title="메뉴 값 미리보기 줄">
      <View
        style={{
          maxWidth: 360,
          paddingVertical: t.space[1],
          borderRadius: t.radius.xl,
          backgroundColor: t.colors.surface,
        }}
      >
        <PreviewRow
          title="브랜드"
          caption="로고 · 컬러 · 글꼴"
          preview={<SwatchStack colors={['#2f5d8c', '#c9d6e4', '#f3efe8']} />}
          onPress={noop}
        />
        <PreviewRow
          title="쿠폰"
          caption="진행 중 5"
          preview={
            <>
              <MiniChip>10%</MiniChip>
              <MiniChip>무료배송</MiniChip>
            </>
          }
          onPress={noop}
        />
        <PreviewRow
          title="배송"
          caption="5만 원 이상 무료"
          preview={<TruckGlyph size={22} color={t.colors.faint} />}
          onPress={noop}
        />
        <PreviewRow
          title="구성원"
          caption="대표 1 · 매니저 1 · 직원 2"
          preview={
            <FaceStack
              faces={[
                { key: '1', name: '김' },
                { key: '2', name: '이' },
                { key: '3', name: '박' },
                { key: '4', name: '최' },
              ]}
            />
          }
          onPress={noop}
        />
        <PreviewRow
          title="요금제"
          caption="다음 결제 12월 31일"
          preview={<DotLabel>구독 중</DotLabel>}
          onPress={noop}
        />
        <PreviewRow title="값 없음" />
      </View>
    </Section>
  );
}

const meta = {
  title: 'Components/PreviewRow',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
