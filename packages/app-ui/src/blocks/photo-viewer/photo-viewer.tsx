import {
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  Modal,
  ScrollView,
  View,
  type AccessibilityActionEvent,
  type ImageSourcePropType,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import { CloseGlyph } from '../../internal/glyphs';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { ThemeProvider, useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { imageSource } from '../image-tile-grid/image-tile-grid';

export type PhotoViewerItem = {
  key: string;
  label?: string;
  uri?: string | null;
  source?: ImageSourcePropType;
  aspectRatio?: number;
};

export type PhotoViewerProps = {
  open: boolean;
  onClose: () => void;
  items: readonly PhotoViewerItem[];
  index: number;
  onIndexChange: (index: number) => void;
  info?: ReactNode | ((index: number) => ReactNode);
  children?: ReactNode;
  end?: ReactNode;
  closeLabel?: string;
  topInset?: number;
  bottomInset?: number;
};

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  bar: {
    height: t.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: t.space[1],
  },
  button: {
    width: t.minTouchSize,
    height: t.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: { flex: 1, textAlign: 'center' },
  pager: { flex: 1 },
  page: { justifyContent: 'center' },
  info: {
    position: 'absolute',
    left: t.space[4],
    right: t.space[4],
    gap: t.space[1] / 2,
    paddingHorizontal: t.space[4],
    paddingVertical: t.space[3],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surface,
  },
}));

export function PhotoViewer(props: PhotoViewerProps) {
  return (
    <Modal
      visible={props.open}
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={props.onClose}
    >
      <ThemeProvider colorScheme="dark">
        <PhotoViewerBody {...props} />
      </ThemeProvider>
    </Modal>
  );
}

function PhotoViewerBody({
  onClose,
  items,
  index,
  onIndexChange,
  info,
  children,
  end,
  closeLabel = '닫기',
  topInset = 0,
  bottomInset = 0,
}: PhotoViewerProps) {
  const t = useTheme();
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const at = useRef<number | null>(null);
  const laid = useRef(0);
  const count = items.length;
  const current = Math.min(Math.max(index, 0), Math.max(count - 1, 0));
  const item = items[current];

  useEffect(() => {
    if (!width) return;
    const resized = laid.current !== width;
    if (!resized && at.current === current) return;
    scroller.current?.scrollTo({
      x: current * width,
      y: 0,
      animated: at.current !== null && !resized,
    });
    at.current = current;
    laid.current = width;
  }, [current, width]);

  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    const next = Math.min(
      Math.max(Math.round(e.nativeEvent.contentOffset.x / width), 0),
      Math.max(count - 1, 0)
    );
    at.current = next;
    if (next !== index) {
      haptic('select');
      onIndexChange(next);
    }
  };

  const act = (e: AccessibilityActionEvent) => {
    const name = e.nativeEvent.actionName;
    if (name === 'increment' && current < count - 1) onIndexChange(current + 1);
    if (name === 'decrement' && current > 0) onIndexChange(current - 1);
  };

  const detail =
    typeof info === 'function' ? info(current) : (info ?? children);

  return (
    <View accessibilityViewIsModal style={[s.root, { paddingTop: topInset }]}>
      <View style={s.bar}>
        <PressableBase
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          feedback="small"
          onPress={onClose}
          style={s.button}
        >
          <CloseGlyph color={t.icon.strong} size={t.iconSize.lg} />
        </PressableBase>
        <Text tone="title" style={s.count}>
          {count ? `${current + 1} / ${count}` : ''}
        </Text>
        <View style={s.button}>{end}</View>
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={item?.label ?? ''}
        accessibilityValue={
          count ? { text: `${current + 1}/${count}` } : undefined
        }
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={act}
        style={s.pager}
      >
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          onMomentumScrollEnd={settle}
        >
          {items.map((page) => (
            <View
              key={page.key}
              style={[s.page, { width: width || undefined }]}
            >
              <Photo
                source={imageSource(page)}
                aspectRatio={page.aspectRatio ?? 1}
                radius={0}
                seed={page.key}
                accessibilityIgnoresInvertColors
              />
            </View>
          ))}
        </ScrollView>
      </View>
      {detail ? (
        <View style={[s.info, { bottom: t.space[8] + bottomInset }]}>
          {typeof detail === 'string' ? (
            <Text tone="title" weight="medium">
              {detail}
            </Text>
          ) : (
            detail
          )}
        </View>
      ) : null}
    </View>
  );
}
