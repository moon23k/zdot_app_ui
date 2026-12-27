import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '../components/text/text';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { ChevronGlyph, CloseGlyph, SparklesGlyph } from './glyphs';
import { renderIcon, type IconSlot } from './icon';
import { PressableBase } from './pressable-base';

export type SheetHeadAction = {
  icon: IconSlot;
  label: string;
  onPress: () => void;
};

export type SheetHeadProps = {
  title?: string;
  onClose: () => void;
  ai?: boolean;
  end?: ReactNode;
  action?: SheetHeadAction;
  closeLabel?: string;
  closeButton?: boolean;
  onBack?: () => void;
  backLabel?: string;
};

const useStyles = makeStyles((t) => ({
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.border,
  },
  head: {
    height: t.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2],
    paddingLeft: t.layout.screenX,
    paddingRight: t.space[2],
  },
  backed: { paddingLeft: t.space[1], gap: 0 },
  flip: { transform: [{ scaleX: -1 }] },
  title: { flexShrink: 1 },
  end: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center' },
  close: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
  },
}));

export function SheetTitle({ children }: { children: string }) {
  const s = useStyles();
  return (
    <Text
      accessibilityRole="header"
      numberOfLines={1}
      variant="bodyLg"
      tone="title"
      weight="medium"
      style={s.title}
    >
      {children}
    </Text>
  );
}

export function SheetHead({
  title,
  onClose,
  ai,
  end,
  action,
  closeLabel = '닫기',
  closeButton = true,
  onBack,
  backLabel = '뒤로',
}: SheetHeadProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <View>
      <View style={s.handle} />
      <View style={[s.head, onBack && s.backed]}>
        {onBack ? (
          <PressableBase
            onPress={onBack}
            accessibilityLabel={backLabel}
            style={[s.close, s.flip]}
          >
            <ChevronGlyph color={t.icon.strong} size={t.iconSize.md} />
          </PressableBase>
        ) : null}
        {ai ? (
          <SparklesGlyph color={t.icon.default} size={t.iconSize.md} />
        ) : null}
        {title ? <SheetTitle>{title}</SheetTitle> : null}
        <View style={s.end}>
          {end}
          {action ? (
            <PressableBase
              onPress={action.onPress}
              accessibilityLabel={action.label}
              style={s.close}
            >
              {renderIcon(action.icon, {
                color: t.icon.default,
                size: t.iconSize.md,
              })}
            </PressableBase>
          ) : null}
          {closeButton ? (
            <PressableBase
              onPress={onClose}
              accessibilityLabel={closeLabel}
              style={s.close}
            >
              <CloseGlyph color={t.icon.strong} size={t.iconSize.md} />
            </PressableBase>
          ) : null}
        </View>
      </View>
    </View>
  );
}
