import { render } from '@testing-library/react-native';
import { TAB_ICONS } from '../internal/tab-icon-pairs';
import { FloatingTabBar } from '../index';

describe('FloatingTabBar neighbor icon', () => {
  it('swaps the map pin outline for the filled pin when selected', async () => {
    const items = [
      { key: 'home', label: '홈', icon: 'home' },
      { key: 'neighbor', label: '동네', icon: 'neighbor' },
    ] as const;
    const view = await render(
      <FloatingTabBar items={items} value="home" onValueChange={() => {}} />
    );
    const paths = () => {
      const found: string[] = [];
      const walk = (node: unknown) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach(walk);
          return;
        }
        const n = node as {
          props?: { d?: string };
          children?: unknown[] | null;
        };
        if (n.props?.d) found.push(n.props.d);
        (n.children ?? []).forEach(walk);
      };
      walk(view.toJSON());
      return found;
    };
    expect(paths()).toContain(TAB_ICONS.neighbor.line);
    await view.rerender(
      <FloatingTabBar items={items} value="neighbor" onValueChange={() => {}} />
    );
    expect(paths()).toContain(TAB_ICONS.neighbor.fill);
  });
});
