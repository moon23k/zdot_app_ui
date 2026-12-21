import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { RefreshControl, type RefreshControlProps } from 'react-native';
import { useTheme } from '../theme/theme-provider';

export type RefreshSource = () => unknown;

type SourceRef = { current: RefreshSource };

type Registry = { add: (source: SourceRef) => () => void };

const RefreshRegistry = createContext<Registry | null>(null);

const idle: RefreshSource = () => undefined;

export function useRefreshSource(source: RefreshSource | undefined) {
  const registry = useContext(RefreshRegistry);
  const latest = useRef<RefreshSource>(idle);
  latest.current = source ?? idle;
  const on = !!source;
  useEffect(
    () => (registry && on ? registry.add(latest) : undefined),
    [registry, on]
  );
}

export function useRefreshControl(
  refreshing: boolean,
  onRefresh: (() => void) | undefined
): ReactElement<RefreshControlProps> | undefined {
  const t = useTheme();
  if (!onRefresh) return undefined;
  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={t.icon.muted}
      colors={[t.icon.muted]}
      progressBackgroundColor={t.colors.surface}
    />
  );
}

export function useTemplateRefresh(
  refreshing: boolean,
  onRefresh: (() => void) | undefined
) {
  const sources = useRef(new Set<SourceRef>());
  const [count, setCount] = useState(0);
  const [pulling, setPulling] = useState(false);
  const registry = useMemo<Registry>(
    () => ({
      add: (source) => {
        sources.current.add(source);
        setCount(sources.current.size);
        return () => {
          sources.current.delete(source);
          setCount(sources.current.size);
        };
      },
    }),
    []
  );
  const pullAll = useCallback(() => {
    setPulling(true);
    Promise.allSettled(
      [...sources.current].map((source) =>
        Promise.resolve().then(() => source.current())
      )
    ).finally(() => setPulling(false));
  }, []);
  const control = useRefreshControl(
    onRefresh ? refreshing : pulling,
    onRefresh ?? (count ? pullAll : undefined)
  );
  const scope = (children: ReactNode) => (
    <RefreshRegistry.Provider value={registry}>
      {children}
    </RefreshRegistry.Provider>
  );
  return { control, scope };
}
