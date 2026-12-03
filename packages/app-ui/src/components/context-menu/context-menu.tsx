import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { renderIcon, type IconSlot } from '../../internal/icon';
import { PressableBase } from '../../internal/pressable-base';
import { useTheme } from '../../theme/theme-provider';
import type { Theme } from '../../types';
import { makeStyles } from '../../utils/styles';
import { Text } from '../text/text';

export type ContextMenuAnchor = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ContextMenuItem = {
  key: string;
  icon: IconSlot;
  label: string;
  tone?: 'danger';
};

export type ContextMenuPlacement = 'above' | 'below';

export type ContextMenuProps = {
  anchor: ContextMenuAnchor;
  items: readonly ContextMenuItem[];
  onSelect: (key: string) => void;
  onDismiss: () => void;
  prefer?: ContextMenuPlacement;
  closeLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const CELL = 72;
const TAIL = 10;

const useStyles = makeStyles((t) => ({
  panel: {
    position: 'absolute',
    flexDirection: 'row',
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    boxShadow: t.shadow.lift,
  },
  cell: {
    width: CELL,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[2],
    paddingVertical: t.space[3],
  },
  split: {
    borderLeftWidth: t.lineWidth.hairline,
    borderLeftColor: t.colors.border,
  },
  tail: {
    position: 'absolute',
    width: TAIL,
    height: TAIL,
    backgroundColor: t.colors.surface,
    transform: [{ rotate: '45deg' }],
  },
}));

export function contextMenuHeight(t: Theme) {
  return (
    t.space[3] * 2 +
    t.iconSize.md +
    t.space[2] +
    t.typography.caption.lineHeight
  );
}

export function placeContextMenu({
  anchor,
  count,
  box,
  height,
  margin,
  gap,
  prefer = 'below',
}: {
  anchor: ContextMenuAnchor;
  count: number;
  box: { width: number; height: number };
  height: number;
  margin: number;
  gap: number;
  prefer?: ContextMenuPlacement;
}) {
  const width = count * CELL;
  const centre = anchor.x + anchor.width / 2;
  const left = Math.max(
    margin,
    Math.min(centre - width / 2, box.width - margin - width)
  );
  const belowTop = anchor.y + anchor.height + gap;
  const aboveTop = anchor.y - gap - height;
  const fitsBelow = belowTop + height <= box.height - margin;
  const fitsAbove = aboveTop >= margin;
  const side: ContextMenuPlacement =
    prefer === 'below'
      ? fitsBelow || !fitsAbove
        ? 'below'
        : 'above'
      : fitsAbove || !fitsBelow
        ? 'above'
        : 'below';
  const top = side === 'below' ? belowTop : aboveTop;
  const tail = Math.max(TAIL * 2, Math.min(centre - left, width - TAIL * 2));
  return { left, top, width, side, tail };
}

export function ContextMenu({
  anchor,
  items,
  onSelect,
  onDismiss,
  prefer = 'below',
  closeLabel = '닫기',
  style,
}: ContextMenuProps) {
  const t = useTheme();
  const s = useStyles();
  const [box, setBox] = useState<{ width: number; height: number } | null>(
    null
  );
  const height = contextMenuHeight(t);
  const place = box
    ? placeContextMenu({
        anchor,
        count: items.length,
        box,
        height,
        margin: t.space[2],
        gap: t.space[2] + TAIL / 2,
        prefer,
      })
    : null;
  return (
    <View
      pointerEvents="box-none"
      onLayout={(e: LayoutChangeEvent) => {
        const { width, height: h } = e.nativeEvent.layout;
        setBox({ width, height: h });
      }}
      style={[StyleSheet.absoluteFill, style]}
    >
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel={closeLabel}
      />
      {place ? (
        <View
          accessibilityRole="menu"
          style={[
            s.panel,
            { left: place.left, top: place.top, width: place.width, height },
          ]}
        >
          <View
            style={[
              s.tail,
              { left: place.tail - TAIL / 2 },
              place.side === 'below'
                ? { top: -TAIL / 2 }
                : { bottom: -TAIL / 2 },
            ]}
          />
          {items.map((item, i) => {
            const danger = item.tone === 'danger';
            return (
              <PressableBase
                key={item.key}
                accessibilityRole="menuitem"
                accessibilityLabel={item.label}
                feedback="small"
                onPress={() => onSelect(item.key)}
                style={[s.cell, i > 0 && s.split]}
              >
                {renderIcon(item.icon, {
                  color: danger ? t.icon.danger : t.icon.strong,
                  size: t.iconSize.md,
                })}
                <Text
                  variant="caption"
                  tone={danger ? 'danger' : 'secondary'}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </PressableBase>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
