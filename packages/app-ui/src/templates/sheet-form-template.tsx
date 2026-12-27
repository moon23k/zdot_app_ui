import type { ComponentRef, ReactNode, Ref } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { HeaderAction, NavHeader } from '../components/page-header/nav-header';
import { Text } from '../components/text/text';
import { useScreenInsets } from '../theme/inset-provider';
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
    padding: t.layout.screenX,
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
  lead: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
  },
  title: { flexShrink: 1 },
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
          <Text variant="title" accessibilityRole="header" style={s.title}>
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
  topInset: givenTop,
  bottomInset: givenBottom,
  scrollRef,
  onScrollY,
  children,
}: SheetFormTemplateProps) {
  const { top: topInset, bottom: bottomInset } = useScreenInsets({
    top: givenTop,
    bottom: givenBottom,
  });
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
        surface="card"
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
          primaryAction={primaryAction}
          secondaryAction={secondaryAction}
          bottomInset={bottomInset}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}
