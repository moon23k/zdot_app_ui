import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { demoPhotoIds, sample } from '../../__stories__/helpers';
import { RequestCard } from './request-card';

function Demo() {
  return (
    <>
      <RequestCard
        name="박비회원"
        due="D-13"
        urgent
        summary="원룸 · 10평 이하 · 서울 마포구"
        meta="11.05 요청"
        onPress={() => {}}
      />
      <RequestCard
        name="최비회원"
        due="D-13"
        summary="1~5개 · 연출 컷 · 서울 성동구"
        meta="12.01 요청"
        photos={[
          sample(demoPhotoIds.mug).uri,
          sample(demoPhotoIds.flatlay).uri,
        ]}
        onPress={() => {}}
      />
    </>
  );
}

const meta = {
  title: 'Blocks/Quote/RequestCard',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <>
      <RequestCard loading />
      <RequestCard loading photo />
      <Demo />
    </>
  ),
};
