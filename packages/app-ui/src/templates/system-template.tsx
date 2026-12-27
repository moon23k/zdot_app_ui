import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '../components/text/text';
import { renderIcon, type IconSlot } from '../internal/icon';
import {
  BackdropScope,
  useBackdropColor,
  type Backdrop,
} from '../internal/backdrop';
import { useScreenInsets } from '../theme/inset-provider';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { BottomBar, type TemplateAction, type TemplateNotice } from './parts';

export type SystemTemplateProps = {
  icon?: IconSlot;
  asset?: ReactNode;
  title?: string;
  notice?: TemplateNotice;
  primaryAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  actions?: ReactNode;
  bottomInset?: number;
  backdrop?: Backdrop;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.layout.titleGap,
    paddingHorizontal: t.layout.screenX,
  },
  title: { textAlign: 'center' },
  notice: {
    textAlign: 'center',
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.layout.footerTop,
  },
  actions: {
    gap: t.layout.itemGap,
    paddingHorizontal: t.layout.screenX,
    paddingTop: t.layout.footerTop,
  },
}));

export function SystemTemplate({
  icon,
  asset,
  title,
  notice,
  primaryAction,
  secondaryAction,
  actions,
  bottomInset: givenBottom,
  backdrop = 'plain',
}: SystemTemplateProps) {
  const { bottom: bottomInset } = useScreenInsets({ bottom: givenBottom });
  const t = useTheme();
  const s = useStyles();
  const bg = useBackdropColor(backdrop);
  return (
    <View style={[s.root, { backgroundColor: bg }]}>
      <BackdropScope backdrop={backdrop}>
        <View style={s.center}>
          {asset}
          {!asset && icon
            ? renderIcon(icon, {
                color: t.icon.default,
                size: t.controlSize.lg,
              })
            : null}
          {title ? (
            <Text
              variant="screenTitle"
              accessibilityRole="header"
              style={s.title}
            >
              {title}
            </Text>
          ) : null}
        </View>
        {notice ? (
          <Text
            variant="label"
            tone="muted"
            style={[
              s.notice,
              !actions &&
                !primaryAction && {
                  paddingBottom: t.layout.footerBottom + bottomInset,
                },
            ]}
          >
            {notice.text}
          </Text>
        ) : null}
        {actions ? (
          <View
            style={[
              s.actions,
              { paddingBottom: t.layout.footerBottom + bottomInset },
            ]}
          >
            {actions}
          </View>
        ) : primaryAction ? (
          <BottomBar
            primaryAction={primaryAction}
            secondaryAction={secondaryAction}
            bottomInset={bottomInset}
          />
        ) : null}
      </BackdropScope>
    </View>
  );
}
