import fs from 'node:fs';
import path from 'node:path';
import layers from '../layers.json';

const GROUPS = [
  'action',
  'input',
  'selection',
  'navigation',
  'containment',
  'feedback',
  'display',
  'layout',
];

const root = path.resolve(__dirname, '..');

it('every component and block folder has one allowed group', () => {
  const wrong = Object.entries(layers).flatMap(([layer, units]) => {
    const groups: Record<string, string> = units;
    const folders = fs
      .readdirSync(path.join(root, layer), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    return [...new Set([...folders, ...Object.keys(groups)])]
      .filter(
        (name) => !folders.includes(name) || !GROUPS.includes(groups[name]!)
      )
      .map((name) => `${layer}/${name}: ${groups[name]}`);
  });
  expect(Object.keys(layers)).toEqual(['components', 'blocks']);
  expect(wrong).toEqual([]);
});
