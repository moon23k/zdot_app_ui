import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { sample } from '../../__stories__/helpers';
import { LogoRow, type LogoRowProps } from './logo-row';

function Demo(props: LogoRowProps) {
  return <LogoRow {...props} />;
}

const meta = {
  title: 'Blocks/LogoRow',
  component: Demo,
  args: {
    items: [
      {
        key: 'a',
        name: '서교 반점',
        logo: sample(42, 112).uri,
        state: 'linked',
        badge: 2,
        onPress: () => {},
      },
      {
        key: 'b',
        name: '와우 커피',
        logo: sample(43, 112).uri,
        state: 'linked',
        onPress: () => {},
      },
      {
        key: 'c',
        name: '서교 베이커리',
        logo: sample(44, 112).uri,
        state: 'linked',
        onPress: () => {},
      },
      { key: 'd', name: '서교 꽃집', state: 'incoming', onPress: () => {} },
      {
        key: 'e',
        name: '연남 책방',
        logo: sample(45, 112).uri,
        state: 'outgoing',
        onPress: () => {},
      },
    ],
    addLabel: '찾기',
    onAdd: () => {},
  },
} satisfies Meta<typeof Demo>;
export default meta;

export const Playground: StoryObj<typeof meta> = {};
