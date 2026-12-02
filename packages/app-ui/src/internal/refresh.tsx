import type { ReactElement } from 'react';
import { RefreshControl, type RefreshControlProps } from 'react-native';
import { useTheme } from '../theme/theme-provider';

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
