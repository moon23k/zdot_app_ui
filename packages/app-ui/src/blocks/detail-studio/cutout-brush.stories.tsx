import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { demoPhotoIds, sample } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import { CutoutBrush, type CutoutStroke } from './cutout-brush';

const STAGE = 520;
const PHOTO = sample(demoPhotoIds.mug, 400, 500).uri;

const START: CutoutStroke[] = [
  {
    mode: 'erase',
    size: 0.08,
    points: [
      [0.2, 0.2],
      [0.35, 0.3],
      [0.5, 0.25],
    ],
  },
  {
    mode: 'restore',
    size: 0.06,
    points: [
      [0.4, 0.7],
      [0.6, 0.75],
    ],
  },
];

const useStyles = makeStyles(() => ({ stage: { height: STAGE } }));

function Brush() {
  const [strokes, setStrokes] = useState(START);
  return (
    <View style={useStyles().stage}>
      <CutoutBrush
        cutout={PHOTO}
        source={PHOTO}
        aspectRatio={0.8}
        mode="erase"
        size={0.06}
        strokes={strokes}
        onStrokesChange={setStrokes}
        showOriginal={false}
      />
    </View>
  );
}

const meta = {
  title: 'Blocks/Detail/CutoutBrush',
  component: Brush,
} satisfies Meta<typeof Brush>;
export default meta;

export const Baseline: StoryObj<typeof meta> = {};
