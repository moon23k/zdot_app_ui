import { render, screen } from '@testing-library/react-native';
import { Icon, ThemeProvider, type IconProps } from '../index';
import { TruckGlyph } from '../internal/glyphs';
import { LUCIDE } from '../internal/lucide-icons';
import { strokeOf } from '../internal/stroke';
import { VIEW_BOX, viewStrokeOf } from '../internal/vector-glyph';
import { defaultThemes } from '../theme/create-theme';

const light = defaultThemes.light;

type Host = {
  type: string;
  props: Record<string, number | string>;
  children?: unknown[] | null;
};

function svgOf(node: unknown): Host | undefined {
  if (!node || typeof node !== 'object') return undefined;
  if (Array.isArray(node)) return node.map(svgOf).find(Boolean);
  const host = node as Host;
  if (host.type === 'RNSVGSvgView') return host;
  return (host.children ?? []).map(svgOf).find(Boolean);
}

describe('icon stroke', () => {
  it.each([
    [24, 1.5],
    [20, 1.25],
    [16, 1.25],
    [40, 1.5],
    [12, 1.25],
  ])('size %i draws %f dp', (size, dp) => {
    expect(strokeOf(size)).toBe(dp);
    expect((viewStrokeOf(size) * size) / VIEW_BOX).toBeCloseTo(dp, 10);
  });

  it('scales into the 24 grid like absoluteStrokeWidth', () => {
    expect(viewStrokeOf(24)).toBeCloseTo(1.5, 10);
    expect(viewStrokeOf(20)).toBeCloseTo(1.5, 10);
    expect(viewStrokeOf(16)).toBeCloseTo(1.875, 10);
    expect(viewStrokeOf(40)).toBeCloseTo(0.9, 10);
  });

  it('renders lucide paths as vector with size-table stroke', async () => {
    await render(<TruckGlyph color={light.icon.default} size={20} />);
    const svg = svgOf(screen.toJSON())!;
    expect(svg.props.strokeWidth).toBeCloseTo(1.5, 10);
    expect(svg.props.stroke).toBe(light.icon.default);
    expect(svg.props.fill).toBe('none');
    expect(LUCIDE.version).toBe('0.543.0');
  });
});

describe('Icon', () => {
  it('takes tone and size tokens only', () => {
    type Keys = keyof IconProps;
    const rejectsColor: 'color' extends Keys ? true : false = false;
    const rejectsStroke: 'strokeWidth' extends Keys ? true : false = false;
    expect(rejectsColor).toBe(false);
    expect(rejectsStroke).toBe(false);
  });

  it.each([
    ['strong', 'sm', 16],
    ['default', 'md', 20],
    ['muted', 'lg', 24],
  ] as const)('tone %s · size %s', async (tone, size, px) => {
    await render(
      <ThemeProvider colorScheme="light">
        <Icon glyph={TruckGlyph} tone={tone} size={size} />
      </ThemeProvider>
    );
    const svg = svgOf(screen.toJSON())!;
    expect(svg.props.stroke).toBe(light.icon[tone]);
    expect(svg.props.width).toBe(px);
    expect((Number(svg.props.strokeWidth) * px) / VIEW_BOX).toBeCloseTo(
      strokeOf(px),
      10
    );
  });
});
