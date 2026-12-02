import fs from 'node:fs';
import path from 'node:path';
import * as adjust from '../adjust';
import * as charts from '../charts';
import * as main from '../index';
import * as sortable from '../sortable';

const root = path.resolve(__dirname, '..');

function storyFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return storyFiles(full);
    return entry.name.endsWith('.stories.tsx') ? [full] : [];
  });
}

const infrastructure =
  /^(ThemeProvider|ToastProvider|ToastHost|PressableBase)$|Glyph$/;

it('every exported component has a story', () => {
  const covered = new Set(
    storyFiles(root).flatMap((file) =>
      [
        ...fs
          .readFileSync(file, 'utf8')
          .matchAll(/import \{([^}]+)\} from '\.\.?\/[^']+'/g),
      ].flatMap((m) => m[1]!.split(',').map((n) => n.trim()))
    )
  );
  const components = Object.entries({
    ...main,
    ...adjust,
    ...charts,
    ...sortable,
  })
    .filter(
      ([name, value]) =>
        /^[A-Z]/.test(name) &&
        !infrastructure.test(name) &&
        (typeof value === 'function' ||
          (typeof value === 'object' && value !== null && '$$typeof' in value))
    )
    .map(([name]) => name);
  expect(components.filter((name) => !covered.has(name))).toEqual([]);
});

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory())
      return /^(__tests__|__stories__)$/.test(entry.name)
        ? []
        : sourceFiles(full);
    return /\.tsx$/.test(entry.name) && !entry.name.endsWith('.stories.tsx')
      ? [full]
      : [];
  });
}

function loadingComponents(file: string): string[] {
  const code = fs.readFileSync(file, 'utf8');
  const drawsSkeleton = /from '[^']*\/skeleton(\/skeleton)?'/.test(code);
  const declared = [
    ...code.matchAll(
      /^export type (\w+)Props(?:<[^>\n]+>)? = \{\n([\s\S]*?)^\};/gm
    ),
  ];
  const union = declared
    .filter(
      ([, name, body]) =>
        name!.endsWith('Loading') && /^ {2}loading: true;/m.test(body!)
    )
    .map(([, name]) => name!.slice(0, -'Loading'.length));
  return [
    ...declared
      .filter(
        ([, , body]) =>
          /^ {2}status\?: LoadStatus;/m.test(body!) ||
          (drawsSkeleton && /^ {2}loading\?: boolean;/m.test(body!))
      )
      .map(([, name]) => name!),
    ...union,
  ]
    .filter((name) =>
      new RegExp(`^export function ${name}\\b`, 'm').test(code)
    );
}

it('every component with a loading state has a Loading story', () => {
  const stories = storyFiles(root).map((file) => fs.readFileSync(file, 'utf8'));
  const missing = sourceFiles(root)
    .flatMap(loadingComponents)
    .filter(
      (name) =>
        !stories.some(
          (code) =>
            /^export const Loading\b/m.test(code) &&
            new RegExp(`import \\{[^}]*\\b${name}\\b[^}]*\\} from '\\.`).test(
              code
            )
        )
    );
  expect(missing).toEqual([]);
});
