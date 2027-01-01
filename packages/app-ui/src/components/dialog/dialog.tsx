import { Animated, Modal, View } from 'react-native';
import { useRowEdge } from '../../internal/flush-row';
import { Backdrop, useOverlayTransition } from '../../internal/overlay';
import { makeStyles } from '../../utils/styles';
import { Button } from '../button/button';
import type { ReasonNotice } from '../notice-row/notice-row';
import { Photo } from '../photo/photo';
import { Text } from '../text/text';
import { ToastHost } from '../toast/toast';
import { ValueRows, type ValueRow } from '../value-rows/value-rows';

export type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  notice?: ReasonNotice;
  onConfirm: () => void;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
  done?: boolean;
  dismissible?: boolean;
  images?: string[];
  rows?: readonly ValueRow[];
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, justifyContent: 'center', padding: t.space[6] },
  panel: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 360,
    paddingTop: t.space[6],
    paddingHorizontal: t.space[5],
    paddingBottom: t.space[5],
    gap: t.space[5],
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.background,
    boxShadow: t.shadow.md,
  },
  center: { textAlign: 'center' },
  copy: { gap: t.space[2] },
  images: { flexDirection: 'row', gap: t.space[2] },
  image: { flex: 1 },
  actions: { flexDirection: 'row', gap: t.space[2] },
  action: { flex: 1 },
}));

export function Dialog({
  open,
  onOpenChange,
  title,
  notice,
  onConfirm,
  confirmLabel,
  cancelLabel = '닫기',
  danger = false,
  loading = false,
  done = false,
  dismissible = true,
  images,
  rows,
}: DialogProps) {
  const s = useStyles();
  const { mounted, progress } = useOverlayTransition(open);
  useRowEdge(null);
  const busy = loading || done;

  const close = () => {
    if (dismissible && !busy) onOpenChange(false);
  };

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
    >
      <Backdrop progress={progress} onPress={close} label={cancelLabel} />
      <View pointerEvents="box-none" style={s.root}>
        <Animated.View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[
            s.panel,
            {
              opacity: progress,
              transform: [
                {
                  scale: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.96, 1],
                  }),
                },
              ],
            },
          ]}
        >
          {images?.length ? (
            <View style={s.images}>
              {images.slice(0, 3).map((uri) => (
                <Photo
                  key={uri}
                  source={{ uri }}
                  seed={uri}
                  style={s.image}
                  accessibilityIgnoresInvertColors
                />
              ))}
            </View>
          ) : null}
          <View style={s.copy}>
            <Text accessibilityRole="header" variant="title" style={s.center}>
              {title}
            </Text>
            {notice ? (
              <Text tone="muted" style={s.center}>
                {notice.text}
              </Text>
            ) : null}
          </View>
          {rows?.length ? <ValueRows rows={rows} /> : null}
          <View style={s.actions}>
            <Button
              variant="secondary"
              style={s.action}
              disabled={busy}
              onPress={() => onOpenChange(false)}
            >
              {cancelLabel}
            </Button>
            <Button
              variant={danger ? 'danger' : 'primary'}
              style={s.action}
              loading={loading}
              done={done}
              onPress={onConfirm}
            >
              {confirmLabel}
            </Button>
          </View>
        </Animated.View>
      </View>
      <ToastHost />
    </Modal>
  );
}
