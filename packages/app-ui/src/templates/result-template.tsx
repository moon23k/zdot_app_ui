import { useState, type ReactNode } from 'react';
import {
  Modal,
  ScrollView,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { NavHeader } from '../components/page-header/nav-header';
import { Text } from '../components/text/text';
import { PressableBase } from '../internal/pressable-base';
import { BackdropScope, type Backdrop } from '../internal/backdrop';
import {
  LeadContext,
  SurfaceScope,
  useGroupMark,
  useTally,
} from '../internal/surface';
import { useDeviceInsets, useScreenInsets } from '../theme/inset-provider';
import { useTheme } from '../theme/theme-provider';
import { makeStyles } from '../utils/styles';
import { BottomBar, PageDots, type TemplateAction } from './parts';

export type ResultPreview = {
  key: string;
  label: string;
  render: (mode: 'card' | 'full') => ReactNode;
};

export type ResultTemplateProps = {
  title?: string;
  captions?: boolean;
  previews: readonly ResultPreview[];
  index: number;
  onIndexChange: (index: number) => void;
  progress?: ReactNode;
  tray?: ReactNode;
  primaryAction?: TemplateAction;
  secondaryAction?: TemplateAction;
  openLabel?: string;
  closeLabel?: string;
  bottomInset?: number;
  viewerInsets?: { top: number; bottom: number };
  backdrop?: Backdrop;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  desk: { backgroundColor: t.colors.background },
  body: { flex: 1, paddingTop: t.space[2] },
  heading: {
    paddingTop: t.layout.screenTop,
    paddingBottom: t.layout.groupGap,
    paddingHorizontal: t.layout.screenX,
  },
  pager: { flex: 1 },
  page: { gap: t.space[2] },
  card: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.muted,
  },
  dots: { paddingVertical: t.layout.groupGap },
  progress: { flex: 1, paddingHorizontal: t.layout.screenX },
  trayGroup: { paddingBottom: t.layout.groupGap },
  trayAfterDots: { marginTop: -t.layout.groupGap },
  viewer: { flex: 1, backgroundColor: t.colors.surface },
  full: { flex: 1 },
}));

function Tray({ dots, children }: { dots: boolean; children: ReactNode }) {
  const s = useStyles();
  const [tally, addGroup] = useTally();
  const mark = useGroupMark('tray', addGroup, null);
  const group = !!tally.tray;
  return (
    <SurfaceScope surface="plain">
      <LeadContext.Provider value={mark}>
        <View style={[group && s.trayGroup, group && dots && s.trayAfterDots]}>
          {children}
        </View>
      </LeadContext.Provider>
    </SurfaceScope>
  );
}

function Viewer({
  previews,
  index,
  onIndexChange,
  onClose,
  primaryAction,
  closeLabel,
  insets,
}: {
  previews: readonly ResultPreview[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  primaryAction?: TemplateAction;
  closeLabel: string;
  insets: { top: number; bottom: number };
}) {
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const current = previews[index];
  return (
    <View style={s.viewer}>
      <NavHeader
        title=""
        leading="close"
        leadingLabel={closeLabel}
        onLeadingPress={onClose}
        topInset={insets.top}
      />
      <ScrollView
        horizontal
        pagingEnabled
        accessibilityLabel={
          current
            ? `${current.label} · ${index + 1} / ${previews.length}`
            : undefined
        }
        showsHorizontalScrollIndicator={false}
        onLayout={(e: LayoutChangeEvent) =>
          setWidth(e.nativeEvent.layout.width)
        }
        contentOffset={{ x: index * width, y: 0 }}
        onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) =>
          width &&
          onIndexChange(Math.round(e.nativeEvent.contentOffset.x / width))
        }
        style={s.full}
      >
        {previews.map((preview) => (
          <View key={preview.key} style={{ width }}>
            {preview.render('full')}
          </View>
        ))}
      </ScrollView>
      {primaryAction ? (
        <BottomBar primaryAction={primaryAction} bottomInset={insets.bottom} />
      ) : null}
    </View>
  );
}

export function ResultTemplate({
  title,
  captions = false,
  previews,
  index,
  onIndexChange,
  progress,
  tray,
  primaryAction,
  secondaryAction,
  openLabel = '크게 보기',
  closeLabel = '닫기',
  bottomInset: givenBottom,
  viewerInsets,
  backdrop = 'plain',
}: ResultTemplateProps) {
  const { bottom: bottomInset } = useScreenInsets({ bottom: givenBottom });
  const device = useDeviceInsets();
  const t = useTheme();
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const page = Math.max(0, width - t.layout.screenX * 2 - t.space[6]);
  const step = page + t.layout.itemGap;

  return (
    <View style={[s.root, backdrop === 'desk' && s.desk]}>
      <BackdropScope backdrop={backdrop}>
        {title ? (
          <Text
            accessibilityRole="header"
            variant="screenTitle"
            style={s.heading}
          >
            {title}
          </Text>
        ) : null}
        <View
          style={s.body}
          onLayout={(e: LayoutChangeEvent) =>
            setWidth(e.nativeEvent.layout.width)
          }
        >
          {progress ? (
            <View style={s.progress}>{progress}</View>
          ) : (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={step || undefined}
                decelerationRate="fast"
                contentContainerStyle={{
                  gap: t.layout.itemGap,
                  paddingHorizontal: t.layout.screenX,
                }}
                onMomentumScrollEnd={(
                  e: NativeSyntheticEvent<NativeScrollEvent>
                ) =>
                  step &&
                  onIndexChange(
                    Math.round(e.nativeEvent.contentOffset.x / step)
                  )
                }
                style={s.pager}
              >
                {previews.map((preview, i) => (
                  <View key={preview.key} style={[s.page, { width: page }]}>
                    <PressableBase
                      feedback="row"
                      onPress={() => {
                        onIndexChange(i);
                        setOpen(true);
                      }}
                      accessibilityLabel={`${preview.label} ${openLabel}`}
                      style={s.card}
                    >
                      {preview.render('card')}
                    </PressableBase>
                    {captions ? (
                      <Text variant="label" weight="medium">
                        {preview.label}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </ScrollView>
              {previews.length > 1 ? (
                <PageDots
                  keys={previews.map((preview) => preview.key)}
                  index={index}
                  style={s.dots}
                />
              ) : null}
            </>
          )}
        </View>
        {tray ? (
          <Tray dots={!progress && previews.length > 1}>{tray}</Tray>
        ) : null}
        {primaryAction ? (
          <BottomBar
            primaryAction={primaryAction}
            secondaryAction={secondaryAction}
            bottomInset={bottomInset}
          />
        ) : null}
        <Modal
          visible={open}
          animationType="slide"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={() => setOpen(false)}
        >
          <Viewer
            previews={previews}
            index={index}
            onIndexChange={onIndexChange}
            onClose={() => setOpen(false)}
            primaryAction={primaryAction}
            closeLabel={closeLabel}
            insets={
              viewerInsets ?? {
                top: device.top,
                bottom: givenBottom ?? device.bottom,
              }
            }
          />
        </Modal>
      </BackdropScope>
    </View>
  );
}
