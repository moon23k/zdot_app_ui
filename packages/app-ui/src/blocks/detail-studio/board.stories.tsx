import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { CreditPill } from '../../components/credit/credit';
import { ImageGlyph, LayoutGlyph, TypeGlyph } from '../../internal/glyphs';
import { demoPhotoList, sample } from '../../__stories__/helpers';
import { ActionBar } from '../action-bar/action-bar';
import { DetailCanvas } from '../detail-editor/detail-canvas';
import { ListSection } from '../../templates/parts';
import { makeStyles } from '../../utils/styles';
import { studioPage, studioSections } from './__stories__/studio-fixture';
import { ChoiceRail } from './choice-rail';
import {
  ChoiceSummary,
  CostIconButton,
  NumberTabs,
  OutlineCard,
  OutlineList,
  OutlineRows,
  OutlineStep,
  OutlineText,
  PlanOutline,
} from './outline-card';
import { SectionEditTemplate } from './section-edit-template';
import { StudioBar } from './studio-bar';
import { LayersGlyph, RetryGlyph } from './studio-glyphs';

const PLANS = [
  {
    title: '매일 쓰는 그릇을\n손으로 빚었습니다',
    rows: [
      { text: '고른 이유', sub: '유약 · 무게 · 크기' },
      { text: '아침 식탁 위' },
      { text: '제품 정보' },
    ],
  },
  {
    title: '식탁이 조용해지는\n작은 온기',
    rows: [
      { text: '이런 날에 꺼내 주세요', sub: '아침 · 손님 · 혼밥' },
      { text: '머리맡의 작은 그릇' },
      { text: '제품 정보' },
    ],
  },
  {
    title: '흙 · 유약 · 가마\n세 가지만 썼습니다',
    rows: [
      { text: '재료와 만듦새', sub: '흙 · 유약 · 가마' },
      { text: '하나씩 손으로' },
      { text: '제품 정보' },
    ],
  },
];

const SECTIONS = studioSections.slice(1, 6);
const TILE = 132;
const TALL = 176;
const SMALL = 64;
const SCREEN = 820;

const useStyles = makeStyles((t) => ({
  screen: { height: SCREEN },
  cards: { paddingHorizontal: t.layout.screenX, gap: t.layout.groupGap },
}));

function BoardScreen() {
  const [plan, setPlan] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [theme, setTheme] = useState(0);
  const [hidden, setHidden] = useState<string[]>([SECTIONS[2]!.key]);
  return (
    <View style={useStyles().screen}>
      <SectionEditTemplate
        bar={
          <StudioBar
            title="상세페이지"
            onClose={() => {}}
            end={<CreditPill balance={2400} />}
          />
        }
        dock={<ActionBar action={{ label: '다음', onPress: () => {} }} />}
      >
        <ListSection title="글">
          <ChoiceRail
            width={TILE * 2}
            height={TALL}
            items={PLANS.map((item, index) => ({
              key: String(index),
              accessibilityLabel: `글 ${index + 1}`,
              selected: plan === index,
              onPress: () => setPlan(index),
              more: { label: `글 ${index + 1} 보기`, onPress: () => {} },
              children: <PlanOutline title={item.title} rows={item.rows} />,
            }))}
          />
        </ListSection>
        <ListSection title="사진">
          <ChoiceRail
            width={SMALL + SMALL / 2}
            height={SMALL + SMALL / 2}
            items={demoPhotoList.slice(0, 4).map((id, index) => ({
              key: String(id),
              accessibilityLabel: `사진 ${index + 1}`,
              selected: photo === index,
              onPress: () => setPhoto(index),
              children: (
                <DetailCanvas
                  doc={{
                    version: 2,
                    blocks: [
                      {
                        id: 'p',
                        layout: 'image',
                        layers: [
                          {
                            id: 'i',
                            type: 'image',
                            url: sample(id, 300).uri,
                          },
                        ],
                      },
                    ],
                  }}
                  scale={0.27}
                />
              ),
            }))}
          />
        </ListSection>
        <ListSection title="스타일">
          <ChoiceRail
            width={TILE - SMALL / 4}
            height={TALL}
            items={['브랜드', '기본', '클래식', '라운드'].map(
              (label, index) => ({
                key: label,
                label,
                selected: theme === index,
                onPress: () => setTheme(index),
                children: <DetailCanvas doc={studioPage} scale={0.32} />,
              })
            )}
          />
        </ListSection>
        <ListSection
          title="구성"
          count={`${SECTIONS.length - hidden.length}/${SECTIONS.length}`}
        >
          <ChoiceRail
            mark="toggle"
            width={SMALL + SMALL / 4}
            height={SMALL + SMALL / 4}
            items={SECTIONS.map((section, index) => ({
              key: section.key,
              label: section.name,
              selected: !hidden.includes(section.key),
              disabled: index === SECTIONS.length - 1,
              onPress: () =>
                setHidden((now) =>
                  now.includes(section.key)
                    ? now.filter((k) => k !== section.key)
                    : [...now, section.key]
                ),
              children: <DetailCanvas doc={section.doc} scale={0.22} />,
            }))}
          />
        </ListSection>
      </SectionEditTemplate>
    </View>
  );
}

function PlanScreen() {
  const [plan, setPlan] = useState(1);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('식탁이 조용해지는\n작은 온기');
  const [body, setBody] = useState(
    '아침마다 꺼내 쓰는 그릇입니다. 손에 닿는 무게가 가볍습니다.'
  );
  return (
    <View style={useStyles().screen}>
      <SectionEditTemplate
        bar={
          <StudioBar
            title="글"
            leading="back"
            onClose={() => {}}
            action={
              editing
                ? { label: '완료', onPress: () => setEditing(false) }
                : undefined
            }
          />
        }
        dock={<ActionBar action={{ label: '선택', onPress: () => {} }} />}
      >
        <NumberTabs
          count={3}
          value={plan}
          onValueChange={setPlan}
          label={(index) => `글 ${index + 1}`}
          aside={
            <CostIconButton
              icon={RetryGlyph}
              accessibilityLabel="다시 생성"
              cost={50}
              onPress={() => {}}
            />
          }
        />
        <View style={useStyles().cards}>
          <OutlineCard
            icon={LayoutGlyph}
            label="인트로"
            active={editing}
            onPress={() => setEditing(true)}
          >
            <OutlineText
              variant="title"
              value={title}
              editable={editing}
              onChangeText={setTitle}
            />
            <OutlineText
              value={body}
              editable={editing}
              onChangeText={setBody}
            />
          </OutlineCard>
          <OutlineCard icon={TypeGlyph} label="특징">
            <OutlineText variant="heading" value="이런 날에 꺼내 주세요" />
            <OutlineList>
              <View>
                <OutlineText variant="heading" value="아침 식탁" />
                <OutlineText value="하루를 여는 첫 그릇으로." />
              </View>
              <View>
                <OutlineText variant="heading" value="손님이 오는 날" />
                <OutlineText value="식탁을 미리 차려 둘 때." />
              </View>
            </OutlineList>
          </OutlineCard>
          <OutlineCard icon={ImageGlyph} label="만드는 과정">
            {['반죽', '성형', '굽기'].map((step, index) => (
              <OutlineStep key={step} index={index}>
                <OutlineText value={step} />
              </OutlineStep>
            ))}
          </OutlineCard>
          <OutlineCard icon={LayersGlyph} label="제품 정보" locked>
            <OutlineRows
              rows={[
                { label: '용량', value: '350ml' },
                { label: '크기', value: '지름 12cm' },
              ]}
            />
          </OutlineCard>
        </View>
      </SectionEditTemplate>
    </View>
  );
}

function ConfirmScreen() {
  return (
    <View style={useStyles().screen}>
      <SectionEditTemplate
        bar={
          <StudioBar
            title="확인"
            leading="back"
            onClose={() => {}}
            end={<CreditPill balance={2400} />}
          />
        }
        dock={<ActionBar action={{ label: '만들기', onPress: () => {} }} />}
      >
        <ChoiceSummary
          items={[
            {
              key: 'photo',
              icon: ImageGlyph,
              accessibilityLabel: '사진',
              image: sample(demoPhotoList[0]!, 120).uri,
            },
            {
              key: 'plan',
              icon: TypeGlyph,
              accessibilityLabel: '글 2',
              value: '2',
            },
            {
              key: 'theme',
              icon: LayoutGlyph,
              accessibilityLabel: '스타일 클래식',
              swatch: { color: '#C54211', ground: '#FBEFE9' },
            },
            {
              key: 'sections',
              icon: LayersGlyph,
              accessibilityLabel: '구성 4',
              value: '4',
            },
          ]}
        />
        <DetailCanvas doc={studioPage} scale={1} />
      </SectionEditTemplate>
    </View>
  );
}

const meta = {
  title: 'Blocks/Detail/Board',
  component: BoardScreen,
} satisfies Meta<typeof BoardScreen>;
export default meta;

export const Board: StoryObj<typeof meta> = {};
export const Plan: StoryObj<typeof meta> = {
  render: () => <PlanScreen />,
};
export const Confirm: StoryObj<typeof meta> = {
  render: () => <ConfirmScreen />,
};
