import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { CreditPill } from '../../components/credit/credit';
import { demoPhotoIds, demoPhotoList, sample } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import {
  BackgroundRail,
  type BackgroundRailItem,
} from '../detail-studio/background-rail';
import { PhotoStageTemplate } from '../detail-studio/photo-stage-template';
import { StudioBar } from '../detail-studio/studio-bar';
import { CostAction, DescribeBar, MakeFrame, ResultThumbs } from './image-make';

const SCREEN = 820;
const PRODUCT = sample(demoPhotoIds.mug, 400, 500).uri;
const RESULTS = demoPhotoList.slice(0, 4).map((id, index) => ({
  key: `r${index}`,
  uri: sample(id, 400, 500).uri,
}));
const STYLES: BackgroundRailItem[] = [
  { kind: 'auto', key: 'auto', label: '자동' },
  ...demoPhotoList.slice(4, 8).map((id, index) => ({
    kind: 'image' as const,
    key: `scene${index}`,
    label: `장면 ${index + 1}`,
    uri: sample(id, 200).uri,
  })),
];

const useStyles = makeStyles(() => ({
  screen: { height: SCREEN },
}));

type Phase = 'setup' | 'making' | 'result';

function Demo() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [photo, setPhoto] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [style, setStyle] = useState('auto');
  const [typing, setTyping] = useState(false);
  const [pick, setPick] = useState('r0');
  const shown = RESULTS.find((item) => item.key === pick)?.uri ?? null;
  const make = () => {
    setPhase('making');
    setTimeout(() => setPhase('result'), 1500);
  };
  return (
    <View style={useStyles().screen}>
      <PhotoStageTemplate
        bar={
          <StudioBar
            title="AI 이미지"
            tone="surface"
            onClose={() => setPhase('setup')}
            end={<CreditPill balance={3200} onPress={() => {}} />}
          />
        }
        panel={
          phase === 'setup' && !typing ? (
            <BackgroundRail
              items={STYLES}
              value={style}
              onValueChange={setStyle}
            />
          ) : undefined
        }
        footer={
          phase === 'setup' ? (
            <>
              <DescribeBar
                value={text}
                onChangeText={setText}
                placeholder="이미지 설명"
                onAttach={() => {}}
                onFocusChange={setTyping}
              />
              {typing ? null : (
                <CostAction label="만들기" cost={600} onPress={make} />
              )}
            </>
          ) : (
            <>
              <ResultThumbs
                pending={phase === 'making'}
                items={RESULTS}
                value={pick}
                onValueChange={setPick}
                retry={{ label: '다시 만들기', cost: 600, onPress: make }}
              />
              {phase === 'making' ? (
                <CostAction
                  label="만드는 중"
                  cost={600}
                  disabled
                  onPress={() => {}}
                />
              ) : (
                <CostAction
                  label="보관함에 저장"
                  onPress={() => setPhase('setup')}
                />
              )}
            </>
          )
        }
      >
        <MakeFrame
          ratio={0.8}
          ratioLabel="4:5"
          onRatioPress={() => {}}
          uri={phase === 'result' ? shown : photo}
          pending={phase === 'making'}
          outline={phase === 'setup'}
          onAdd={() => setPhoto(PRODUCT)}
          onPhotoPress={() => setPhoto(null)}
        />
      </PhotoStageTemplate>
    </View>
  );
}

const meta = {
  title: 'Blocks/ImageMake',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Loading: StoryObj<typeof meta> = {
  render: () => (
    <CostAction label="만들기" cost={600} loading onPress={() => {}} />
  ),
};
