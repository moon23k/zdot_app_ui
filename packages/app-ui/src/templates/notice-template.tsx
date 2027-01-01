import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { ButtonGhost } from '../components/button/button';
import { Checkbox } from '../components/checkbox/checkbox';
import { EmptyState } from '../components/empty-state/empty-state';
import { Skeleton, SkeletonText } from '../components/skeleton/skeleton';
import { Text } from '../components/text/text';
import { SplitActions } from '../internal/split-actions';
import { CloseGlyph } from '../internal/glyphs';
import {
  RevealScope,
  RevealSlot,
  Settle,
  SkeletonSlot,
  useLoadGate,
} from '../internal/settle';
import type { LoadStatus } from '../theme/contract';
import { useScreenInsets } from '../theme/inset-provider';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { BleedContext, SurfaceScope } from '../internal/surface';
import {
  ActionButton,
  HeaderIconButton,
  type TemplateAction,
  type TemplateNotice,
} from './parts';

export type NoticeConsent = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
};

export type NoticeTemplateProps = {
  title: string;
  titleLoading?: boolean;
  notice?: TemplateNotice;
  onClose?: () => void;
  closeLabel?: string;
  center?: boolean;
  bleed?: boolean;
  consent?: NoticeConsent;
  primaryAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  topInset?: number;
  bottomInset?: number;
  status?: LoadStatus;
  skeleton?: ReactNode;
  errorText?: string;
  onRetry?: () => void;
  children?: ReactNode;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  header: {
    height: t.headerHeight,
    justifyContent: 'center',
    paddingHorizontal: t.space[1],
  },
  body: {
    flexGrow: 1,
    paddingTop: t.layout.screenTop,
    paddingBottom: t.space[6],
    gap: t.space[6],
  },
  center: { justifyContent: 'center', alignItems: 'center' },
  centerText: { textAlign: 'center' },
  centerBar: { alignSelf: 'center' },
  head: { gap: t.space[2] },
  pad: { paddingHorizontal: t.layout.screenX },
  footer: {
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.space[3],
    gap: t.space[3],
  },
}));

export function NoticeTemplate({
  title,
  titleLoading,
  notice,
  onClose,
  closeLabel = '닫기',
  center = false,
  bleed = false,
  consent,
  primaryAction,
  secondaryAction,
  topInset: givenTop,
  bottomInset: givenBottom,
  status,
  skeleton,
  errorText = '불러오지 못했어요',
  onRetry,
  children,
}: NoticeTemplateProps) {
  const { top: topInset, bottom: bottomInset } = useScreenInsets({
    top: givenTop,
    bottom: givenBottom,
  });
  const t = useTheme();
  const s = useStyles();
  const titleGate = useLoadGate(titleLoading === true);
  const head = (
    <>
      <Text
        variant="screenTitle"
        accessibilityRole="header"
        style={center ? s.centerText : undefined}
      >
        {title}
      </Text>
      {notice ? (
        <Text variant="bodyLg" style={center ? s.centerText : undefined}>
          {notice.text}
        </Text>
      ) : null}
    </>
  );
  const titleWaits = titleGate.phase !== 'content';
  const heading =
    titleLoading === undefined ? (
      <View style={[s.head, s.pad]}>{head}</View>
    ) : titleWaits && status === 'error' ? null : titleWaits ? (
      <SkeletonSlot gate={titleGate} style={[s.head, s.pad]}>
        <SkeletonText
          variant="screenTitle"
          span="mid"
          style={center ? s.centerBar : undefined}
        />
      </SkeletonSlot>
    ) : (
      <RevealSlot gate={titleGate} style={[s.head, s.pad]}>
        {head}
      </RevealSlot>
    );
  const content = children ? (
    <View style={bleed ? undefined : s.pad}>
      <BleedContext.Provider value={bleed ? 0 : t.layout.screenX}>
        {children}
      </BleedContext.Provider>
    </View>
  ) : null;
  return (
    <SurfaceScope surface="plain">
      <RevealScope>
        <View
          style={[s.root, { paddingTop: topInset }]}
          accessibilityState={
            status ? { busy: status === 'loading' } : undefined
          }
        >
          <View style={s.header}>
            {onClose ? (
              <HeaderIconButton
                icon={CloseGlyph}
                label={closeLabel}
                onPress={onClose}
              />
            ) : null}
          </View>
          <ScrollView contentContainerStyle={[s.body, center && s.center]}>
            {heading}
            {status === undefined ? (
              content
            ) : status === 'error' ? (
              <View style={s.pad}>
                <EmptyState
                  variant="error"
                  title={errorText}
                  action={
                    onRetry
                      ? { label: '다시 시도', onPress: onRetry }
                      : undefined
                  }
                />
              </View>
            ) : (
              <Settle
                loading={status === 'loading'}
                skeleton={
                  <View style={s.pad}>
                    <BleedContext.Provider value={t.layout.screenX}>
                      {skeleton ?? <Skeleton lines={3} />}
                    </BleedContext.Provider>
                  </View>
                }
              >
                {content}
              </Settle>
            )}
          </ScrollView>
          {primaryAction ? (
            <View
              style={[
                s.footer,
                { paddingBottom: t.layout.footerBottom + bottomInset },
              ]}
            >
              {consent ? (
                <Checkbox
                  label={consent.label}
                  value={consent.value}
                  onValueChange={consent.onValueChange}
                />
              ) : null}
              <SplitActions
                ghost={ButtonGhost}
                primaryAction={primaryAction}
                secondaryAction={secondaryAction}
                render={(action, second) => (
                  <ActionButton
                    action={action}
                    variant={second ? 'secondary' : undefined}
                  />
                )}
              />
            </View>
          ) : null}
        </View>
      </RevealScope>
    </SurfaceScope>
  );
}
