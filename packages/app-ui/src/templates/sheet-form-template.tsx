import type { ComponentRef, ReactNode, Ref } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { HeaderAction, NavHeader } from '../components/page-header/nav-header';
import { Text } from '../components/text/text';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { FlushRowContext } from '../internal/flush-row';
import { BottomBar, type TemplateAction } from './parts';

export type SheetFormTemplateProps = {
  title: string;
  titleTag?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  leading?: 'back' | 'close';
  action?: {
    label: string;
    onPress: () => void;
    disabled?: boolean;
    quiet?: boolean;
  };
  tabs?: ReactNode;
  primaryAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  topInset?: number;
  bottomInset?: number;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  onScrollY?: (y: number) => void;
  children: ReactNode;
};

export type SheetBlockProps = {
  title: string;
  aside?: ReactNode;
  lead?: ReactNode;
  onLayout?: (event: LayoutChangeEvent) => void;
  children: ReactNode;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  body: {
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[3],
    gap: t.space[3],
  },
  block: {
    padding: t.space[4] + t.space[1] / 2,
    gap: t.space[3],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.space[2],
  },
  lead: { flexDirection: 'row', alignItems: 'center', gap: t.space[1] },
  blockTitle: {
    fontSize: t.typography.title.fontSize,
    fontFamily: t.fontFamily,
    letterSpacing: t.typography.title.letterSpacing,
    lineHeight: t.typography.title.lineHeight,
  },
}));

export function SheetBlock({
  title,
  aside,
  lead,
  onLayout,
  children,
}: SheetBlockProps) {
  const s = useStyles();
  return (
    <View onLayout={onLayout} style={s.block}>
      <View style={s.head}>
        <View style={s.lead}>
          {lead}
          <Text
            weight="semibold"
            accessibilityRole="header"
            style={s.blockTitle}
          >
            {title}
          </Text>
        </View>
        {aside}
      </View>
      <FlushRowContext.Provider value>{children}</FlushRowContext.Provider>
    </View>
  );
}

export function SheetFormTemplate({
  title,
  titleTag,
  onBack,
  backLabel,
  leading = 'back',
  action,
  tabs,
  primaryAction,
  secondaryAction,
  topInset = 0,
  bottomInset = 0,
  scrollRef,
  onScrollY,
  children,
}: SheetFormTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <KeyboardAvoidingView behavior="padding" style={s.root}>
      <NavHeader
        title={title}
        titleTag={titleTag}
        leading={onBack ? leading : 'none'}
        leadingLabel={backLabel}
        onLeadingPress={onBack}
        topInset={topInset}
        right={
          action ? (
            <HeaderAction
              label={action.label}
              onPress={action.onPress}
              disabled={action.disabled}
              quiet={action.quiet}
            />
          ) : null
        }
      />
      {tabs}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          s.body,
          primaryAction ? null : { paddingBottom: t.space[6] + bottomInset },
        ]}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={32}
        onScroll={
          onScrollY
            ? (event) => onScrollY(event.nativeEvent.contentOffset.y)
            : undefined
        }
      >
        {children}
      </ScrollView>
      {primaryAction ? (
        <BottomBar
          split
          primaryAction={primaryAction}
          secondaryAction={secondaryAction}
          bottomInset={bottomInset}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}
