import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useTemplateRefresh } from '../internal/refresh';
import { useScreenInsets } from '../theme/inset-provider';
import { makeStyles } from '../utils/styles';
import { BottomBar, type TemplateAction } from './parts';

export type SplitPreviewTemplateProps = {
  preview: ReactNode;
  saveAction?: TemplateAction;
  bottomInset?: number;
  refreshing?: boolean;
  onRefresh?: () => void;
  children: ReactNode;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  stage: {
    height: '30%',
    marginTop: t.layout.screenTop,
    marginHorizontal: t.layout.screenX,
    overflow: 'hidden',
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  panel: { flex: 1 },
  content: {
    paddingTop: t.layout.groupGap,
    paddingBottom: t.layout.groupGap,
  },
}));

export function SplitPreviewTemplate({
  preview,
  saveAction,
  bottomInset: givenBottom,
  refreshing = false,
  onRefresh,
  children,
}: SplitPreviewTemplateProps) {
  const { bottom: bottomInset } = useScreenInsets({ bottom: givenBottom });
  const s = useStyles();
  const refresh = useTemplateRefresh(refreshing, onRefresh);
  return refresh.scope(
    <KeyboardAvoidingView behavior="padding" style={s.root}>
      <View style={s.stage}>{preview}</View>
      <ScrollView
        style={s.panel}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={refresh.control}
      >
        {children}
      </ScrollView>
      {saveAction ? (
        <BottomBar primaryAction={saveAction} bottomInset={bottomInset} />
      ) : null}
    </KeyboardAvoidingView>
  );
}
