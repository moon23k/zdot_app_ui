import type { ReactNode } from 'react';
import { View } from 'react-native';
import { EmptyState } from '../components/empty-state/empty-state';
import { Skeleton } from '../components/skeleton/skeleton';
import { Settle } from '../internal/settle';
import { BleedContext, SurfaceScope } from '../internal/surface';
import type { LoadStatus } from '../theme/contract';
import { useScreenInsets } from '../theme/inset-provider';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { ActionButton, type TemplateAction } from './parts';

export type CalendarTemplateProps = {
  calendar: ReactNode;
  panel?: { field: ReactNode; rows?: ReactNode; action?: TemplateAction };
  bottomInset?: number;
  status?: LoadStatus;
  skeleton?: ReactNode;
  errorText?: string;
  onRetry?: () => void;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  region: { flex: 1 },
  pad: { paddingHorizontal: t.layout.screenX },
  panel: {
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
    paddingTop: t.space[3],
    backgroundColor: t.colors.background,
  },
  field: { paddingHorizontal: t.layout.screenX },
  action: { paddingHorizontal: t.layout.screenX, paddingTop: t.space[3] },
}));

export function CalendarTemplate({
  calendar,
  panel,
  bottomInset: givenBottom,
  status,
  skeleton,
  errorText = '불러오지 못했어요',
  onRetry,
}: CalendarTemplateProps) {
  const { bottom: bottomInset } = useScreenInsets({ bottom: givenBottom });
  const t = useTheme();
  const s = useStyles();
  return (
    <View style={s.root}>
      {status === undefined ? (
        calendar
      ) : status === 'error' ? (
        <EmptyState
          variant="error"
          title={errorText}
          action={
            onRetry ? { label: '다시 시도', onPress: onRetry } : undefined
          }
        />
      ) : (
        <View
          style={s.region}
          accessibilityState={{ busy: status === 'loading' }}
        >
          <Settle
            fill
            loading={status === 'loading'}
            skeleton={
              skeleton ?? (
                <View style={s.pad}>
                  <Skeleton lines={3} />
                </View>
              )
            }
          >
            {calendar}
          </Settle>
        </View>
      )}
      {panel ? (
        <View
          style={[
            s.panel,
            { paddingBottom: t.layout.footerBottom + bottomInset },
          ]}
        >
          <SurfaceScope surface="plain">
            <View style={s.field}>
              <BleedContext.Provider value={t.layout.screenX}>
                {panel.field}
              </BleedContext.Provider>
            </View>
            {panel.rows}
          </SurfaceScope>
          {panel.action ? (
            <View style={s.action}>
              <ActionButton action={panel.action} />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
