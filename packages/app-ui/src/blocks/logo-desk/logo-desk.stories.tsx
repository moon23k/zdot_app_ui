import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { DeskButton, DeskScreen, DeskSheetBody } from './desk-screen';
import { DotPattern, DotSurface } from './dot-surface';
import { ChoiceRow, EditChoices, type EditKind } from './edit-choices';
import { FloatingCard } from './floating-card';
import { HeaderSlot } from './header-slot';
import { LogoSpread, type DeskLogo } from './logo-spread';
import { RequestStrip } from './request-strip';
import { SaveStage } from './save-stage';
import { StoreFacts } from './store-facts';
import { StyleFan } from './style-fan';
import { PileBoard, PileRow, TurnPile } from './turn-pile';

const art = (n: number) => `https://picsum.photos/seed/logo${n}/300/300`;
const palette = ['#ED6431', '#1A1A1A', '#FFB81C', '#FAFAFA'];
const logos: DeskLogo[] = [0, 1, 2, 3].map((i) => ({
  key: `l${i}`,
  uri: art(i),
  tint: palette[i % 3],
  palette,
  shape: i < 2 ? 'lockup' : 'emblem',
  label: `로고 ${i + 1}`,
}));
const pending = logos.map((logo) => ({
  ...logo,
  uri: undefined,
  pending: true,
}));
const strip = {
  kind: 'create' as const,
  styles: [art(10), art(11)],
  forms: [art(12), art(13)],
  colors: palette,
};
const frame = { height: 844, width: 390 };

function Desk() {
  const [lifted, setLifted] = useState<string | null>(null);
  return (
    <View style={frame}>
      <DeskScreen
        left={{ icon: 'close', label: '닫기', onPress: () => {} }}
        right={{ icon: 'expand', label: '모아 보기', onPress: () => {} }}
        footer={
          <>
            <DeskButton icon="sparkles" label="수정" onPress={() => {}} />
            <DeskButton
              kind="accent"
              icon="check"
              label="채택"
              disabled={!lifted}
              onPress={() => {}}
            />
          </>
        }
      >
        <PileRow>
          <TurnPile logos={logos} label="1번째 결과" />
        </PileRow>
        <LogoSpread items={logos} lifted={lifted} onLift={setLifted} lower />
      </DeskScreen>
    </View>
  );
}

function Making() {
  return (
    <View style={frame}>
      <DeskScreen footer={<RequestStrip {...strip} size="lg" />}>
        <LogoSpread items={pending} />
      </DeskScreen>
    </View>
  );
}

function Start() {
  const [form, setForm] = useState('mixed');
  const [picked, setPicked] = useState<string[]>(['retro']);
  const styles = [
    'simple',
    'modern',
    'retro',
    'elegant',
    'vintage',
    'mascot',
  ].map((key, i) => ({
    key,
    label: key,
    uris: [art(20 + i), art(30 + i), art(40 + i)],
  }));
  return (
    <View style={{ flexDirection: 'row', gap: 16 }}>
      <View style={frame}>
        <DeskScreen
          footer={<DeskButton icon="check" label="확인" onPress={() => {}} />}
        >
          <StoreFacts name="자사닷" palette={palette} />
        </DeskScreen>
      </View>
      <View style={frame}>
        <DeskScreen
          footer={<DeskButton kind="cost" label="800원" onPress={() => {}} />}
        >
          <StyleFan
            forms={['mixed', 'text', 'icon', 'badge'].map((key, i) => ({
              key,
              label: key,
              uris: [art(50 + i)],
            }))}
            form={form}
            onForm={setForm}
            styles={styles}
            picked={picked}
            onToggle={(key) =>
              setPicked((now) =>
                now.includes(key) ? now.filter((k) => k !== key) : [...now, key]
              )
            }
          />
        </DeskScreen>
      </View>
    </View>
  );
}

function Edit() {
  const [kind, setKind] = useState<EditKind | null>('swap');
  return (
    <View style={[frame, { height: 520 }]}>
      <DotPattern tone="sheet" />
      <DeskSheetBody>
        <EditChoices
          value={kind}
          onChange={setKind}
          current={logos}
          styles={strip.styles}
          colors={palette}
          base={logos[0]}
        />
        <ChoiceRow
          items={[
            { key: 'form', label: '형태', uris: strip.forms },
            { key: 'style', label: '스타일', uris: strip.styles, round: true },
            { key: 'color', label: '색', colors: palette },
          ]}
          selected={['color']}
          onPress={() => {}}
        />
        <ChoiceRow
          items={[
            { key: 'a', label: '색 1', colors: palette },
            {
              key: 'b',
              label: '색 2',
              colors: ['#1F8A4C', '#1A1A1A', '#FFB81C'],
            },
          ]}
          selected={['b']}
          onPress={() => {}}
          tall
        />
        <DeskButton kind="cost" label="800원" onPress={() => {}} />
      </DeskSheetBody>
    </View>
  );
}

function History() {
  return (
    <View style={frame}>
      <DeskScreen scroll>
        <PileBoard
          piles={[0, 1].map((i) => ({
            key: `t${i}`,
            logos,
            request: {
              ...strip,
              kind: i ? 'swap' : 'create',
              changed: i ? 'color' : null,
            },
            current: i === 1,
            label: `${i + 1}번째 결과`,
          }))}
          onRestore={() => {}}
          onRollback={() => {}}
          rollbackLabel="스타일로 되돌리기"
        />
      </DeskScreen>
    </View>
  );
}

function Keep() {
  return (
    <View style={{ flexDirection: 'row', gap: 16 }}>
      <View style={frame}>
        <DeskScreen
          footer={
            <DeskButton
              kind="accent"
              icon="download"
              label="저장"
              onPress={() => {}}
            />
          }
        >
          <SaveStage
            uri={art(1)}
            tint={palette[0]}
            legal="만든 로고의 소유권은 사장님께 있어요"
            label="로고"
            saved={1}
            savedLabel="사진 1장 저장"
          />
        </DeskScreen>
      </View>
      <View style={frame}>
        <DotSurface>
          <HeaderSlot
            logo={art(1)}
            tint={palette[0]}
            applied
            label="스토어 머리"
            scenes={[1, 2, 3].map((i) => ({
              key: `s${i}`,
              uri: art(60 + i),
              label: `장면 ${i}`,
            }))}
          />
        </DotSurface>
      </View>
      <FloatingCard width={120} rotate={-4} tint={palette[0]} selected />
    </View>
  );
}

const meta = {
  title: 'Blocks/Logo/LogoDesk',
  component: Desk,
} satisfies Meta<typeof Desk>;
export default meta;

export const Spread: StoryObj<typeof meta> = {};
export const Generating: StoryObj<typeof meta> = { render: () => <Making /> };
export const ConfirmAndStyle: StoryObj<typeof meta> = {
  render: () => <Start />,
};
export const EditSheet: StoryObj<typeof meta> = { render: () => <Edit /> };
export const Piles: StoryObj<typeof meta> = { render: () => <History /> };
export const SaveAndApply: StoryObj<typeof meta> = { render: () => <Keep /> };
