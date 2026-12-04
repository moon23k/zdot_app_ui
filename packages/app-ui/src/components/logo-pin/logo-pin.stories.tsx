import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, sample, Section } from '../../__stories__/helpers';
import { LogoPin } from './logo-pin';

function Demo() {
  return (
    <>
      <Section title="가게 · 링크 · 내 가게">
        <Row>
          <LogoPin logo={sample(42, 96).uri} label="서교 세탁" />
          <LogoPin kind="linked" logo={sample(43, 96).uri} label="와우 커피" />
          <LogoPin kind="me" logo={sample(44, 96).uri} label="내 가게" />
        </Row>
      </Section>
      <Section title="선택 · 받은 요청 · 로고 없음">
        <Row>
          <LogoPin
            selected
            logo={sample(45, 96).uri}
            label="홍대 문구"
            onPress={() => {}}
          />
          <LogoPin dot logo={sample(46, 96).uri} label="서교 꽃집" />
          <LogoPin label="오브 필라테스" />
        </Row>
      </Section>
    </>
  );
}

const meta = { title: 'Components/LogoPin', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
