import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '../components/text/text';
import { PressableBase } from '../internal/pressable-base';
import { BottomBar, type TemplateAction } from '../templates/parts';
import { makeStyles } from '../utils/styles';

export type AdjustTemplateProps = {
  preview: ReactNode;
  compareLabel?: string;
  onCompareChange?: (comparing: boolean) => void;
  controls: ReactNode;
  primaryAction: TemplateAction;
  bottomInset?: number;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  stage: {
    flex: 1,
    minHeight: 0,
    backgroundColor: t.colors.muted,
    overflow: 'hidden',
  },
  compare: {
    position: 'absolute',
    top: t.space[2],
    right: t.space[3],
    paddingHorizontal: t.space[3],
    paddingVertical: t.space[1],
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
  controls: { paddingTop: t.layout.groupGap, gap: t.layout.groupGap },
}));

export function AdjustTemplate({
  preview,
  compareLabel = '원본과 비교',
  onCompareChange,
  controls,
  primaryAction,
  bottomInset = 0,
}: AdjustTemplateProps) {
  const s = useStyles();
  return (
    <View style={s.root}>
      <View style={s.stage}>
        {preview}
        {onCompareChange ? (
          <PressableBase
            onPress={() => {}}
            onPressIn={() => onCompareChange(true)}
            onPressOut={() => onCompareChange(false)}
            accessibilityRole="button"
            accessibilityLabel={compareLabel}
            style={s.compare}
          >
            <Text variant="caption">{compareLabel}</Text>
          </PressableBase>
        ) : null}
      </View>
      <View style={s.controls}>{controls}</View>
      <BottomBar primaryAction={primaryAction} bottomInset={bottomInset} />
    </View>
  );
}
