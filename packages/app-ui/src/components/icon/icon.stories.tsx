import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row } from '../../__stories__/helpers';
import {
  ChevronGlyph,
  CloseGlyph,
  PencilGlyph,
  PlusGlyph,
  TrashGlyph,
} from '../../internal/glyphs';
import { Icon } from './icon';

const meta = {
  title: 'Components/Icon',
  component: Icon,
  args: { glyph: PencilGlyph },
} satisfies Meta<typeof Icon>;
export default meta;

export const Tones: StoryObj<typeof meta> = {
  render: () => (
    <Row>
      <Icon glyph={CloseGlyph} tone="strong" />
      <Icon glyph={PencilGlyph} />
      <Icon glyph={ChevronGlyph} tone="muted" />
      <Icon glyph={PlusGlyph} tone="accent" />
      <Icon glyph={TrashGlyph} tone="danger" />
      <Icon glyph={PencilGlyph} tone="disabled" />
    </Row>
  ),
};

export const Sizes: StoryObj<typeof meta> = {
  render: () => (
    <Row>
      <Icon glyph={CloseGlyph} tone="strong" size="sm" />
      <Icon glyph={CloseGlyph} tone="strong" size="md" />
      <Icon glyph={CloseGlyph} tone="strong" size="lg" />
    </Row>
  ),
};
