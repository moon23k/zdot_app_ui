import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { DeskButton, DeskScreen } from '../logo-desk/desk-screen';
import { ColorDeck, type ColorNoteCard } from './color-deck';
import { ColorDial } from './color-dial';

const families = [
  { value: 'red', label: '빨강', color: '#B64C2F' },
  { value: 'orange', label: '주황', color: '#AF6100' },
  { value: 'yellow', label: '노랑', color: '#8F7000' },
  { value: 'green', label: '초록', color: '#52820E' },
  { value: 'teal', label: '청록', color: '#008285' },
  { value: 'blue', label: '파랑', color: '#1275C1' },
  { value: 'violet', label: '보라', color: '#815AB8' },
  { value: 'rose', label: '분홍', color: '#B04774' },
  { value: 'neutral', label: '무채색', color: '#3A3D44' },
];

function card(
  key: string,
  color: string,
  name: string,
  nameKo: string,
  mood: string,
  line: string,
  shade: string,
  tone: string
): ColorNoteCard {
  const words = name.split(' ');
  return {
    key,
    color,
    name,
    words,
    modifier: words.slice(0, -1).join(' '),
    noun: words[words.length - 1] ?? name,
    nameKo,
    mood,
    line,
    shade,
    tone,
  };
}

const cards: Record<string, ColorNoteCard[]> = {
  red: [
    card(
      'rr57',
      '#936D69',
      'RAW CEDAR',
      '로 시더',
      '손대지 않은 삼나무',
      '마른 삼나무 결을 닮은 은은한 온기',
      '회색빛 빨강',
      '따뜻함 · 중간 밝기 · 낮은 채도'
    ),
    card(
      'rr54',
      '#876364',
      'LOST RASPBERRY',
      '로스트 라즈베리',
      '기억 속의 산딸기',
      '갓 딴 산딸기를 닮은 은은한 생기',
      '회색빛 빨강',
      '따뜻함 · 중간 밝기 · 낮은 채도'
    ),
    card(
      'rr41',
      '#6F3737',
      'VELVET BURGUNDY',
      '벨벳 버건디',
      '벨벳처럼 부드러운 부르고뉴 와인',
      '잔에 고인 와인을 닮은 깊은 생기',
      '어두운 빨강',
      '따뜻함 · 짙음 · 중간 채도'
    ),
    card(
      'rr34',
      '#5A2520',
      'VELVET CORDOVAN',
      '벨벳 코도반',
      '벨벳처럼 부드러운 코도반 가죽',
      '잘 닦은 가죽 구두를 닮은 낮게 가라앉은 품격',
      '아주 어두운 빨강',
      '따뜻함 · 어두움 · 중간 채도'
    ),
  ],
  yellow: [
    card(
      'yy41',
      '#60450B',
      'BITTER DARJEELING',
      '비터 다르질링',
      '쌉싸름한 다즐링 홍차',
      '첫물 다즐링 한 잔을 닮은 깊은 향긋함',
      '올리브 갈색',
      '따뜻함 · 짙음 · 중간 채도'
    ),
    card(
      'yy39',
      '#5A4002',
      'BURNT OCHRE',
      '번트 오커',
      '불에 그을린 황토',
      '햇볕 든 황토 벽을 닮은 깊은 단정함',
      '올리브 갈색',
      '따뜻함 · 짙음 · 중간 채도'
    ),
  ],
  green: [
    card(
      'gy35',
      '#393E23',
      'BITTER GALBANUM',
      '비터 갈바넘',
      '쌉싸름한 갈바넘',
      '꺾은 줄기의 초록 수액을 닮은 고요하게 가라앉은 싱그러움',
      '아주 어두운 올리브 초록',
      '서늘함 · 어두움 · 낮은 채도'
    ),
    card(
      'gy32',
      '#253B00',
      'DEEP FERN',
      '딥 펀',
      '깊이 가라앉은 고사리',
      '숲 바닥의 고사리를 닮은 어둡게 빛나는 싱그러움',
      '아주 어두운 노란빛 초록',
      '서늘함 · 어두움 · 선명한 채도'
    ),
  ],
  violet: [
    card(
      'pp34',
      '#3A2F5D',
      'MIDNIGHT IRIS',
      '미드나이트 아이리스',
      '한밤의 붓꽃',
      '이른 봄 붓꽃을 닮은 낮게 가라앉은 설렘',
      '아주 어두운 보라',
      '서늘함 · 어두움 · 중간 채도'
    ),
    card(
      'pp55',
      '#815AB8',
      'WILD VIOLET',
      '와일드 바이올렛',
      '들에서 자란 제비꽃',
      '수줍은 제비꽃을 닮은 생생한 설렘',
      '선명한 자주',
      '서늘함 · 중간 밝기 · 선명한 채도'
    ),
  ],
};

const useStyles = makeStyles(() => ({
  root: { height: 760 },
}));

function Demo() {
  const s = useStyles();
  const [family, setFamily] = useState('red');
  const [value, setValue] = useState<string | null>(null);
  return (
    <View style={s.root}>
      <DeskScreen left={{ icon: 'back', label: '뒤로', onPress: () => {} }}>
        <ColorDeck
          inset
          items={cards[family] ?? []}
          value={value}
          onValueChange={setValue}
          families={families}
          family={family}
          onFamilyChange={setFamily}
          action={
            <DeskButton
              kind="accent"
              icon="arrow"
              label="다음"
              onPress={() => {}}
              disabled={!value}
            />
          }
        />
      </DeskScreen>
    </View>
  );
}

function Dial() {
  const [family, setFamily] = useState('violet');
  return (
    <ColorDial items={families} value={family} onValueChange={setFamily} />
  );
}

const meta = { title: 'Blocks/ColorDeck', component: Demo } satisfies Meta<
  typeof Demo
>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

export const DialOnly: StoryObj<typeof meta> = { render: () => <Dial /> };
