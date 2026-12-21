import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useEffect, useState } from 'react';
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
import { FileGlyph, ImageGlyph, LayoutGlyph } from '../../internal/glyphs';
import { MakeFrame, MakeViewer, RatioPopover } from './image-make';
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

const LANDS = [0.5, 0.65, 0.85, 1];

function Demo() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [photo, setPhoto] = useState<string | null>(PRODUCT);
  const [text, setText] = useState('');
  const [style, setStyle] = useState('scene0');
  const [ratio, setRatio] = useState('4:5');
  const [ratioOpen, setRatioOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const value = RATIOS.find((item) => item.key === ratio)?.ratio ?? 0.8;
  useEffect(() => {
    if (phase !== 'making') return;
    const timer = setInterval(
      () =>
        setElapsed((now) => {
          const next = Math.min(1, now + 0.05);
          if (next >= 1) setPhase('result');
          return next;
        }),
      150
    );
    return () => clearInterval(timer);
  }, [phase]);
  const make = () => {
    setElapsed(0);
    setPhase('making');
  };
  const setup = phase === 'setup';
  const cells = setup
    ? null
    : RESULTS.map((item, index) => {
        const land = LANDS[index] ?? 1;
        const done = phase === 'result' || elapsed >= land;
        return {
          key: item.key,
          label: `${index + 1}번 이미지`,
          uri: done ? item.uri : null,
          progress: done ? null : Math.min(0.95, elapsed / land),
          onPress: () => {},
        };
      });
  return (
    <View style={useStyles().screen}>
      <PhotoStageTemplate
        bleed
        bar={
          <StudioBar
            title="AI 이미지"
            tone="surface"
            onClose={() => setPhase('setup')}
          />
        }
        float={
          setup && !typing && photo && !ratioOpen ? (
            <BackgroundRail
              items={STYLES}
              value={style}
              onValueChange={setStyle}
            />
          ) : null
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
            count={{ label: '4장', onPress: () => {} }}
            cost={600}
            ready={!!text.trim()}
          />
        }
      >
        <MakeFrame
          ratio={value}
          ratioLabel={ratio}
          showRatio={false}
          uri={photo}
          source={photo}
          cells={cells}
          notice={phase === 'result' ? '보관함에 저장됨' : null}
          fill="cover"
          outline={setup && !photo}
          onAdd={() => setPhoto(PRODUCT)}
          onPhotoPress={setup ? () => setPhoto(null) : undefined}
        />
      </PhotoStageTemplate>
    </View>
  );
}

function ViewerDemo() {
  const [index, setIndex] = useState(1);
  return (
    <View style={useStyles().screen}>
      <StudioBar title="AI 이미지" tone="surface" onClose={() => {}} />
      <MakeViewer
        items={RESULTS}
        index={index}
        onIndexChange={setIndex}
        ratio={0.8}
        actions={[
          {
            key: 'main',
            icon: ImageGlyph,
            label: '대표 사진',
            onPress: () => {},
          },
          {
            key: 'detail',
            icon: FileGlyph,
            label: '상세페이지',
            onPress: () => {},
          },
          { key: 'popup', icon: LayoutGlyph, label: '팝업', onPress: () => {} },
        ]}
      />
    </View>
  );
}

const meta = {
  title: 'Blocks/ImageMake',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Viewer: StoryObj<typeof meta> = {
  render: () => <ViewerDemo />,
};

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
