import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { demoPhotoIds, demoPhotoList, sample } from '../../__stories__/helpers';
import { ChipGroup } from '../../components/chip-group/chip-group';
import { CreditPill } from '../../components/credit/credit';
import { Slider } from '../../components/slider/slider';
import {
  DropletGlyph,
  EraserGlyph,
  ShareGlyph,
  SparklesGlyph,
  SunGlyph,
  TrashGlyph,
} from '../../internal/glyphs';
import { makeStyles } from '../../utils/styles';
import { CropStage } from './crop-stage';
import {
  BagGlyph,
  CalendarGlyph,
  ContrastGlyph,
  InfoGlyph,
  SlidersGlyph,
} from './edit-glyphs';
import {
  CandidateRail,
  EditPhoto,
  RoundTools,
  type CandidateItem,
} from './edit-parts';
import { ResultThumbs } from '../image-make';
import { PromptBar } from '../prompt-bar/prompt-bar';
import {
  FilmStrip,
  PhotoActionBar,
  PhotoBrowseTemplate,
  PhotoInfoRows,
} from './photo-browse-template';
import {
  EditBar,
  EditFooter,
  EditTabs,
  PhotoEditTemplate,
} from './photo-edit-template';
import { FileGlyph, ReturnGlyph } from '../../internal/glyphs';

const SCREEN = 760;
const PHOTO = sample(demoPhotoIds.mug, 600, 750).uri;
const STRIP = demoPhotoList.slice(0, 9).map((id, i) => ({
  key: `p${i}`,
  uri: sample(id, 160).uri,
  aspectRatio: i === 4 ? 0.8 : 1,
}));

const useStyles = makeStyles((t) => ({
  screen: { height: SCREEN, maxWidth: 400, backgroundColor: t.colors.surface },
  gap: { height: t.space[3] },
}));

type Tab = 'suggest' | 'background' | 'crop' | 'adjust';

const TABS = [
  { value: 'suggest' as const, label: '추천', icon: SparklesGlyph },
  { value: 'background' as const, label: '배경' },
  { value: 'crop' as const, label: '자르기' },
  { value: 'adjust' as const, label: '조정' },
];

const CANDIDATES: CandidateItem[] = [
  { kind: 'image', key: 'clear', label: '투명', uri: PHOTO, checker: true },
  ...demoPhotoList.slice(0, 3).map((id, i) => ({
    kind: 'image' as const,
    key: `scene${i}`,
    label: `배경 ${i + 1}`,
    uri: sample(id, 160).uri,
  })),
  { kind: 'text', key: 'custom', label: '사용자 지정' },
];

function Browse() {
  const s = useStyles();
  const [info, setInfo] = useState(false);
  const [current, setCurrent] = useState('p4');
  return (
    <View style={s.screen}>
      <PhotoBrowseTemplate
        uri={PHOTO}
        aspectRatio={0.8}
        strip={STRIP}
        current={current}
        onStripPress={setCurrent}
        info={
          info
            ? [
                {
                  key: 'date',
                  icon: CalendarGlyph,
                  label: '12월 16일 화요일 오후 2:10',
                },
                { key: 'size', icon: FileGlyph, label: '1080 × 1350 · 0.8MB' },
                {
                  key: 'origin',
                  icon: ReturnGlyph,
                  label: '원본',
                  uri: PHOTO,
                  onPress: () => {},
                },
                {
                  key: 'usage',
                  icon: BagGlyph,
                  label: '화이트 레터링 케이크',
                  uri: PHOTO,
                },
              ]
            : null
        }
        actions={[
          { key: 'share', icon: ShareGlyph, label: '공유', onPress: () => {} },
          { key: 'edit', icon: SlidersGlyph, label: '수정', onPress: () => {} },
          {
            key: 'info',
            icon: InfoGlyph,
            label: '정보',
            active: info,
            onPress: () => setInfo(!info),
          },
          { key: 'delete', icon: TrashGlyph, label: '삭제', onPress: () => {} },
        ]}
      />
    </View>
  );
}

function Edit() {
  const s = useStyles();
  const [tab, setTab] = useState<Tab>('suggest');
  const [pick, setPick] = useState<string | null>('scene2');
  const [result, setResult] = useState('r0');
  const [ratio, setRatio] = useState<string | null>('square');
  const [level, setLevel] = useState(0.2);
  const [tool, setTool] = useState('brightness');
  const tools =
    tab === 'suggest' ? (
      <RoundTools
        items={[
          {
            key: 'enhance',
            icon: SunGlyph,
            label: '보정',
            cost: 100,
            onPress: () => {},
          },
          {
            key: 'cutout',
            icon: EraserGlyph,
            label: '배경 지우기',
            cost: 100,
            onPress: () => {},
          },
        ]}
      />
    ) : tab === 'background' ? (
      <>
        <CandidateRail
          items={CANDIDATES}
          value={pick}
          onValueChange={setPick}
        />
        <View style={s.gap} />
        <PromptBar
          value=""
          onChangeText={() => {}}
          onSend={() => {}}
          placeholder="장면 설명"
          cost={600}
          ready
        />
        <View style={s.gap} />
        <ResultThumbs
          items={demoPhotoList
            .slice(0, 4)
            .map((id, i) => ({ key: `r${i}`, uri: sample(id, 160).uri }))}
          value={result}
          onValueChange={setResult}
          retry={{ label: '다시 만들기', cost: 600, onPress: () => {} }}
        />
      </>
    ) : tab === 'crop' ? (
      <ChipGroup
        scroll
        items={[
          { value: 'free', label: '자유' },
          { value: 'original', label: '원본' },
          { value: 'square', label: '정사각형' },
          { value: '4:5', label: '4:5' },
          { value: '9:16', label: '9:16' },
        ]}
        value={ratio}
        onValueChange={setRatio}
      />
    ) : (
      <>
        <RoundTools
          labels="active"
          items={[
            {
              key: 'brightness',
              icon: SunGlyph,
              label: '밝기',
              active: tool === 'brightness',
              onPress: () => setTool('brightness'),
            },
            {
              key: 'contrast',
              icon: ContrastGlyph,
              label: '대비',
              active: tool === 'contrast',
              onPress: () => setTool('contrast'),
            },
            {
              key: 'saturation',
              icon: DropletGlyph,
              label: '채도',
              active: tool === 'saturation',
              onPress: () => setTool('saturation'),
            },
          ]}
        />
        <Slider
          value={level}
          min={-1}
          max={1}
          onChange={setLevel}
          accessibilityLabel="밝기"
          size="sm"
        />
      </>
    );
  return (
    <View style={s.screen}>
      <PhotoEditTemplate
        bar={
          <EditBar
            onUndo={() => {}}
            onCompare={() => {}}
            end={<CreditPill balance={2000} onPress={() => {}} />}
          />
        }
        tools={tools}
        tabs={<EditTabs items={TABS} value={tab} onValueChange={setTab} />}
        footer={
          <EditFooter
            cancel={{ label: '취소', onPress: () => {} }}
            done={{ label: '사본 저장', onPress: () => {} }}
          />
        }
      >
        {tab === 'crop' ? (
          <CropStage
            key={ratio ?? 'free'}
            uri={PHOTO}
            ratio={0.8}
            aspect={ratio === 'free' ? null : ratio === 'square' ? 1 : 0.8}
            onChange={() => {}}
          />
        ) : (
          <EditPhoto
            uri={PHOTO}
            aspectRatio={0.8}
            levels={
              tab === 'adjust'
                ? {
                    brightness: tool === 'brightness' ? level : 0,
                    contrast: tool === 'contrast' ? level : 0,
                    saturation: tool === 'saturation' ? level : 0,
                  }
                : null
            }
          />
        )}
      </PhotoEditTemplate>
    </View>
  );
}

const meta = {
  title: 'Blocks/PhotoEdit',
  component: Browse,
} satisfies Meta<typeof Browse>;
export default meta;

export const Viewer: StoryObj<typeof meta> = {};
export const Editor: StoryObj<typeof meta> = { render: () => <Edit /> };

export const Parts: StoryObj<typeof meta> = {
  render: () => (
    <View>
      <FilmStrip items={STRIP} current="p4" onPress={() => {}} />
      <PhotoInfoRows
        rows={[
          {
            key: 'date',
            icon: CalendarGlyph,
            label: '12월 16일 화요일 오후 2:10',
          },
          { key: 'origin', icon: ReturnGlyph, label: '원본', uri: PHOTO },
        ]}
      />
      <PhotoActionBar
        actions={[
          { key: 'share', icon: ShareGlyph, label: '공유', onPress: () => {} },
          {
            key: 'info',
            icon: InfoGlyph,
            label: '정보',
            active: true,
            onPress: () => {},
          },
        ]}
      />
    </View>
  ),
};
