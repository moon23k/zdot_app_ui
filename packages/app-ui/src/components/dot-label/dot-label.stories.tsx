import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { Row, Section } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { DotLabel, PhotoTag } from './dot-label';

function Demo() {
  const t = useTheme();
  return (
    <>
      <Section title="점 + 글자">
        <Row>
          <DotLabel>구독 중</DotLabel>
          <DotLabel>영업 중</DotLabel>
          <DotLabel tone="warning">심사 중</DotLabel>
          <DotLabel tone="muted">종료</DotLabel>
        </Row>
      </Section>
      <Section title="주황 글자만">
        <Row>
          <DotLabel tone="primary" dot={false}>
            신규 주문
          </DotLabel>
          <DotLabel tone="primary" dot={false}>
            3일 남음
          </DotLabel>
        </Row>
      </Section>
      <Section title="사진 위 흰 알약">
        <View
          style={{
            padding: t.space[2],
            borderRadius: t.radius.lg,
            backgroundColor: t.colors.arcMuted,
            flexDirection: 'row',
            gap: t.space[2],
          }}
        >
          <PhotoTag>신규 주문</PhotoTag>
          <PhotoTag tone="default">대표</PhotoTag>
        </View>
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/DotLabel',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
