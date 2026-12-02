import type { ComponentRef, ReactNode, Ref } from 'react';
import {
  KeyboardAvoidingView,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import { EmptyState } from '../components/empty-state/empty-state';
import { Photo } from '../components/photo/photo';
import { Skeleton, SkeletonText } from '../components/skeleton/skeleton';
import { Text } from '../components/text/text';
import { Won, isFigureText } from '../components/text/figures';
import { CopyGlyph } from '../internal/glyphs';
import { PressableBase } from '../internal/pressable-base';
import {
  RevealScope,
  RevealSlot,
  Settle,
  SkeletonSlot,
  useLoadGate,
} from '../internal/settle';
import type { LoadStatus } from '../theme/contract';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import {
  BottomBar,
  Notice,
  type TemplateAction,
  type TemplateNotice,
} from './parts';

export type TemplateHero = {
  title: string;
  status?: LoadStatus;
  titleSuffix?: string;
  overline?: ReactNode;
  captionTone?: 'muted' | 'warning';
  aside?: ReactNode;
  caption?: string;
  onCopy?: () => void;
  copyLabel?: string;
  children?: ReactNode;
};

type ScrollTemplateProps = {
  hero?: TemplateHero;
  top?: ReactNode;
  heading?: { title: string; caption?: string; image?: string | null };
  notice?: TemplateNotice;
  primaryAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  refreshing?: boolean;
  onRefresh?: () => void;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  bottomInset?: number;
  footer?: ReactNode;
  pinned?: ReactNode;
  children: ReactNode;
};

const MEDIA = 64;

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  content: { flexGrow: 1, paddingBottom: t.layout.sectionGap },
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.layout.itemGap,
    paddingTop: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  notice: { paddingVertical: t.layout.groupGap },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingTop: t.space[4],
    paddingBottom: t.space[2],
    paddingHorizontal: t.layout.screenX,
  },
  headingText: { flex: 1, gap: t.space[1] },
  hero: {
    paddingTop: t.space[1],
    paddingBottom: t.space[6],
    paddingHorizontal: t.layout.screenX,
    gap: t.space[1],
    backgroundColor: t.colors.surface,
  },
  heroHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2] + t.space[1] / 2,
  },
  heroTitle: { flex: 1 },
  heroCaption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
  },
  heroBody: { marginTop: t.space[4] },
  media: { width: MEDIA },
  pad: { paddingHorizontal: t.layout.screenX },
}));

function HeroBlock({ hero }: { hero: TemplateHero }) {
  const t = useTheme();
  const s = useStyles();
  const heroCopyIcon = t.iconSize.sm;
  const heroGate = useLoadGate(hero.status === 'loading');
  const heroWaiting = heroGate.phase !== 'content';
  return (
    <View
      style={s.hero}
      accessibilityState={
        hero.status ? { busy: hero.status === 'loading' } : undefined
      }
    >
      {hero.overline}
      <View style={s.heroHead}>
        {heroWaiting ? (
          <SkeletonSlot gate={heroGate} style={s.heroTitle}>
            <SkeletonText variant="screenTitle" span="mid" />
          </SkeletonSlot>
        ) : (
          <RevealSlot gate={heroGate} style={s.heroTitle}>
            <Text
              accessibilityRole="header"
              variant="screenTitle"
              weight={isFigureText(hero.title) ? 'medium' : 'regular'}
            >
              <Won>{hero.title}</Won>
              {hero.titleSuffix ? (
                <Text variant="label" tone="muted" weight="regular">
                  {` ${hero.titleSuffix}`}
                </Text>
              ) : null}
            </Text>
          </RevealSlot>
        )}
        {hero.aside}
      </View>
      {hero.caption && heroWaiting ? (
        <SkeletonSlot gate={heroGate}>
          <SkeletonText variant="eyebrow" span="long" />
        </SkeletonSlot>
      ) : hero.caption ? (
        <PressableBase
          accessibilityLabel={hero.onCopy ? hero.copyLabel : undefined}
          onPress={hero.onCopy}
          style={s.heroCaption}
        >
          <Text
            variant="eyebrow"
            tone={hero.captionTone === 'warning' ? 'warning' : 'muted'}
            weight={hero.captionTone === 'warning' ? 'medium' : 'regular'}
          >
            {hero.caption}
          </Text>
          {hero.onCopy ? (
            <CopyGlyph color={t.colors.mutedForeground} size={heroCopyIcon} />
          ) : null}
        </PressableBase>
      ) : null}
      {hero.children ? <View style={s.heroBody}>{hero.children}</View> : null}
    </View>
  );
}

function ScrollTemplate({
  hero,
  top,
  heading,
  notice,
  primaryAction,
  secondaryAction,
  refreshing = false,
  onRefresh,
  scrollRef,
  bottomInset = 0,
  footer,
  pinned,
  children,
}: ScrollTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  return (
    <RevealScope>
      <KeyboardAvoidingView behavior="padding" style={s.root}>
        {pinned}
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            s.content,
            primaryAction || footer
              ? null
              : { paddingBottom: t.layout.sectionGap + bottomInset },
          ]}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            ) : undefined
          }
        >
          {hero ? <HeroBlock hero={hero} /> : null}
          {heading ? (
            <View style={s.heading}>
              {heading.image !== undefined ? (
                <Photo
                  source={{ uri: heading.image ?? '' }}
                  radius={t.radius.md}
                  style={s.media}
                />
              ) : null}
              <View style={s.headingText}>
                <Text
                  variant="screenTitle"
                  tone="point"
                  accessibilityRole="header"
                >
                  {heading.title}
                </Text>
                {heading.caption ? (
                  <Text variant="label" tone="muted">
                    {heading.caption}
                  </Text>
                ) : null}
              </View>
            </View>
          ) : null}
          {top ? <View style={s.top}>{top}</View> : null}
          {notice ? (
            <View style={s.notice}>
              <Notice notice={notice} />
            </View>
          ) : null}
          {children}
        </ScrollView>
        {footer ? (
          footer
        ) : primaryAction ? (
          <BottomBar
            primaryAction={primaryAction}
            secondaryAction={secondaryAction}
            bottomInset={bottomInset}
          />
        ) : null}
      </KeyboardAvoidingView>
    </RevealScope>
  );
}

export type DetailTemplateProps = {
  hero?: TemplateHero;
  status?: ReactNode;
  title?: string;
  caption?: string;
  image?: string | null;
  notice?: TemplateNotice;
  primaryAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  refreshing?: boolean;
  onRefresh?: () => void;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  bottomInset?: number;
  footer?: ReactNode;
  pinned?: ReactNode;
  children: ReactNode;
};

export function DetailTemplate({
  status,
  title,
  caption,
  image,
  ...rest
}: DetailTemplateProps) {
  return (
    <ScrollTemplate
      top={status}
      heading={title ? { title, caption, image } : undefined}
      {...rest}
    />
  );
}

export type FormTemplateProps = {
  notice?: TemplateNotice;
  saveAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  bottomInset?: number;
  children: ReactNode;
};

export function FormTemplate({ saveAction, ...rest }: FormTemplateProps) {
  return <ScrollTemplate primaryAction={saveAction} {...rest} />;
}

export type MenuTemplateProps = {
  bottomInset?: number;
  children: ReactNode;
};

export function MenuTemplate(props: MenuTemplateProps) {
  return <ScrollTemplate {...props} />;
}

export type DashboardTemplateProps = {
  banner?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  bottomInset?: number;
  status?: LoadStatus;
  skeleton?: ReactNode;
  errorText?: string;
  onRetry?: () => void;
  children: ReactNode;
};

export function DashboardTemplate({
  banner,
  status,
  skeleton,
  errorText = '불러오지 못했어요',
  onRetry,
  children,
  ...rest
}: DashboardTemplateProps) {
  const s = useStyles();
  return (
    <ScrollTemplate {...rest}>
      {banner}
      {status === undefined ? (
        children
      ) : status === 'error' ? (
        <EmptyState
          variant="error"
          title={errorText}
          action={
            onRetry ? { label: '다시 시도', onPress: onRetry } : undefined
          }
        />
      ) : (
        <View accessibilityState={{ busy: status === 'loading' }}>
          <Settle
            loading={status === 'loading'}
            skeleton={
              skeleton ?? (
                <View style={s.pad}>
                  <Skeleton lines={3} />
                </View>
              )
            }
          >
            {children}
          </Settle>
        </View>
      )}
    </ScrollTemplate>
  );
}
