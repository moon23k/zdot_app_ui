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
import { VisibleStack } from '../internal/edge';
import { FlushRowContext } from '../internal/flush-row';
import {
  BleedContext,
  LeadContext,
  LeadRoot,
  SectionContext,
  StackGapContext,
  SurfaceContext,
  SurfaceScope,
  useLeadInset,
  useSectionLevel,
  useSectionSlots,
} from '../internal/surface';
import { apart, textBox } from '../theme/rhythm';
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
  title?: string;
  aside?: ReactNode;
  onLayout?: (event: LayoutChangeEvent) => void;
  children: ReactNode;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.surface },
  tabs: { overflow: 'hidden' },
  content: {
    paddingTop:
      t.layout.visible.row -
      Math.round((t.headerHeight - textBox(t.typography.title.fontSize)) / 2),
    paddingBottom: t.layout.sectionGap,
    paddingHorizontal: t.layout.screenX,
  },
  belowTabs: { paddingTop: t.layout.visible.row },
  body: { gap: t.layout.groupGap },
  group: { paddingTop: apart(t, t.layout.visible.group, 'title') },
  untitled: { paddingTop: t.layout.visible.group },
  groupHead: {
    zIndex: 1,
    paddingBottom: apart(t, t.layout.visible.part, 'title'),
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
  asideOnly: { justifyContent: 'flex-end' },
  title: { flexShrink: 1 },
}));

export function SheetBlock({
  title,
  aside,
  onLayout,
  children,
}: SheetBlockProps) {
  const t = useTheme();
  const s = useStyles();
  const level = useSectionLevel() !== null;
  const headed = !!(title || aside);
  useLeadInset(t.layout.visible.group, level);
  return (
    <View
      onLayout={onLayout}
      style={level ? [s.group, !headed && s.untitled] : s.block}
    >
      {headed ? (
        <View style={[s.head, level && s.groupHead, !title && s.asideOnly]}>
          {title ? (
            <Text variant="title" accessibilityRole="header" style={s.title}>
              {title}
            </Text>
          ) : null}
          {aside}
        </View>
      ) : null}
      <FlushRowContext.Provider value>
        {level ? (
          <LeadContext.Provider value={null}>
            <SurfaceContext.Provider value="card">
              <SectionContext.Provider value={null}>
                <BleedContext.Provider value={0}>
                  <StackGapContext.Provider value={0}>
                    <VisibleStack skipEmpty>{children}</VisibleStack>
                  </StackGapContext.Provider>
                </BleedContext.Provider>
              </SectionContext.Provider>
            </SurfaceContext.Provider>
          </LeadContext.Provider>
        ) : (
          children
        )}
      </FlushRowContext.Provider>
    </View>
  );
}

function SheetBody({ children }: { children: ReactNode }) {
  const t = useTheme();
  const s = useStyles();
  const { nodes } = useSectionSlots(children);
  return (
    <BleedContext.Provider value={t.layout.screenX}>
      <View style={s.body}>{nodes}</View>
    </BleedContext.Provider>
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
    <SurfaceScope surface="plain">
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
        {tabs ? (
          <View style={s.tabs}>
            <LeadRoot>{tabs}</LeadRoot>
          </View>
        ) : null}
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            s.content,
            tabs ? s.belowTabs : null,
            primaryAction
              ? null
              : { paddingBottom: t.layout.sectionGap + bottomInset },
          ]}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={32}
          onScroll={
            onScrollY
              ? (event) => onScrollY(event.nativeEvent.contentOffset.y)
              : undefined
          }
        >
          <LeadRoot>
            <SheetBody>{children}</SheetBody>
          </LeadRoot>
        </ScrollView>
        {primaryAction ? (
          <BottomBar
            primaryAction={primaryAction}
            secondaryAction={secondaryAction}
            bottomInset={bottomInset}
          />
        ) : null}
      </KeyboardAvoidingView>
    </SurfaceScope>
  );
}
