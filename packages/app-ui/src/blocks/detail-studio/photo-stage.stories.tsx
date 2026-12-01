import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/button/button';
import { CreditMeter, CreditPill } from '../../components/credit/credit';
import { LinkGlyph } from '../../internal/glyphs';
import { demoPhotoIds, demoPhotoList, sample } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import { BackgroundRail, type BackgroundRailItem } from './background-rail';
import { PhotoStageTemplate } from './photo-stage-template';
import { PlacementCanvas, type Placement } from './placement-canvas';
import { RatioBar } from './ratio-bar';
import { ResultPicker } from './result-picker';
import { StudioBar } from './studio-bar';
import { ThumbRow } from './thumb-row';

const SCREEN = 820;
const PRODUCT = sample(demoPhotoIds.mug, 400, 500).uri;

const RATIOS = [
  { key: 'original', label: '원본', ratio: 0.8 },
  { key: '1:1', label: '1:1', ratio: 1 },
  { key: '4:5', label: '4:5', ratio: 0.8 },
  { key: '3:4', label: '3:4', ratio: 0.75 },
  { key: '9:16', label: '9:16', ratio: 9 / 16 },
  { key: '16:9', label: '16:9', ratio: 16 / 9 },
];

const BACKGROUNDS: BackgroundRailItem[] = [
  { kind: 'auto', key: 'auto', label: '자동' },
  ...demoPhotoList.slice(0, 4).map((id, index) => ({
    kind: 'image' as const,
    key: `scene${index}`,
    label: `장면 ${index + 1}`,
    uri: sample(id, 200).uri,
  })),
];

const useStyles = makeStyles((t) => ({
  screen: { height: SCREEN },
  pad: { padding: t.layout.screenX },
}));

function SetupScreen() {
  const [ratio, setRatio] = useState('4:5');
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [background, setBackground] = useState<string>('auto');
  const shape = RATIOS.find((item) => item.key === ratio)!.ratio;
  return (
    <View style={useStyles().screen}>
      <PhotoStageTemplate
        bar={
          <StudioBar
            title="AI 배경"
            tone="surface"
            onClose={() => {}}
            end={<CreditPill balance={1900} />}
          />
        }
        panel={
          <>
            <RatioBar items={RATIOS} value={ratio} onValueChange={setRatio} />
            <BackgroundRail
              items={BACKGROUNDS}
              value={background}
              onValueChange={setBackground}
              onAdd={() => {}}
            />
          </>
        }
        footer={
          <>
            <CreditMeter balance={1900} cost={600} />
            <Button pill steady cost={600} onPress={() => {}}>
              만들기
            </Button>
          </>
        }
      >
        <PlacementCanvas
          uri={PRODUCT}
          ratio={shape}
          aspect={0.8}
          value={placement}
          onValueChange={setPlacement}
        />
      </PhotoStageTemplate>
    </View>
  );
}

function ResultScreen({ pending = false }: { pending?: boolean }) {
  const [pick, setPick] = useState('r0');
  return (
    <View style={useStyles().screen}>
      <PhotoStageTemplate
        bar={
          <StudioBar
            title="결과"
            tone="surface"
            onClose={() => {}}
            confirm={{ label: '적용', onPress: () => {} }}
          />
        }
      >
        <ResultPicker
          pending={pending}
          items={demoPhotoList.slice(0, 4).map((id, index) => ({
            key: `r${index}`,
            uri: sample(id, 600, 750).uri,
          }))}
          value={pick}
          onValueChange={setPick}
          retry={{ label: '다시 생성', cost: 600, onPress: () => {} }}
        />
      </PhotoStageTemplate>
    </View>
  );
}

function References() {
  const [items, setItems] = useState(demoPhotoList.slice(0, 3));
  return (
    <View style={useStyles().pad}>
      <ThumbRow
        items={[
          ...items.map((id) => ({
            key: String(id),
            accessibilityLabel: '참고 이미지',
            uri: sample(id, 120).uri,
            onRemove: () => setItems((list) => list.filter((n) => n !== id)),
          })),
          { key: 'link', accessibilityLabel: '참고 링크', icon: LinkGlyph },
        ]}
        onAdd={() => {}}
      />
    </View>
  );
}

const meta = {
  title: 'Blocks/Detail/PhotoStage',
  component: SetupScreen,
} satisfies Meta<typeof SetupScreen>;
export default meta;

export const Setup: StoryObj<typeof meta> = {};
export const Result: StoryObj<typeof meta> = {
  render: () => <ResultScreen />,
};
export const Making: StoryObj<typeof meta> = {
  render: () => <ResultScreen pending />,
};
export const ReferenceRow: StoryObj<typeof meta> = {
  render: () => <References />,
};
