import type { ReactNode } from 'react';
import { View } from 'react-native';
import { RowEdgeContext } from '../internal/flush-row';
import { AlertGlyph } from '../internal/glyphs';
import { SectionHead } from '../internal/section-head';
import { StackGapContext, useSectionSlots } from '../internal/surface';
import { Settle } from '../internal/settle';
import { EmptyState } from '../components/empty-state/empty-state';
import { Skeleton } from '../components/skeleton/skeleton';
import type { LoadStatus } from '../theme/contract';
import { useTheme } from '../theme/theme-provider';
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
  stacked: { gap: 0 },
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
  const t = useTheme();
  const s = useStyles();
  const { stacked, nodes } = useSectionSlots(children);
  const body = (
    <StackGapContext.Provider value={stacked ? 0 : t.layout.groupGap}>
      <RowEdgeContext.Provider value={null}>{nodes}</RowEdgeContext.Provider>
    </StackGapContext.Provider>
  );
  return (
    <View
      style={[s.root, stacked && status === undefined && s.stacked]}
      accessibilityState={status ? { busy: status === 'loading' } : undefined}
    >
      {title || aside ? <SectionHead title={title} aside={aside} /> : null}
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
          style={[s.body, stacked && s.stacked]}
        >
          {body}
        </Settle>
      )}
    </View>
  );
}
