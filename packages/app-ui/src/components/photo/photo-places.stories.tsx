import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import {
  demoPhotoIds,
  demoProducts,
  demoStoreNames,
  Row,
  sample,
  Section,
} from '../../__stories__/helpers';
import { CloseGlyph } from '../../internal/glyphs';
import { Photo } from './photo';
import {
  PhotoAction,
  PhotoBadge,
  PhotoCaption,
  PhotoCount,
  PhotoDuration,
  PhotoPlay,
  PhotoSource,
  PhotoThumb,
} from './photo-pieces';

const wide = { width: 328 };
const square = { width: 148 };
const noop = () => {};

function Demo() {
  return (
    <Section title="사진 안 자리">
      <View style={wide}>
        <Photo
          source={sample(demoPhotoIds.clothes, 656)}
          accessibilityLabel={demoProducts.shirt}
          topStart={<PhotoBadge>판매 중</PhotoBadge>}
          topEnd={
            <PhotoAction
              icon={CloseGlyph}
              accessibilityLabel="사진 지우기"
              onPress={noop}
            />
          }
          bottomEnd={<PhotoCount current={1} total={5} />}
          bottomBar={<PhotoCaption text={demoProducts.long} />}
        />
      </View>
    </Section>
  );
}

function PiecesDemo() {
  return (
    <Row>
      <View style={square}>
        <Photo
          source={sample(demoPhotoIds.clothes)}
          topStart={<PhotoBadge>품절</PhotoBadge>}
        />
      </View>
      <View style={square}>
        <Photo
          source={sample(demoPhotoIds.latte)}
          bottomEnd={<PhotoCount more={4} />}
        />
      </View>
      <View style={square}>
        <Photo
          source={sample(demoPhotoIds.cafe)}
          center={<PhotoPlay />}
          bottomEnd={<PhotoDuration>0:12</PhotoDuration>}
        />
      </View>
      <View style={square}>
        <Photo
          source={sample(demoPhotoIds.camera)}
          bottomStart={
            <PhotoSource
              name={demoStoreNames.living}
              uri={sample(demoPhotoIds.avatar, 60).uri}
            />
          }
        />
      </View>
      <View style={square}>
        <Photo
          source={sample(demoPhotoIds.mug)}
          topEnd={
            <PhotoAction
              icon={CloseGlyph}
              accessibilityLabel="사진 지우기"
              onPress={noop}
            />
          }
        />
      </View>
      <View style={square}>
        <Photo
          source={sample(demoPhotoIds.desk)}
          bottomBar={<PhotoCaption text={demoProducts.notebook} />}
        />
      </View>
      <View style={square}>
        <Photo
          source={sample(demoPhotoIds.flatlay)}
          bottomStart={<PhotoThumb source={sample(demoPhotoIds.clothes, 80)} />}
        />
      </View>
    </Row>
  );
}

const meta = {
  title: 'Components/PhotoPlaces',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Places: StoryObj<typeof meta> = {};

export const Pieces: StoryObj<typeof meta> = {
  render: () => <PiecesDemo />,
};
