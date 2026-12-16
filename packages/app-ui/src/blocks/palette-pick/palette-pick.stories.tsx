import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { sample, Section } from '../../__stories__/helpers';
import { ColorNoteGrid } from './color-note-grid';
import { MoodGrid, MoodStrip } from './mood-grid';
import { PaletteHero } from './palette-hero';
import { RoleSlots } from './role-slots';
import { RoleTabs, ToneRow, ToneHead } from './tone-rows';

const photo = (id: number) => ({ uri: sample(id, 300).uri });

const moods = [
  {
    key: '01',
    label: '웜 뮤트 라이트',
    photos: [photo(225), photo(250), photo(292)],
  },
  {
    key: '02',
    label: '웜 뮤트 딥',
    photos: [photo(312), photo(318), photo(326)],
  },
  {
    key: '03',
    label: '쿨 뮤트 라이트',
    photos: [photo(338), photo(342), photo(355)],
  },
];

const notes = [
  {
    key: 'a',
    color: '#9A6A63',
    code: 'RR 57',
    name: 'RAW CEDAR',
    nameKo: '로 시더',
  },
  {
    key: 'b',
    color: '#8C7056',
    code: 'YR 56',
    name: 'GREY AMBER',
    nameKo: '그레이 앰버',
  },
  {
    key: 'c',
    color: '#4F776E',
    code: 'BG 54',
    name: 'LOST JADE',
    nameKo: '로스트 제이드',
  },
];

const roles = [
  { key: 'background', label: '배경', color: '#F7F3F0' },
  { key: 'main', label: '메인', color: '#4F776E' },
  { key: 'secondary', label: '보조', color: '#C9E9EA' },
  { key: 'accent', label: '강조', color: '#31564E' },
  { key: 'text', label: '글자', color: '#2D251E' },
];

const tones = ['#D7E4E0', '#A3C1B9', '#6F9289', '#31564E', '#1C3630'].map(
  (color) => ({
    key: color,
    color,
    label: color,
  })
);

function Demo() {
  const [mood, setMood] = useState<string | null>('01');
  const [note, setNote] = useState<string | null>('c');
  const [role, setRole] = useState('accent');
  const [tone, setTone] = useState<string | null>('#31564E');
  const [slot, setSlot] = useState('secondary');
  return (
    <>
      <Section title="무드 팔레트">
        <MoodGrid
          items={moods}
          value={mood}
          onValueChange={setMood}
          custom={{ label: '직접 만들기', onPress: () => {} }}
        />
      </Section>
      <Section title="무드 줄">
        <MoodStrip items={moods} value={mood} onValueChange={setMood} />
      </Section>
      <Section title="컬러 노트">
        <ColorNoteGrid items={notes} value={note} onValueChange={setNote} />
      </Section>
      <Section title="완성 팔레트">
        <PaletteHero
          color="#4F776E"
          code="BG 54"
          name="LOST JADE"
          line="기억 속의 옥"
        />
      </Section>
      <Section title="세부 조정">
        <RoleTabs items={roles} value={role} onValueChange={setRole} />
        <ToneHead
          color="#31564E"
          code="BG 42"
          name="OMBRÉ PINE"
          nameKo="옹브레 파인"
        />
        <ToneRow
          title="명도"
          items={tones}
          value={tone}
          onValueChange={setTone}
        />
      </Section>
      <Section title="맞춤 팔레트">
        <RoleSlots
          items={roles.map((item, i) =>
            i < 2
              ? { ...item, name: item.label }
              : { key: item.key, label: item.label }
          )}
          value={slot}
          onValueChange={setSlot}
        />
      </Section>
    </>
  );
}

const meta = {
  title: 'Blocks/PalettePick',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const AllVariants: StoryObj<typeof meta> = {};
