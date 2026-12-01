import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Column, Section, sample } from '../../__stories__/helpers';
import { ProfileHero } from './profile-hero';

function Demo() {
  return (
    <Column>
      <Section title="내 정보 · 사진 없음">
        <ProfileHero
          name="주문 데모 리빙 대표"
          email="f6-orders@demo.zdot"
          onChangePhoto={() => {}}
        />
      </Section>
      <Section title="사진 있음 · 변경 없음">
        <ProfileHero uri={sample(64, 200).uri} name="김매니저" />
      </Section>
    </Column>
  );
}

const meta = {
  title: 'Components/ProfileHero',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
