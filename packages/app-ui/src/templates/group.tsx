import type { ReactNode } from 'react';
import { View } from 'react-native';
import { GroupStack } from '../internal/edge';
import { AlertGlyph } from '../internal/glyphs';
import { SectionHead } from '../internal/section-head';
import { Settle } from '../internal/settle';
import { EmptyState } from '../components/empty-state/empty-state';
import { Skeleton } from '../components/skeleton/skeleton';
import type { LoadStatus } from '../theme/contract';
import { makeStyles } from '../utils/styles';

export type GroupProps = {
  title?: string;
  aside?: string;
  status?: LoadStatus;
  skeleton?: ReactNode;
  onRetry?: () => void;
  children: ReactNode;
};

const useStyles = makeStyles((t) => ({
  root: { gap: t.layout.groupGap },
}));

export function Group({
  title,
  aside,
  status,
  skeleton,
  onRetry,
  children,
}: GroupProps) {
  const s = useStyles();
  const body = <GroupStack>{children}</GroupStack>;
  return (
    <View
      style={s.root}
      accessibilityState={status ? { busy: status === 'loading' } : undefined}
    >
      {title || aside ? <SectionHead title={title} aside={aside} /> : null}
      {status === undefined ? (
        body
      ) : status === 'error' ? (
        <EmptyState
          variant="inline"
          icon={AlertGlyph}
          title="불러오지 못했어요"
          action={
            onRetry ? { label: '다시 시도', onPress: onRetry } : undefined
          }
        />
      ) : (
        <Settle
          loading={status === 'loading'}
          skeleton={
            <GroupStack>{skeleton ?? <Skeleton lines={3} />}</GroupStack>
          }
        >
          {body}
        </Settle>
      )}
    </View>
  );
}
