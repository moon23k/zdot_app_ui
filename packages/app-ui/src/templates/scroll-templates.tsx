import {
  isValidElement,
  useRef,
  useState,
  type ComponentProps,
  type ComponentRef,
  type ReactNode,
  type Ref,
} from 'react';
import { Image, KeyboardAvoidingView, ScrollView, View } from 'react-native';
import {
  EmptyFillBottom,
  EmptyState,
  type EmptyFillArea,
} from '../components/empty-state/empty-state';
import { Photo } from '../components/photo/photo';
import { Skeleton, SkeletonText } from '../components/skeleton/skeleton';
import { Text } from '../components/text/text';
import { Won, isFigureText } from '../components/text/figures';
import { CopyGlyph, StoreGlyph } from '../internal/glyphs';
import { PressableBase } from '../internal/pressable-base';
import { useTemplateRefresh } from '../internal/refresh';
import {
  DRAG_DISMISS,
  ScrolledFill,
  useScrollKey,
  useScrollReport,
} from '../internal/scroll-signal';
import {
  RevealScope,
  RevealSlot,
  Settle,
  SkeletonSlot,
  useLoadGate,
} from '../internal/settle';
import {
  GroupGapContext,
  LeadRoot,
  SectionRoot,
  SurfaceScope,
  flatten,
  type Surface,
} from '../internal/surface';
import type { LoadStatus } from '../theme/contract';
import { useScreenInsets } from '../theme/inset-provider';
import { useTheme } from '../theme/theme-provider';
import { apart, belowHeader } from '../theme/rhythm';
import { makeStyles } from '../utils/styles';
import {
  BottomBar,
  ListSection,
  Notice,
  type BottomBarSummary,
  type TemplateAction,
  type TemplateNotice,
} from './parts';

export type TemplateHero = {
  title: string;
  status?: LoadStatus;
  statusLine?: string;
  statusTone?: 'primary' | 'warning' | 'danger';
  titleSuffix?: string;
  titleSize?: 'md' | 'lg';
  overline?: ReactNode;
  captionTone?: 'muted' | 'warning';
  aside?: ReactNode;
  caption?: string;
  onCopy?: () => void;
  copyLabel?: string;
  image?: string | null;
  children?: ReactNode;
};

type ScrollTemplateProps = {
  header?: ReactNode;
  hero?: TemplateHero;
  top?: ReactNode;
  heading?: { title: string; image?: string | null };
  notice?: TemplateNotice;
  primaryAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  actionSummary?: BottomBarSummary;
  refreshing?: boolean;
  onRefresh?: () => void;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  bottomInset?: number;
  footer?: ReactNode;
  pinned?: ReactNode;
  surface?: Surface;
  keyboardDismissMode?: typeof DRAG_DISMISS;
  children: ReactNode;
};

const MEDIA = 64;

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  plain: { backgroundColor: t.colors.background },
  content: {
    flexGrow: 1,
    paddingTop: belowHeader(t),
    paddingBottom: t.layout.sectionGap,
  },
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: t.layout.itemGap,
    paddingHorizontal: t.layout.screenX,
  },
  topAfter: { paddingTop: t.space[2] },
  topLast: { paddingBottom: t.layout.visible.row },
  notice: { paddingBottom: t.layout.visible.row },
  noticeAfter: { paddingTop: t.layout.visible.part },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[3],
    paddingBottom: apart(t, t.layout.visible.row, 'label'),
    paddingHorizontal: t.layout.screenX,
  },
  headingText: { flex: 1 },
  hero: {
    paddingBottom: apart(t, t.layout.visible.row, 'label'),
    paddingHorizontal: t.layout.screenX,
    gap: t.space[1],
  },
  heroCard: {
    marginHorizontal: t.layout.screenX,
    paddingTop: t.layout.screenX,
    paddingBottom: t.layout.screenX,
    paddingHorizontal: t.layout.screenX,
    borderRadius: t.radius.xl,
  },
  heroCardGap: { marginBottom: t.layout.groupGap },
  heroLead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[4],
  },
  heroLeadText: { flex: 1, gap: t.space[1] },
  heroMedia: {
    width: t.photoSize.md,
    height: t.photoSize.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.recess,
  },
  heroImage: { width: '100%', height: '100%' },
  heroHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[2] + t.space[1] / 2,
  },
  heroTitle: { flex: 1 },
  statusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
    marginBottom: t.space[1],
  },
  statusDot: {
    width: t.space[1] + t.space[1] / 2,
    height: t.space[1] + t.space[1] / 2,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.primaryEdge,
  },
  statusWarning: { backgroundColor: t.colors.warning },
  statusDanger: { backgroundColor: t.colors.danger },
  heroCaption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1] + t.space[1] / 2,
  },
  heroCaptionText: { flexShrink: 1 },
  statusText: { flexShrink: 1 },
  heroBody: { marginTop: t.space[4] },
  headerGap: { height: t.layout.visible.row },
  media: { width: MEDIA },
  pad: { paddingHorizontal: t.layout.screenX },
}));

function HeroMedia({ uri, waiting }: { uri: string | null; waiting: boolean }) {
  const t = useTheme();
  const s = useStyles();
  const [failed, setFailed] = useState<string | null>(null);
  if (waiting) {
    return (
      <Skeleton
        shape="media"
        width={t.photoSize.md}
        height={t.photoSize.md}
        radius={t.radius.lg}
      />
    );
  }
  const shown = uri && failed !== uri ? uri : null;
  return (
    <View style={s.heroMedia}>
      {shown ? (
        <Image
          source={{ uri: shown }}
          resizeMode="cover"
          style={s.heroImage}
          onError={() => setFailed(shown)}
        />
      ) : (
        <StoreGlyph color={t.icon.muted} size={t.iconSize.md} />
      )}
    </View>
  );
}

function startsWithCards(children: ReactNode) {
  const first = flatten(children)[0]?.node;
  if (
    !isValidElement<ComponentProps<typeof ListSection>>(first) ||
    first.type !== ListSection
  ) {
    return false;
  }
  const { inset, title, card } = first.props;
  return inset !== false && !title && !card;
}

function HeroBlock({
  hero,
  card,
  gap,
  onTitleEnd,
}: {
  hero: TemplateHero;
  card: boolean;
  gap: boolean;
  onTitleEnd: (end: number) => void;
}) {
  const t = useTheme();
  const s = useStyles();
  const root = useRef<ComponentRef<typeof View>>(null);
  const title = useRef<ComponentRef<typeof Text>>(null);
  const rootY = useRef(0);
  const measureTitle = () => {
    if (!root.current) return;
    title.current?.measureLayout(root.current, (_x, y, _w, height) =>
      onTitleEnd(rootY.current + y + height)
    );
  };
  const heroCopyIcon = t.iconSize.sm;
  const heroGate = useLoadGate(hero.status === 'loading');
  const heroWaiting = heroGate.phase !== 'content';
  const amount = isFigureText(hero.title);
  const titleVariant = amount
    ? 'hero'
    : hero.titleSize === 'md'
      ? 'title'
      : 'screenTitle';
  const head = (
    <View style={s.heroHead}>
      {heroWaiting ? (
        <SkeletonSlot gate={heroGate} style={s.heroTitle}>
          <SkeletonText variant={titleVariant} span="mid" />
        </SkeletonSlot>
      ) : (
        <RevealSlot gate={heroGate} style={s.heroTitle}>
          <Text
            ref={title}
            onLayout={measureTitle}
            accessibilityRole="header"
            variant={titleVariant}
            tone={amount ? 'title' : undefined}
            weight={amount ? 'strong' : 'regular'}
          >
            <Won>{hero.title}</Won>
            {hero.titleSuffix ? (
              <Text
                variant={amount ? 'question' : 'label'}
                tone={amount ? 'secondary' : 'muted'}
                weight="regular"
              >
                {` ${hero.titleSuffix}`}
              </Text>
            ) : null}
          </Text>
        </RevealSlot>
      )}
      {hero.aside}
    </View>
  );
  const caption =
    hero.caption && heroWaiting ? (
      <SkeletonSlot gate={heroGate}>
        <SkeletonText variant="label" span="long" />
      </SkeletonSlot>
    ) : hero.caption ? (
      <PressableBase
        accessibilityLabel={hero.onCopy ? hero.copyLabel : undefined}
        onPress={hero.onCopy}
        style={s.heroCaption}
      >
        <Text
          variant="label"
          tone={hero.captionTone === 'warning' ? 'warning' : 'muted'}
          weight={hero.captionTone === 'warning' ? 'medium' : 'regular'}
          style={s.heroCaptionText}
        >
          {hero.caption}
        </Text>
        {hero.onCopy ? (
          <CopyGlyph color={t.colors.mutedForeground} size={heroCopyIcon} />
        ) : null}
      </PressableBase>
    ) : null;
  return (
    <View
      ref={root}
      onLayout={(event) => {
        rootY.current = event.nativeEvent.layout.y;
        measureTitle();
      }}
      style={[s.hero, card && s.heroCard, gap && s.heroCardGap]}
      accessibilityState={
        hero.status ? { busy: hero.status === 'loading' } : undefined
      }
    >
      {hero.statusLine && heroWaiting ? (
        <SkeletonSlot gate={heroGate} style={s.statusLine}>
          <SkeletonText variant="label" span="mid" />
        </SkeletonSlot>
      ) : hero.statusLine ? (
        <View style={s.statusLine}>
          <View
            style={[
              s.statusDot,
              hero.statusTone === 'warning' && s.statusWarning,
              hero.statusTone === 'danger' && s.statusDanger,
            ]}
          />
          <Text variant="label" tone="secondary" style={s.statusText}>
            {hero.statusLine}
          </Text>
        </View>
      ) : null}
      {hero.overline}
      {hero.image !== undefined ? (
        <View style={s.heroLead}>
          <HeroMedia uri={hero.image} waiting={heroWaiting} />
          <View style={s.heroLeadText}>
            {head}
            {caption}
          </View>
        </View>
      ) : (
        <>
          {head}
          {caption}
        </>
      )}
      {hero.children ? <View style={s.heroBody}>{hero.children}</View> : null}
    </View>
  );
}

function ScrollTemplate({
  header,
  hero,
  top,
  heading,
  notice,
  primaryAction,
  secondaryAction,
  actionSummary,
  refreshing = false,
  onRefresh,
  scrollRef,
  bottomInset: givenBottom,
  footer,
  pinned,
  surface = 'plain',
  keyboardDismissMode,
  children,
}: ScrollTemplateProps) {
  const { bottom: bottomInset } = useScreenInsets({ bottom: givenBottom });
  const t = useTheme();
  const s = useStyles();
  const plain = surface === 'plain';
  const refresh = useTemplateRefresh(refreshing, onRefresh);
  const viewport = useRef<ComponentRef<typeof ScrollView>>(null);
  const contentEnd = useRef<ComponentRef<typeof View>>(null);
  const [fillArea, setFillArea] = useState<EmptyFillArea | null>(null);
  const reserve =
    primaryAction || footer ? 0 : t.layout.sectionGap + bottomInset;
  const measureFill = () =>
    viewport.current?.measureInWindow((_x, y, _w, height) =>
      contentEnd.current?.measureInWindow((_ex, end) =>
        setFillArea((was) => {
          const bottom = y + height - reserve;
          return was?.bottom === bottom && was.end === end
            ? was
            : { bottom, end, slack: t.layout.sectionGap };
        })
      )
    );
  const tracked = !!useScrollKey();
  const { scrollProps, setHeadingEnd } = useScrollReport(viewport, {
    surface,
    heading: hero?.status === 'loading' ? '' : hero?.title,
    onLayout: measureFill,
  });
  return refresh.scope(
    <SurfaceScope surface={surface}>
      <RevealScope>
        <KeyboardAvoidingView
          behavior="padding"
          style={[s.root, plain && s.plain]}
        >
          {pinned && tracked ? (
            <View>
              <ScrolledFill />
              {pinned}
            </View>
          ) : (
            pinned
          )}
          <EmptyFillBottom.Provider value={fillArea}>
            <ScrollView
              ref={(node) => {
                viewport.current = node;
                if (typeof scrollRef === 'function') scrollRef(node);
                else if (scrollRef) scrollRef.current = node;
              }}
              {...scrollProps}
              keyboardDismissMode={keyboardDismissMode}
              contentContainerStyle={[
                s.content,
                header ? { paddingTop: 0 } : null,
                primaryAction || footer
                  ? null
                  : { paddingBottom: t.layout.sectionGap + bottomInset },
              ]}
              keyboardShouldPersistTaps="handled"
              refreshControl={refresh.control}
            >
              {header ? (
                <>
                  {header}
                  <View style={s.headerGap} />
                </>
              ) : null}
              {hero ? (
                <HeroBlock
                  hero={hero}
                  onTitleEnd={setHeadingEnd}
                  card={!plain}
                  gap={
                    !plain &&
                    !(heading || top || notice) &&
                    startsWithCards(children)
                  }
                />
              ) : null}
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
                  </View>
                </View>
              ) : null}
              {top ? (
                <View
                  style={[
                    s.top,
                    !!(hero || heading) && s.topAfter,
                    !notice && s.topLast,
                  ]}
                >
                  {top}
                </View>
              ) : null}
              {notice ? (
                <View
                  style={[
                    s.notice,
                    !!(hero || heading || top) && s.noticeAfter,
                  ]}
                >
                  <Notice notice={notice} />
                </View>
              ) : null}
              {plain ? (
                <LeadRoot>
                  <SectionRoot
                    pull={!(hero || heading || top || notice)}
                    tail={<View ref={contentEnd} onLayout={measureFill} />}
                  >
                    {children}
                  </SectionRoot>
                </LeadRoot>
              ) : (
                <>
                  {hero || heading || top || notice ? (
                    children
                  ) : (
                    <LeadRoot>{children}</LeadRoot>
                  )}
                  <View ref={contentEnd} onLayout={measureFill} />
                </>
              )}
            </ScrollView>
          </EmptyFillBottom.Provider>
          {footer ? (
            footer
          ) : primaryAction ? (
            <BottomBar
              primaryAction={primaryAction}
              secondaryAction={secondaryAction}
              summary={actionSummary}
              bottomInset={bottomInset}
            />
          ) : null}
        </KeyboardAvoidingView>
      </RevealScope>
    </SurfaceScope>
  );
}

export type DetailTemplateProps = {
  hero?: TemplateHero;
  status?: ReactNode;
  title?: string;
  image?: string | null;
  notice?: TemplateNotice;
  primaryAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  actionSummary?: BottomBarSummary;
  refreshing?: boolean;
  onRefresh?: () => void;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  bottomInset?: number;
  footer?: ReactNode;
  pinned?: ReactNode;
  surface?: Surface;
  children: ReactNode;
};

export function DetailTemplate({
  status,
  title,
  image,
  ...rest
}: DetailTemplateProps) {
  return (
    <ScrollTemplate
      top={status}
      heading={title ? { title, image } : undefined}
      {...rest}
    />
  );
}

export type FormTemplateProps = {
  surface?: Surface;
  notice?: TemplateNotice;
  saveAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  bottomInset?: number;
  children: ReactNode;
};

export function FormTemplate({ saveAction, ...rest }: FormTemplateProps) {
  return (
    <ScrollTemplate
      primaryAction={saveAction}
      keyboardDismissMode={DRAG_DISMISS}
      {...rest}
    />
  );
}

export type MenuTemplateProps = {
  refreshing?: boolean;
  onRefresh?: () => void;
  bottomInset?: number;
  children: ReactNode;
};

export function MenuTemplate(props: MenuTemplateProps) {
  return <ScrollTemplate {...props} />;
}

export type DashboardTemplateProps = {
  header?: ReactNode;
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
  header,
  banner,
  status,
  skeleton,
  errorText = '불러오지 못했어요',
  onRetry,
  children,
  ...rest
}: DashboardTemplateProps) {
  const t = useTheme();
  const s = useStyles();
  const { screenX, visible } = t.layout;
  return (
    <GroupGapContext.Provider value={visible.row + screenX * 2}>
      <ScrollTemplate header={header} {...rest}>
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
    </GroupGapContext.Provider>
  );
}
