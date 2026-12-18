import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { demoPhotoIds, demoPhotoList, sample } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import {
  BackgroundRail,
  type BackgroundRailItem,
} from '../detail-studio/background-rail';
import { PhotoStageTemplate } from '../detail-studio/photo-stage-template';
import { StudioBar } from '../detail-studio/studio-bar';
import { PromptBar } from '../prompt-bar/prompt-bar';
import { MakeFrame, RatioPopover, ResultThumbs } from './image-make';
import { SuggestRail } from './suggest-rail';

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

const RATIOS = [
  { key: '1:1', label: '1:1', ratio: 1 },
  { key: '4:5', label: '4:5', ratio: 4 / 5 },
  { key: '3:4', label: '3:4', ratio: 3 / 4 },
  { key: '9:16', label: '9:16', ratio: 9 / 16 },
  { key: '16:9', label: '16:9', ratio: 16 / 9 },
];

function Demo() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [photo, setPhoto] = useState<string | null>(PRODUCT);
  const [text, setText] = useState('');
  const [style, setStyle] = useState('scene0');
  const [ratio, setRatio] = useState('4:5');
  const [ratioOpen, setRatioOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [pick, setPick] = useState('r0');
  const shown = RESULTS.find((item) => item.key === pick)?.uri ?? null;
  const value = RATIOS.find((item) => item.key === ratio)?.ratio ?? 0.8;
  const make = () => {
    setPhase('making');
    setTimeout(() => setPhase('result'), 1500);
  };
  const setup = phase === 'setup';
  return (
    <View style={useStyles().screen}>
      <PhotoStageTemplate
        backdrop="desk"
        bar={
          <StudioBar
            title="AI 이미지"
            tone="surface"
            onClose={() => setPhase('setup')}
            action={
              phase === 'result'
                ? { label: '저장', onPress: () => setPhase('setup') }
                : undefined
            }
          />
        }
        float={
          setup ? (
            typing || !photo || ratioOpen ? null : (
              <BackgroundRail
                items={STYLES}
                value={style}
                onValueChange={setStyle}
              />
            )
          ) : (
            <ResultThumbs
              pending={phase === 'making'}
              items={RESULTS}
              value={pick}
              onValueChange={setPick}
            />
          )
        }
        overlay={
          <RatioPopover
            open={ratioOpen}
            items={RATIOS}
            value={ratio}
            onValueChange={(key) => {
              setRatio(key);
              setRatioOpen(false);
            }}
            onClose={() => setRatioOpen(false)}
          />
        }
        footer={
          <PromptBar
            value={text}
            onChangeText={setText}
            onSend={make}
            placeholder="이미지 설명"
            onAttach={() => {}}
            attachments={
              photo
                ? [
                    {
                      key: 'p',
                      label: '참고 이미지',
                      uri: PRODUCT,
                      onRemove: () => setPhoto(null),
                    },
                  ]
                : []
            }
            onFocusChange={setTyping}
            loading={phase === 'making'}
            ratio={{
              label: ratio,
              value,
              open: ratioOpen,
              onPress: () => setRatioOpen(!ratioOpen),
            }}
            cost={600}
            again={phase === 'result'}
            ready={phase === 'result' || !!text.trim()}
          />
        }
      >
        <MakeFrame
          ratio={value}
          ratioLabel={ratio}
          showRatio={false}
          uri={phase === 'result' ? shown : photo}
          pending={phase === 'making'}
          fill={phase === 'result' ? 'cover' : 'contain'}
          align="top"
          outline={setup && !photo}
          onAdd={() => setPhoto(PRODUCT)}
          onPhotoPress={setup ? () => setPhoto(null) : undefined}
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

export const Suggest: StoryObj<typeof meta> = {
  render: () => (
    <SuggestRail
      items={[
        {
          key: 'new',
          tag: '새 상품',
          label: '스톤 머그 새로 나왔어요',
          uri: PRODUCT,
          onPress: () => {},
        },
        {
          key: 'coupon',
          tag: '쿠폰',
          label: '베리 타르트 10% 할인',
          uri: RESULTS[1]?.uri,
          onPress: () => {},
        },
        {
          key: 'restock',
          tag: '재입고',
          label: '버터 크루아상 다시 들어왔어요',
          uri: RESULTS[2]?.uri,
          onPress: () => {},
        },
      ]}
    />
  ),
};
