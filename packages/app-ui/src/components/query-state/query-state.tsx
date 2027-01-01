import { useEffect, useState, type ReactNode } from 'react';
import { useRefreshSource } from '../../internal/refresh';
import { Settle } from '../../internal/settle';
import type { LoadStatus } from '../../theme/contract';
import { useTheme } from '../../theme/theme-provider';
import { EmptyState } from '../empty-state/empty-state';
import { Skeleton } from '../skeleton/skeleton';
import { EmptyBody, type EmptyBodyProps } from './empty-body';

export type LoadSource<T = unknown> = {
  data: T | undefined;
  isError: boolean;
  isPlaceholderData: boolean;
};

export type QuerySource<T> = LoadSource<T> & {
  error: unknown;
  refetch: () => unknown;
};

export type QueryStateProps<T> = {
  query: QuerySource<T>;
  failText?: string;
  errorText?: (error: unknown, failText: string) => string;
  skeleton?: ReactNode;
  empty?: EmptyBodyProps;
  fill?: boolean;
  children: (data: T) => ReactNode;
};

export type ItemStateProps<T extends { id: string }> = {
  query: QuerySource<T[]>;
  id: string | null;
  errorText?: (error: unknown, failText: string) => string;
  skeleton?: ReactNode;
  fill?: boolean;
  children: (item: T | null) => ReactNode;
};

function useKeptTooLong(kept: boolean): boolean {
  const t = useTheme();
  const { keep } = t.motion.loading;
  const [over, setOver] = useState(false);
  useEffect(() => {
    if (!kept) {
      setOver(false);
      return;
    }
    const id = setTimeout(() => setOver(true), keep);
    return () => clearTimeout(id);
  }, [kept, keep]);
  return kept && over;
}

export function useLoadStatus(query: LoadSource): LoadStatus {
  const waiting = useKeptTooLong(query.isPlaceholderData === true);
  if (query.data === undefined) return query.isError ? 'error' : 'loading';
  return waiting ? 'loading' : 'ready';
}

export function QueryState<T>({
  query,
  failText = '불러오지 못했어요',
  errorText,
  skeleton,
  empty,
  fill = false,
  children,
}: QueryStateProps<T>) {
  const status = useLoadStatus(query);
  useRefreshSource(query.refetch);
  if (status === 'error') {
    return (
      <EmptyState
        variant="error"
        title={errorText ? errorText(query.error, failText) : failText}
        action={{ label: '다시 시도', onPress: () => query.refetch() }}
      />
    );
  }
  return (
    <Settle
      loading={status === 'loading'}
      skeleton={skeleton ?? <Skeleton lines={3} />}
      fill={fill}
    >
      {status !== 'ready' || query.data === undefined ? null : empty ? (
        <EmptyBody {...empty} />
      ) : (
        children(query.data)
      )}
    </Settle>
  );
}

export function ItemState<T extends { id: string }>({
  query,
  id,
  errorText,
  skeleton,
  fill = false,
  children,
}: ItemStateProps<T>) {
  if (!id) return <>{children(null)}</>;
  return (
    <QueryState
      query={query}
      errorText={errorText}
      skeleton={skeleton}
      fill={fill}
    >
      {(items) => children(items.find((item) => item.id === id) ?? null)}
    </QueryState>
  );
}
