import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  CopyGlyph,
  EyeGlyph,
  ImageGlyph,
  LayoutGlyph,
  PaletteGlyph,
  ReturnGlyph,
  SparklesGlyph,
  TrashGlyph,
  TypeGlyph,
} from '../../internal/glyphs';
import { SpaceHandle } from '../../sortable/space-handle';
import { makeStyles } from '../../utils/styles';
import { DetailCanvas } from '../detail-editor/detail-canvas';
import {
  detailBlockSpace,
  DETAIL_TEXT_COLORS,
  type DetailBlock,
  type DetailDocValue,
  type DetailFont,
} from '../detail-editor/detail-types';
import { ProgressCapsule } from '../../charts/progress-capsule';
import { CanvasTools, RewritePager } from './canvas-tools';
import { DetailReveal } from './detail-reveal';
import { SectionEditTemplate } from './section-edit-template';
import { SpaceSheet, SpaceValueBar, StepSlider } from './space-sheet';
import { StudioBar } from './studio-bar';
import { FloatingDock, StudioDock } from './studio-dock';
import {
  AlignCenterGlyph,
  ArrowDownGlyph,
  ArrowDownToLineGlyph,
  ArrowUpGlyph,
  ArrowUpToLineGlyph,
  BoldGlyph,
  LayersGlyph,
  UnfoldVerticalGlyph,
} from './studio-glyphs';
import { StudioSheet } from './studio-sheet';
import { StyleSettings } from './style-settings';
import { studioSections } from './__stories__/studio-fixture';

const WIDTH = 390;
const BASE = 360;
const ZOOM = 0.56;

const useStyles = makeStyles((t) => ({
  phone: {
    width: WIDTH,
    height: 760,
    overflow: 'hidden',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
}));

function Phone({ children }: { children: ReactNode }) {
  const s = useStyles();
  return (
    <GestureHandlerRootView style={s.phone}>{children}</GestureHandlerRootView>
  );
}

const visible = studioSections.filter((section) => !section.hidden);

const startBlocks = (): DetailBlock[] =>
  visible.flatMap((section) =>
    section.doc.blocks.map((block) => ({
      ...block,
      id: `${section.key}-${block.id}`,
      space_top: block.space_top ?? 3,
      space_bottom: block.space_bottom ?? 3,
    }))
  );

const sections = visible.map((section) => ({
  id: section.key,
  blocks: section.doc.blocks.map((block) => `${section.key}-${block.id}`),
}));

const bar = (
  <StudioBar
    title=""
    tone="surface"
    onClose={() => {}}
    lead={[
      { key: 'undo', icon: ReturnGlyph, label: '실행 취소', onPress: () => {} },
      { key: 'redo', icon: ReturnGlyph, label: '다시 실행', mirror: true },
    ]}
    tools={[
      { key: 'preview', icon: EyeGlyph, label: '미리보기', onPress: () => {} },
    ]}
    action={{ label: '저장', onPress: () => {} }}
  />
);

const dockItems = (active?: string) =>
  [
    { key: 'style', icon: PaletteGlyph, label: '스타일' },
    { key: 'section', icon: LayersGlyph, label: '섹션' },
    { key: 'photo', icon: ImageGlyph, label: '사진' },
    { key: 'text', icon: TypeGlyph, label: '글' },
    { key: 'space', icon: UnfoldVerticalGlyph, label: '간격' },
  ].map((item) => ({
    ...item,
    active: item.key === active,
    onPress: () => {},
  }));

const sectionTools = [
  { key: 'layout', icon: LayoutGlyph, label: '다른 배치', onPress: () => {} },
  { key: 'up', icon: ArrowUpGlyph, label: '위로', onPress: () => {} },
  { key: 'down', icon: ArrowDownGlyph, label: '아래로', onPress: () => {} },
  { key: 'copy', icon: CopyGlyph, label: '복제', onPress: () => {} },
  {
    key: 'remove',
    icon: TrashGlyph,
    label: '삭제',
    tone: 'danger' as const,
    divided: true,
    onPress: () => {},
  },
];

function setEdge(
  blocks: DetailBlock[],
  ids: readonly string[],
  kind: 'top' | 'bottom' | 'gap',
  value: number
): DetailBlock[] {
  const last = ids.length - 1;
  return blocks.map((block) => {
    const at = ids.indexOf(block.id);
    if (at < 0) return block;
    if (kind === 'top')
      return at === 0 ? { ...block, space_top: value } : block;
    if (kind === 'bottom')
      return at === last ? { ...block, space_bottom: value } : block;
    return {
      ...block,
      space_top: at > 0 ? 0 : block.space_top,
      space_bottom: at < last ? value : block.space_bottom,
    };
  });
}

function CanvasScreen({ initial }: { initial: string | null }) {
  const [blocks, setBlocks] = useState(startBlocks);
  const [picked, setPicked] = useState<string | null>(initial);
  const [dragging, setDragging] = useState(false);
  const [moved, setMoved] = useState(false);
  const doc: DetailDocValue = useMemo(() => ({ blocks }), [blocks]);
  const section = sections.find((x) => x.id === picked);
  const ids = section?.blocks ?? [];
  const first = blocks.find((b) => b.id === ids[0]);
  const last = blocks.find((b) => b.id === ids[ids.length - 1]);
  const dock =
    section && moved && !dragging ? (
      <SpaceValueBar
        items={[
          {
            key: 'top',
            icon: ArrowUpToLineGlyph,
            label: '위 여백',
            value: String(detailBlockSpace(first?.space_top)),
          },
          {
            key: 'bottom',
            icon: ArrowDownToLineGlyph,
            label: '아래 여백',
            value: String(detailBlockSpace(last?.space_bottom)),
          },
        ]}
        onReset={() => {
          setBlocks(startBlocks());
          setMoved(false);
        }}
      />
    ) : (
      <StudioDock floating items={dockItems(section ? 'section' : undefined)} />
    );
  return (
    <Phone>
      <SectionEditTemplate
        bar={bar}
        dock={dock}
        scrollLocked={dragging}
        float={section ? <CanvasTools items={sectionTools} /> : undefined}
      >
        <DetailCanvas
          doc={doc}
          mode="edit"
          scale={WIDTH / BASE}
          sections={sections}
          section={picked}
          onSectionPress={(id) => {
            setMoved(false);
            setPicked((now) => (now === id ? null : id));
          }}
          renderEdge={(edge) => (
            <SpaceHandle
              edge={edge}
              onStart={() => setDragging(true)}
              onChange={(value) => {
                setMoved(true);
                setBlocks((now) => setEdge(now, ids, edge.kind, value));
              }}
              onEnd={() => setDragging(false)}
            />
          )}
        />
      </SectionEditTemplate>
    </Phone>
  );
}

function TextScreen({ rewrite }: { rewrite: boolean }) {
  const blocks = startBlocks();
  const block = blocks[0]!;
  const layer = block.layers.find((l) => l.type === 'text')!;
  const [index, setIndex] = useState(1);
  const versions = [layer.text ?? '', '하루를 정리하는 저녁의 작은 불빛'];
  return (
    <Phone>
      <SectionEditTemplate
        bar={bar}
        float={
          rewrite ? (
            <RewritePager
              index={index}
              count={versions.length}
              onIndexChange={setIndex}
              onApply={() => {}}
            />
          ) : (
            <CanvasTools
              items={[
                {
                  key: 'bold',
                  icon: BoldGlyph,
                  label: '굵게',
                  onPress: () => {},
                },
                {
                  key: 'color',
                  swatch: DETAIL_TEXT_COLORS[0]!.value,
                  label: '색',
                  onPress: () => {},
                },
                {
                  key: 'align',
                  icon: AlignCenterGlyph,
                  label: '정렬',
                  onPress: () => {},
                },
                {
                  key: 'ai',
                  icon: SparklesGlyph,
                  label: 'AI 글',
                  tone: 'accent',
                  divided: true,
                  onPress: () => {},
                },
              ]}
            />
          )
        }
      >
        <DetailCanvas
          doc={{ blocks }}
          mode="edit"
          scale={WIDTH / BASE}
          sections={sections}
          focus={{
            block: block.id,
            layer: layer.id,
            ...(rewrite
              ? {
                  result: {
                    text: versions[index]!,
                    index,
                    count: versions.length,
                    onIndexChange: setIndex,
                  },
                }
              : {
                  input: {
                    value: layer.text ?? '',
                    onChangeText: () => {},
                    active: false,
                  },
                }),
          }}
        />
      </SectionEditTemplate>
    </Phone>
  );
}

function SpacingScreen() {
  const [level, setLevel] = useState(2);
  const space = [1, 2, 3, 5, 7][level]!;
  const blocks = startBlocks().map((block) => ({
    ...block,
    space_top: space,
    space_bottom: space,
  }));
  return (
    <Phone>
      <SectionEditTemplate
        bar={bar}
        frame={WIDTH * ZOOM}
        sheet={
          <SpaceSheet
            open
            value={level}
            onChange={setLevel}
            onCancel={() => {}}
            onDone={() => {}}
          />
        }
      >
        <DetailCanvas
          doc={{ blocks }}
          mode="edit"
          scale={(WIDTH * ZOOM) / BASE}
        />
      </SectionEditTemplate>
    </Phone>
  );
}

function StyleScreen() {
  const [color, setColor] = useState(DETAIL_TEXT_COLORS[0]!.value);
  const [font, setFont] = useState<DetailFont>('serif');
  return (
    <Phone>
      <SectionEditTemplate
        bar={bar}
        sheet={
          <StudioSheet open title="스타일" onClose={() => {}}>
            <StyleSettings
              color={color}
              colors={DETAIL_TEXT_COLORS}
              onColorChange={setColor}
              font={font}
              onFontChange={setFont}
              sample="가"
            />
          </StudioSheet>
        }
      >
        <DetailCanvas doc={{ blocks: startBlocks() }} scale={WIDTH / BASE} />
      </SectionEditTemplate>
    </Phone>
  );
}

function SliderScreen() {
  const [value, setValue] = useState(1);
  return (
    <StepSlider
      value={value}
      steps={5}
      onChange={setValue}
      accessibilityLabel="간격"
    />
  );
}

const GENERATING = ['사진', '글', '구성', '마무리'];
const TICK = 600;

function GeneratingScreen() {
  const [at, setAt] = useState(0);
  const doc = useMemo(() => ({ blocks: startBlocks() }), []);
  useEffect(() => {
    if (at >= GENERATING.length) return;
    const timer = setTimeout(() => setAt((n) => n + 1), TICK);
    return () => clearTimeout(timer);
  }, [at]);
  const done = at >= GENERATING.length;
  const steps = GENERATING.map((label, index) => ({
    key: label,
    label,
    value: index < at ? 1 : index === at ? 0.5 : 0,
  }));
  return (
    <Phone>
      <SectionEditTemplate
        bar={<StudioBar title="상세페이지" onClose={() => {}} />}
        dock={
          <FloatingDock>
            <ProgressCapsule
              value={done ? 1 : (at + 0.5) / GENERATING.length}
              steps={steps}
              done={done}
              onPress={done ? () => setAt(0) : undefined}
            />
          </FloatingDock>
        }
      >
        <DetailReveal ready={done}>
          <DetailCanvas doc={doc} scale={WIDTH / BASE} />
        </DetailReveal>
      </SectionEditTemplate>
    </Phone>
  );
}

const meta = {
  title: 'Blocks/Detail/Canvas',
  component: CanvasScreen,
  args: { initial: null },
} satisfies Meta<typeof CanvasScreen>;
export default meta;

export const Canvas: StoryObj<typeof meta> = {};
export const SectionPicked: StoryObj<typeof meta> = {
  args: { initial: visible[1]?.key ?? null },
};
export const TextTools: StoryObj<typeof meta> = {
  render: () => <TextScreen rewrite={false} />,
};
export const Rewrite: StoryObj<typeof meta> = {
  render: () => <TextScreen rewrite />,
};
export const Spacing: StoryObj<typeof meta> = {
  render: () => <SpacingScreen />,
};
export const Style: StoryObj<typeof meta> = {
  render: () => <StyleScreen />,
};
export const Steps: StoryObj<typeof meta> = {
  render: () => <SliderScreen />,
};
export const Generating: StoryObj<typeof meta> = {
  render: () => <GeneratingScreen />,
};
