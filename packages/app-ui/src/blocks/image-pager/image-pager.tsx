import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  ScrollView,
  View,
  type AccessibilityActionEvent,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Photo } from '../../components/photo/photo';
import { Text } from '../../components/text/text';
import { Skeleton } from '../../components/skeleton/skeleton';
import { haptic } from '../../internal/haptics';
import { PressableBase } from '../../internal/pressable-base';
import { PageDots } from '../../templates/parts';
import { useTheme } from '../../theme/theme-provider';
import { makeStyles } from '../../utils/styles';
import { imageSource } from '../image-tile-grid/image-tile-grid';

export type ImagePagerItem = {
  key: string;
  label: string;
  uri?: string | null;
  source?: ImageSourcePropType;
  pending?: boolean;
};

export type ImagePagerProps = {
  items: readonly ImagePagerItem[];
  index: number;
  onIndexChange: (index: number) => void;
  primaryKey?: string | null;
  primaryLabel?: string;
  onPress?: (key: string) => void;
  loading?: boolean;
  loadingCount?: number;
  loadingLabel?: string;
  aspectRatio?: number;
  inset?: number;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((t) => ({
  frame: { position: 'relative' },
  card: { overflow: 'hidden', borderRadius: t.radius.xl },
  primary: { paddingBottom: t.space[2] },
  dots: { paddingTop: t.space[3] },
}));

export function ImagePager({
  items,
  index,
  onIndexChange,
  primaryKey,
  primaryLabel = '대표',
  onPress,
  loading = false,
  loadingCount = 2,
  loadingLabel = '만드는 중',
  aspectRatio = 4 / 3,
  inset,
  style,
}: ImagePagerProps) {
  const t = useTheme();
  const s = useStyles();
  const pad = inset ?? t.layout.screenX;
  const [width, setWidth] = useState(0);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const at = useRef<number | null>(null);
  const laid = useRef(0);
  const count = items.length;
  const current = Math.min(Math.max(index, 0), Math.max(count - 1, 0));
  const item = items[current];

  useEffect(() => {
    if (!width || loading) return;
    const resized = laid.current !== width;
    if (!resized && at.current === current) return;
    scroller.current?.scrollTo({
      x: current * width,
      y: 0,
      animated: at.current !== null && !resized,
    });
    at.current = current;
    laid.current = width;
  }, [current, width, loading]);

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
    if (name === 'activate' && item && onPress) onPress(item.key);
  };

  if (loading) {
    return (
      <View
        accessible
        accessibilityLabel={loadingLabel}
        accessibilityState={{ busy: true }}
        style={style}
      >
        <View style={{ paddingHorizontal: pad }}>
          <View style={{ aspectRatio }}>
            <Skeleton height="100%" radius={t.radius.xl} sheen />
          </View>
        </View>
        {loadingCount > 1 ? (
          <PageDots
            keys={Array.from({ length: loadingCount }, (_, i) => `${i}`)}
            index={-1}
            style={s.dots}
          />
        ) : null}
      </View>
    );
  }

  const label = item
    ? item.key === primaryKey
      ? `${item.label}, ${primaryLabel}`
      : item.label
    : '';

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={
        count ? { text: `${current + 1}/${count}` } : undefined
      }
      accessibilityActions={[
        { name: 'increment' },
        { name: 'decrement' },
        ...(onPress ? [{ name: 'activate' as const }] : []),
      ]}
      onAccessibilityAction={act}
      style={style}
    >
      {primaryKey ? (
        <Text
          variant="label"
          tone="muted"
          style={[s.primary, { paddingHorizontal: pad }]}
        >
          {item && item.key === primaryKey && !item.pending
            ? primaryLabel
            : ' '}
        </Text>
      ) : null}
      <View style={s.frame}>
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={(e: LayoutChangeEvent) =>
            setWidth(e.nativeEvent.layout.width)
          }
          onMomentumScrollEnd={settle}
        >
          {items.map((page) => {
            const face = page.pending ? (
              <View style={{ aspectRatio }}>
                <Skeleton height="100%" radius={t.radius.xl} sheen />
              </View>
            ) : (
              <Photo
                source={imageSource(page)}
                aspectRatio={aspectRatio}
                radius={t.radius.xl}
                seed={page.key}
              />
            );
            return (
              <View
                key={page.key}
                style={{ width: width || undefined, paddingHorizontal: pad }}
              >
                {onPress && !page.pending ? (
                  <PressableBase
                    feedback="none"
                    accessible={false}
                    onPress={() => onPress(page.key)}
                    style={s.card}
                  >
                    {face}
                  </PressableBase>
                ) : (
                  <View style={s.card}>{face}</View>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>
      {count > 1 ? (
        <PageDots
          keys={items.map((page) => page.key)}
          index={current}
          style={s.dots}
        />
      ) : null}
    </View>
  );
}
