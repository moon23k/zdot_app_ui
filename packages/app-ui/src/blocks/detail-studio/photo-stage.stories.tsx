import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/button/button';
import { CreditMeter, CreditPill } from '../../components/credit/credit';
import { LinkGlyph } from '../../internal/glyphs';
import { demoPhotoList, sample } from '../../__stories__/helpers';
import { makeStyles } from '../../utils/styles';
import { BackgroundRail, type BackgroundRailItem } from './background-rail';
import { PhotoStageTemplate } from './photo-stage-template';
import { StudioBar } from './studio-bar';
import { ThumbRow } from './thumb-row';

const SCREEN = 820;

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
  const [background, setBackground] = useState<string>('auto');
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
          <BackgroundRail
            items={BACKGROUNDS}
            value={background}
            onValueChange={setBackground}
            onAdd={() => {}}
          />
        }
        footer={
          <>
            <CreditMeter balance={1900} cost={600} />
            <Button steady cost={600} onPress={() => {}}>
              만들기
            </Button>
          </>
        }
      >
        {null}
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
export const ReferenceRow: StoryObj<typeof meta> = {
  render: () => <References />,
};
