import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { sample } from '../../__stories__/helpers';
import { CourseStrip, type CourseStripProps } from './course-strip';

function Demo(props: CourseStripProps) {
  return <CourseStrip {...props} />;
}

const meta = {
  title: 'Blocks/CourseStrip',
  component: Demo,
  args: {
    stops: [
      {
        key: 'a',
        name: '카페 온기',
        day: '토 10:00',
        logo: sample(42, 96).uri,
        status: 'accepted',
      },
      { key: 'b', name: '빵집 결', day: '토 11:00', status: 'accepted' },
      { key: 'c', name: '꽃집 봄', day: '토 13:00', status: 'invited' },
      { key: 'd', name: '소품 가게', day: '토 14:00', status: 'declined' },
      { key: 'e', name: '문구점 모노', day: '토 15:00', status: 'accepted' },
      { key: 'f', name: '살림공방', day: '일 11:00', status: 'invited' },
    ],
    onPressStop: () => {},
  },
} satisfies Meta<typeof Demo>;
export default meta;

export const Playground: StoryObj<typeof meta> = {};
