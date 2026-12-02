import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Row, Section } from '../../__stories__/helpers';
import * as studio from '../../blocks/detail-studio/studio-glyphs';
import * as glyphs from '../../internal/glyphs';
import {
  ChevronGlyph,
  CloseGlyph,
  PencilGlyph,
  PlusGlyph,
  TrashGlyph,
} from '../../internal/glyphs';
import { Icon, type IconGlyph } from './icon';

const GRID = Object.entries({ ...glyphs, ...studio })
  .filter(
    ([name, value]) => name.endsWith('Glyph') && typeof value === 'function'
  )
  .map(([name, value]) => [name, value as IconGlyph] as const);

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

export const Grid: StoryObj<typeof meta> = {
  render: () => (
    <>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Section key={size} title={size}>
          <Row>
            {GRID.map(([name, glyph]) => (
              <Icon key={name} glyph={glyph} size={size} />
            ))}
          </Row>
        </Section>
      ))}
    </>
  ),
};
