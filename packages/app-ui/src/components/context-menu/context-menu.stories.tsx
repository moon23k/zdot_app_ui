import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import {
  CropGlyph,
  EyeOffGlyph,
  PaletteGlyph,
  PencilGlyph,
  ReturnGlyph,
} from '../../internal/glyphs';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';
import { ContextMenu } from './context-menu';

const useStyles = makeStyles((t) => ({
  root: { width: 390, height: 640, backgroundColor: t.colors.background },
  block: {
    position: 'absolute',
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.primaryEdge,
  },
}));

const TEXT = { x: 30, y: 260, width: 330, height: 66 };
const PHOTO = { x: 14, y: 20, width: 362, height: 140 };

function Demo() {
  const s = useStyles();
  const [open, setOpen] = useState<'text' | 'photo' | null>('text');
  const [picked, setPicked] = useState('');
  return (
    <View style={s.root}>
      <View
        style={[
          s.block,
          { left: TEXT.x, top: TEXT.y, width: TEXT.width, height: TEXT.height },
        ]}
        onTouchEnd={() => setOpen('text')}
      />
      <View
        style={[
          s.block,
          {
            left: PHOTO.x,
            top: PHOTO.y,
            width: PHOTO.width,
            height: PHOTO.height,
          },
        ]}
        onTouchEnd={() => setOpen('photo')}
      />
      <Text tone="muted">{picked}</Text>
      {open === 'text' ? (
        <ContextMenu
          anchor={TEXT}
          items={[
            { key: 'edit', icon: PencilGlyph, label: '글' },
            { key: 'style', icon: PaletteGlyph, label: '꾸미기' },
            { key: 'hide', icon: EyeOffGlyph, label: '숨기기' },
          ]}
          onSelect={(key) => {
            setPicked(key);
            setOpen(null);
          }}
          onDismiss={() => setOpen(null)}
        />
      ) : null}
      {open === 'photo' ? (
        <ContextMenu
          anchor={PHOTO}
          prefer="above"
          items={[
            { key: 'swap', icon: ReturnGlyph, label: '바꾸기' },
            { key: 'crop', icon: CropGlyph, label: '자르기' },
            { key: 'style', icon: PaletteGlyph, label: '꾸미기' },
            {
              key: 'hide',
              icon: EyeOffGlyph,
              label: '숨기기',
              tone: 'danger',
            },
          ]}
          onSelect={(key) => {
            setPicked(key);
            setOpen(null);
          }}
          onDismiss={() => setOpen(null)}
        />
      ) : null}
    </View>
  );
}

const meta = {
  title: 'Components/ContextMenu',
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
