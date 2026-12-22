import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { demoPhotoIds, sample, Section } from '../../__stories__/helpers';
import { PhotoMosaic } from './detail-request';

const photos = [
  demoPhotoIds.mug,
  demoPhotoIds.latte,
  demoPhotoIds.cafe,
  demoPhotoIds.desk,
  demoPhotoIds.flatlay,
].map((id) => sample(id, 400).uri);

function Demo() {
  return (
    <>
      <Section title="사진 5장">
        <PhotoMosaic images={photos} onPress={() => {}} />
      </Section>
      <Section title="사진 1장">
        <PhotoMosaic images={photos.slice(0, 1)} onPress={() => {}} />
      </Section>
    </>
  );
}

const meta = {
  title: 'Blocks/Detail/DetailRequest',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
