import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Row, sample } from '../../__stories__/helpers';
import { Button } from '../../components/button/button';
import { Text } from '../../components/text/text';
import { CopyGlyph } from '../../internal/glyphs';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import { PhotoViewer, type PhotoViewerItem } from './photo-viewer';

const items: PhotoViewerItem[] = [
  { key: 'a', label: '리뷰 사진 1', aspectRatio: 0.9, ...sample(30, 720, 800) },
  { key: 'b', label: '리뷰 사진 2', aspectRatio: 0.9, ...sample(42, 720, 800) },
  { key: 'c', label: '리뷰 사진 3', aspectRatio: 1, ...sample(63, 800, 800) },
  {
    key: 'd',
    label: '리뷰 사진 4',
    aspectRatio: 0.75,
    ...sample(75, 600, 800),
  },
];

function Copy() {
  const t = useTheme();
  return (
    <PressableBase accessibilityLabel="복사" feedback="small">
      <CopyGlyph color={t.icon.strong} size={t.iconSize.lg} />
    </PressableBase>
  );
}

function Demo() {
  const [open, setOpen] = useState(true);
  const [index, setIndex] = useState(1);
  return (
    <Row>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        사진 보기
      </Button>
      <PhotoViewer
        open={open}
        onClose={() => setOpen(false)}
        items={items}
        index={index}
        onIndexChange={setIndex}
        end={<Copy />}
        info={
          <>
            <Text tone="title" weight="medium">
              김단골 · 12월 15일
            </Text>
            <Text variant="label" tone="muted">
              6–20개 · 연출 컷 · 서울 성동구
            </Text>
          </>
        }
      />
    </Row>
  );
}

const meta = {
  title: 'Blocks/PhotoViewer',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
