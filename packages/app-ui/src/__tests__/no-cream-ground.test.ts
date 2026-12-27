import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const app = path.resolve(root, '../../../../zdot/apps/MALLDOT_APP/src');

const PATTERN_ONLY = ['templates/kit-template.tsx'];

const PICKABLE: Record<string, string[]> = {
  'blocks/detail-editor/detail-types.ts': ['#EFE7DC', '#F3EFE7', '#E6E1D8'],
  'adjust/adjust.stories.tsx': ['#FAF7F3', '#F6F1EA'],
  'app/modules/brand/axis-look.ts': ['#F9F2E6', '#F7ECDC'],
  'blocks/palette-block/color-system.stories.tsx': [
    '#F7E0CC',
    '#F4F0D4',
    '#F2E2D8',
  ],
};

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory())
      return entry.name === '__tests__' ? [] : files(full);
    return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

function cream(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
  return Math.min(r, g, b) >= 200 && r >= g && g >= b && r - b >= 3;
}

function read(dir: string, prefix: string) {
  return files(dir).map((file) => ({
    name: prefix + path.relative(dir, file).split(path.sep).join('/'),
    text: fs.readFileSync(file, 'utf8'),
  }));
}

const sources = [
  ...read(root, ''),
  ...(fs.existsSync(app) ? read(app, 'app/') : []),
];

it('has no dot grid ground part', () => {
  const found = sources
    .filter(
      ({ name, text }) =>
        /dot-(surface|pattern|grid)/.test(name) ||
        /\b\w*(Dot|Peg)(Pattern|Surface|Ground|Grid|Board|Paper)\b/.test(
          text
        ) ||
        (/<Pattern\b/.test(text) && !PATTERN_ONLY.includes(name))
    )
    .map(({ name }) => name);
  expect(found).toEqual([]);
});

it('paints no cream ground token', () => {
  const found = sources
    .filter(({ name }) => !name.startsWith('theme/'))
    .flatMap(({ name, text }) =>
      [
        ...text.matchAll(
          /colors\.(desk|deskSheet|deskDot|warmBackground|kitBand)\b/g
        ),
      ].map((m) => `${name}: ${m[0]}`)
    );
  expect(found).toEqual([]);
});

it('writes no cream hex outside partner choices', () => {
  const found = sources
    .filter(
      ({ name }) =>
        name !== 'theme/base.ts' && name !== 'app/modules/brand/night.ts'
    )
    .flatMap(({ name, text }) =>
      [...text.matchAll(/#([0-9a-fA-F]{6})\b/g)]
        .filter((m) => cream(m[1]!))
        .map((m) => m[0].toUpperCase())
        .filter((hex) => !(PICKABLE[name] ?? []).includes(hex))
        .map((hex) => `${name}: ${hex}`)
    );
  expect(found).toEqual([]);
});
