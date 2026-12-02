import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Section } from '../../__stories__/helpers';
import { TextActions } from './text-actions';

const noop = () => {};

function Demo() {
  return (
    <>
      <Section title="빠른 입력">
        <TextActions
          align="end"
          items={[
            { label: '+1,000', onPress: noop },
            { label: '+1만', onPress: noop },
            { label: '+10만', onPress: noop },
          ]}
        />
      </Section>
      <Section title="시간">
        <TextActions
          items={[
            { label: '10:00 ~ 18:00', onPress: noop },
            { label: '09:00 ~ 21:00', onPress: noop },
          ]}
        />
      </Section>
    </>
  );
}

const meta = {
  title: 'Components/TextActions',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Variants: StoryObj<typeof meta> = {};
