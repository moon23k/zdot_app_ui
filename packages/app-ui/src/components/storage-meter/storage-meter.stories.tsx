import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Section } from '../../__stories__/helpers';
import { StorageMeter } from './storage-meter';

const GB = 1024 ** 3;
const segments = [
  {
    key: 'upload',
    label: '업로드',
    value: 2.1 * GB,
    display: '2.1GB',
    tone: 'primary',
  },
  {
    key: 'generate',
    label: 'AI 생성',
    value: 0.8 * GB,
    display: '0.8GB',
    tone: 'primaryEdge',
  },
  {
    key: 'edit',
    label: 'AI 편집',
    value: 0.4 * GB,
    display: '0.4GB',
    tone: 'primaryContainer',
  },
  {
    key: 'logo',
    label: '로고',
    value: 0.1 * GB,
    display: '0.1GB',
    tone: 'arc',
  },
  {
    key: 'trash',
    label: '최근 삭제',
    value: 0.3 * GB,
    display: '0.3GB',
    tone: 'arcMuted',
  },
] as const;

function Demo() {
  return (
    <>
      <Section title="full">
        <StorageMeter
          used="3.7GB"
          total="10GB"
          quota={10 * GB}
          segments={segments}
        />
      </Section>
      <Section title="compact">
        <StorageMeter
          used="9.4GB"
          total="10GB"
          quota={10 * GB}
          segments={segments}
          status="warning"
          compact
          onPress={() => {}}
        />
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/StorageMeter',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
