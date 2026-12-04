import { fixupConfigRules } from '@eslint/compat';
import { FlatCompat } from '@eslint/eslintrc';
import js from '@eslint/js';
import prettier from 'eslint-plugin-prettier';
import { defineConfig } from 'eslint/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all,
});

const SRC = 'packages/app-ui/src';

const NOT_SOURCE = [
  '**/*.stories.tsx',
  '**/__stories__/**',
  '**/__tests__/**',
  `${SRC}/theme/**`,
];

const SPACING = {
  selector:
    'Property[key.name=/^(fontSize|lineHeight|padding|paddingTop|paddingBottom|paddingLeft|paddingRight|paddingHorizontal|paddingVertical|margin|marginTop|marginBottom|marginLeft|marginRight|marginHorizontal|marginVertical|gap|rowGap|columnGap|borderRadius)$/][value.type="Literal"][value.value>0]',
  message: '글자 크기 · 간격 · 모서리는 테마 토큰을 쓰세요.',
};

const WEIGHT = [
  {
    selector: 'Property[key.name="fontWeight"][value.type="Literal"]',
    message:
      '굵기는 Text weight(regular · medium · strong) 또는 t.weight 토큰을 쓰세요.',
  },
  {
    selector: 'JSXAttribute[name.name="fontWeight"][value.type="Literal"]',
    message: '굵기는 t.weight 토큰을 쓰세요.',
  },
];

const COLOR = [
  {
    selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]',
    message: '색 값은 t.colors · t.icon 토큰을 쓰세요.',
  },
  {
    selector: 'Literal[value=/^(rgb|rgba|hsl|hsla)\\(/]',
    message: '색 값은 t.colors · t.icon 토큰을 쓰세요.',
  },
  {
    selector: 'TemplateElement[value.raw=/(rgb|rgba|hsl|hsla)\\(/]',
    message: '색 값은 t.colors · t.icon 토큰을 쓰세요.',
  },
];

const STROKE = [
  {
    selector:
      'Property[key.name=/^(strokeWidth|borderWidth|borderTopWidth|borderBottomWidth|borderLeftWidth|borderRightWidth)$/] Literal[value>1]',
    message: '선 굵기는 t.lineWidth · t.iconStroke 토큰을 쓰세요.',
  },
  {
    selector:
      'JSXAttribute[name.name=/^(strokeWidth|borderWidth)$/] Literal[value>1]',
    message: '선 굵기는 t.lineWidth · t.iconStroke 토큰을 쓰세요.',
  },
];

const COLOR_DATA = [
  `${SRC}/blocks/oauth-buttons/**`,
  `${SRC}/blocks/alimtalk-preview/**`,
  `${SRC}/blocks/detail-editor/detail-types.ts`,
  `${SRC}/blocks/detail-editor/detail-canvas.tsx`,
  `${SRC}/blocks/color-tune/**`,
  `${SRC}/blocks/color-band-list/**`,
  `${SRC}/blocks/color-hero/**`,
  `${SRC}/components/payment-card-face/**`,
  `${SRC}/components/tile-grid/**`,
  `${SRC}/utils/color.ts`,
];

const DIALS = [`${SRC}/adjust/**`];

const DRAWING = [`${SRC}/charts/**`, `${SRC}/blocks/color-swatch-picker/**`];

const RAW_TEXT = [
  `${SRC}/components/text/**`,
  `${SRC}/internal/steady-text.tsx`,
  `${SRC}/adjust/axis-dial.tsx`,
  `${SRC}/adjust/brand-feel-art.tsx`,
  `${SRC}/adjust/store-sample.tsx`,
  `${SRC}/blocks/brand-palette-art/**`,
  `${SRC}/blocks/choice-art/**`,
  `${SRC}/blocks/color-band-list/**`,
  `${SRC}/blocks/color-hero/**`,
  `${SRC}/blocks/color-swatch-picker/**`,
  `${SRC}/blocks/color-tune/store-sample.tsx`,
  `${SRC}/blocks/detail-editor/detail-canvas.tsx`,
  `${SRC}/blocks/detail-editor/effect-picker.tsx`,
  `${SRC}/blocks/detail-editor/font-picker.tsx`,
  `${SRC}/blocks/oauth-buttons/**`,
  `${SRC}/components/circle-grid/**`,
  `${SRC}/components/segmented-control/**`,
  `${SRC}/templates/deck-template.tsx`,
];

const restrict = (...rules) => ({
  'no-restricted-syntax': ['error', ...rules],
});

export default defineConfig([
  {
    extends: fixupConfigRules(compat.extends('@react-native', 'prettier')),
    plugins: { prettier },
    rules: {
      'react/react-in-jsx-scope': 'off',
      'prettier/prettier': 'error',
    },
  },
  {
    files: [`${SRC}/**/*.{ts,tsx}`],
    ignores: [...NOT_SOURCE, ...COLOR_DATA, ...DIALS, ...DRAWING],
    rules: restrict(SPACING, ...WEIGHT, ...COLOR, ...STROKE),
  },
  {
    files: COLOR_DATA,
    ignores: NOT_SOURCE,
    rules: restrict(SPACING, ...WEIGHT, ...STROKE),
  },
  {
    files: DIALS,
    ignores: NOT_SOURCE,
    rules: restrict(SPACING, ...WEIGHT),
  },
  {
    files: DRAWING,
    ignores: NOT_SOURCE,
    rules: restrict(...WEIGHT),
  },
  {
    files: [`${SRC}/**/*.{ts,tsx}`],
    ignores: [...NOT_SOURCE, ...RAW_TEXT],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Text'],
              message:
                '글자는 app-ui Text(variant · tone · weight)를 쓰세요. 그림 · 데이터 색 견본만 RAW_TEXT 예외.',
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ['**/node_modules/', '**/lib/', 'storybook-static/'],
  },
]);
