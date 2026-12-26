import path from 'node:path';

const SPACE =
  /^(fontSize|lineHeight|(padding|margin)(Top|Bottom|Left|Right|Start|End|Horizontal|Vertical)?|gap|rowGap|columnGap|borderRadius|border(Top|Bottom)(Left|Right)Radius)$/;
const ICON = /(Glyph|Icon)$|^HeaderIconButton$/;

function initOf(scope, name) {
  for (let at = scope; at; at = at.upper) {
    const found = at.set.get(name);
    if (!found) continue;
    const def = found.defs[0];
    return def?.type === 'Variable' &&
      def.parent.kind === 'const' &&
      def.node.id.type === 'Identifier'
      ? def.node.init
      : null;
  }
  return null;
}

function numberOf(node, scope) {
  if (!node) return null;
  if (node.type === 'Literal')
    return typeof node.value === 'number' ? node.value : null;
  if (node.type === 'Identifier')
    return numberOf(initOf(scope, node.name), scope);
  if (node.type === 'TSAsExpression') return numberOf(node.expression, scope);
  if (node.type === 'UnaryExpression' && node.operator === '-') {
    const value = numberOf(node.argument, scope);
    return value === null ? null : -value;
  }
  if (node.type !== 'BinaryExpression') return null;
  const left = numberOf(node.left, scope);
  const right = numberOf(node.right, scope);
  if (left === null || right === null) return null;
  if (node.operator === '+') return left + right;
  if (node.operator === '-') return left - right;
  if (node.operator === '*') return left * right;
  if (node.operator === '/') return left / right;
  return null;
}

function sideOf(node, name, scope) {
  const side = node.parent.properties.find((item) => item.key?.name === name);
  return side ? numberOf(side.value, scope) : null;
}

const SIDE = /^(min|max)?(width|height)$/i;

const spacing = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      space:
        '간격 · 글자 크기 · 모서리에 숫자 상수({{value}})를 쓰지 말고 테마 토큰을 쓰세요.',
      icon: '아이콘 크기에 숫자 상수({{value}})를 쓰지 말고 t.iconSize · t.iconFixed를 쓰세요.',
    },
  },
  create(context) {
    const check = (node, messageId, allowed = () => false) => {
      if (node.type === 'Literal') return;
      const scope = context.sourceCode.getScope(node);
      const value = numberOf(node, scope);
      if (value && !allowed(value, scope))
        context.report({ node, messageId, data: { value } });
    };
    return {
      Property(node) {
        const name = node.key.name;
        if (name === 'borderRadius')
          check(node.value, 'space', (value, scope) =>
            ['width', 'height'].some(
              (side) => sideOf(node, side, scope) === value * 2
            )
          );
        else if (SPACE.test(name)) check(node.value, 'space');
        else if (
          name === 'size' &&
          node.parent.parent.callee?.name === 'renderIcon'
        )
          check(node.value, 'icon');
      },
      JSXAttribute(node) {
        if (
          node.name.name === 'size' &&
          ICON.test(node.parent.name.name) &&
          node.value?.type === 'JSXExpressionContainer'
        )
          check(node.value.expression, 'icon');
      },
    };
  },
};

const side = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      side: '크기에 숫자({{value}})를 쓰지 말고 t.controlSize · t.buttonSize · t.photoSize 같은 토큰을 쓰세요.',
    },
  },
  create(context) {
    return {
      Property(node) {
        if (!SIDE.test(node.key.name)) return;
        const value = numberOf(
          node.value,
          context.sourceCode.getScope(node.value)
        );
        if (value) context.report({ node, messageId: 'side', data: { value } });
      },
    };
  },
};

const uses = (node, path) => {
  const text = [];
  for (let at = node; at?.type === 'MemberExpression'; at = at.object)
    text.unshift(at.property.name);
  return text.join('.') === path;
};

const rowEnd = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      size: '줄 끝 › · ⌄ 는 t.iconFixed.rowEnd(18)를 쓰세요. 화살표 자리(chevronSpace)도 같아요.',
    },
  },
  create(context) {
    const attr = (node, name) =>
      node.attributes.find((item) => item.name?.name === name)?.value
        ?.expression;
    return {
      'JSXOpeningElement[name.name="ChevronGlyph"]'(node) {
        if (
          uses(attr(node, 'color'), 'icon.muted') &&
          !uses(attr(node, 'size'), 'iconFixed.rowEnd')
        )
          context.report({ node, messageId: 'size' });
      },
      'Property[key.name="chevronSpace"] > ObjectExpression > Property[key.name=/^(width|height)$/]'(
        node
      ) {
        if (!uses(node.value, 'iconFixed.rowEnd'))
          context.report({ node, messageId: 'size' });
      },
    };
  },
};

const tint = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      tint: '고른 칸은 연한 주황 면 대신 useSelectMarker(흰 면 + 주황 테두리)를 쓰세요.',
    },
  },
  create(context) {
    return {
      'Property[key.name="backgroundColor"] MemberExpression[property.name="primaryTint"]'(
        node
      ) {
        context.report({ node, messageId: 'tint' });
      },
    };
  },
};

const dark = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      dark: '고른 테두리는 짙은 색 대신 t.colors.primary(useSelectMarker)를 쓰세요.',
    },
  },
  create(context) {
    return {
      ObjectExpression(node) {
        const value = (name) =>
          node.properties.find((item) => item.key?.name === name)?.value;
        const width = value('borderWidth');
        const color = value('borderColor');
        if (
          width &&
          color &&
          ['lineWidth.selected', 'lineWidth.focus'].some((path) =>
            uses(width, path)
          ) &&
          ['colors.title', 'colors.foreground'].some((path) =>
            uses(color, path)
          )
        )
          context.report({ node: color, messageId: 'dark' });
      },
    };
  },
};

const titleWeight = {
  meta: {
    type: 'problem',
    schema: [],
    messages: { weight: '20 이상 제목은 weight="regular"예요.' },
  },
  create(context) {
    const text = (node, name) =>
      node.attributes.find((item) => item.name?.name === name)?.value?.value;
    return {
      'JSXOpeningElement[name.name="Text"]'(node) {
        if (
          /^(title|screenTitle|display)$/.test(text(node, 'variant')) &&
          text(node, 'weight') === 'medium'
        )
          context.report({ node, messageId: 'weight' });
      },
    };
  },
};

const LAYERS = ['internal', 'components', 'blocks', 'templates'];
const BASE = ['components/text'];

function unitOf(file) {
  const [, inner] = file.split(path.sep).join('/').split('/app-ui/src/');
  const [layer, name] = (inner ?? '').split('/');
  const rank = LAYERS.indexOf(layer);
  if (rank < 0) return null;
  const unit = `${layer}/${name}`;
  return { unit, rank: BASE.includes(unit) ? -1 : rank };
}

const layerUp = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      up: '{{from}}에서 위층 {{to}}를 가져올 수 없어요. 순서는 components/text → internal → components → blocks → templates예요. 같이 쓰는 조각은 아래층으로 옮기세요.',
    },
  },
  create(context) {
    const own = unitOf(context.filename);
    if (!own) return {};
    const check = (node) => {
      const source = node.source?.value;
      if (typeof source !== 'string' || !source.startsWith('.')) return;
      const target = unitOf(
        path.resolve(path.dirname(context.filename), source)
      );
      if (target && target.rank > own.rank)
        context.report({
          node: node.source,
          messageId: 'up',
          data: { from: own.unit, to: target.unit },
        });
    };
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
    };
  },
};

export default {
  rules: {
    'number-const': spacing,
    'number-side': side,
    'row-end': rowEnd,
    'select-tint': tint,
    'select-dark': dark,
    'title-weight': titleWeight,
    'layer-up': layerUp,
  },
};
