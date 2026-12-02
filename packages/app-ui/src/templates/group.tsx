import type { ReactNode } from 'react';
import { View } from 'react-native';
import { RowEdgeContext } from '../internal/flush-row';
import { AlertGlyph } from '../internal/glyphs';
import { Settle } from '../internal/settle';
import { EmptyState } from '../components/empty-state/empty-state';
import { Skeleton } from '../components/skeleton/skeleton';
import { Text } from '../components/text/text';
import type { LoadStatus } from '../theme/contract';
import { makeStyles } from '../utils/styles';

export type GroupProps = {
  title?: string;
  aside?: string;
  status?: LoadStatus;
  skeleton?: ReactNode;
  errorText?: string;
  onRetry?: () => void;
  children: ReactNode;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.layout.groupGap },
  body: { gap: t.layout.groupGap },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[2],
  },
  title: { flexShrink: 1 },
}));

export function Group({
  title,
  aside,
  status,
  skeleton,
  errorText = '불러오지 못했어요',
  onRetry,
  children,
}: GroupProps) {
  const s = useStyles();
  const body = (
    <RowEdgeContext.Provider value={null}>{children}</RowEdgeContext.Provider>
  );
  return (
    <View
      style={s.root}
      accessibilityState={status ? { busy: status === 'loading' } : undefined}
    >
      {title || aside ? (
        <View style={s.head}>
          {title ? (
            <Text
              variant="bodyLg"
              weight="medium"
              accessibilityRole="header"
              style={s.title}
            >
              {title}
            </Text>
          ) : null}
          {aside ? (
            <Text variant="label" tone="muted">
              {aside}
            </Text>
          ) : null}
        </View>
      ) : null}
      {status === undefined ? (
        body
      ) : status === 'error' ? (
        <EmptyState
          variant="section"
          icon={AlertGlyph}
          title={errorText}
          action={
            onRetry ? { label: '다시 시도', onPress: onRetry } : undefined
          }
        />
      ) : (
        <Settle
          loading={status === 'loading'}
          skeleton={skeleton ?? <Skeleton lines={3} />}
          style={s.body}
        >
          {body}
        </Settle>
      )}
    </View>
  );
}
