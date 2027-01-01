import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Column, Section, sample } from '../../__stories__/helpers';
import { useTheme } from '../../theme/theme-provider';
import { PhotoSlots } from './photo-slots';

const noop = () => {};
const pics = [106, 225, 30, 431, 312, 292, 102].map(
  (id) => sample(id, 300).uri
);

function Card({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <View
      style={{
        maxWidth: 358,
        padding: t.space[3],
        borderRadius: t.radius.xl,
        backgroundColor: t.colors.surface,
      }}
    >
      {children}
    </View>
  );
}

function Demo() {
  return (
    <Column>
      <Section title="카메라 칸 3 / 10 + 사진 줄">
        <Card>
          <PhotoSlots
            photos={pics.slice(0, 3)}
            onAdd={noop}
            onPressPhoto={noop}
          />
        </Card>
      </Section>
      <Section title="올리는 중 · 실패(눌러 다시 시도)">
        <Card>
          <PhotoSlots
            photos={pics.slice(0, 4)}
            status={[null, null, 'uploading', 'failed']}
            onAdd={noop}
            onPressPhoto={noop}
            onRetry={noop}
          />
        </Card>
      </Section>
      <Section title="사진 없음">
        <Card>
          <PhotoSlots photos={[]} onAdd={noop} />
        </Card>
      </Section>
      <Section title="7장 · 옆으로 넘김">
        <Card>
          <PhotoSlots photos={pics} onAdd={noop} onPressPhoto={noop} />
        </Card>
      </Section>
    </Column>
  );
}

const meta = {
  parameters: { stage: 'plain' },
  title: 'Components/PhotoSlots',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
