import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Section } from '../../__stories__/helpers';
import { TruckGlyph } from '../../internal/glyphs';
import { useTheme } from '../../theme/theme-provider';
import { PreviewRow, SwatchStack } from './preview-row';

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
          title="배송"
          caption="5만 원 이상 무료"
          preview={<TruckGlyph size={22} color={t.colors.faint} />}
          onPress={noop}
        />
        <PreviewRow title="값 없음" />
      </View>
    </Section>
  );
}

function LoadingDemo() {
  const t = useTheme();
  return (
    <Section title="불러오는 중">
      <View
        style={{
          maxWidth: 360,
          paddingVertical: t.space[1],
          borderRadius: t.radius.xl,
          backgroundColor: t.colors.surface,
        }}
      >
        <PreviewRow
          loading
          title="매출"
          caption="최근 30일 순매출"
          preview="value"
          onPress={noop}
        />
        <PreviewRow loading title="배송" caption onPress={noop} />
        <PreviewRow
          loading
          title="요금제"
          caption
          preview="badge"
          onPress={noop}
        />
        <PreviewRow
          loading
          title="브랜드"
          caption="로고 · 컬러 · 글꼴"
          preview="swatches"
          onPress={noop}
        />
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

export const Loading: StoryObj<typeof meta> = {
  render: () => <LoadingDemo />,
};
