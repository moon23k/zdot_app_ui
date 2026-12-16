import { useMemo } from 'react';
import { View } from 'react-native';
import { makeStyles } from '../utils/styles';

const CELL = 12;

const useStyles = makeStyles((t) => ({
  root: { overflow: 'hidden' },
  cell: {
    position: 'absolute',
    width: CELL,
    height: CELL,
    backgroundColor: t.colors.muted,
  },
}));

export function Checker({ width, height }: { width: number; height: number }) {
  const s = useStyles();
  const cells = useMemo(() => {
    const out: { key: string; left: number; top: number }[] = [];
    const cols = Math.ceil(width / CELL);
    const rows = Math.ceil(height / CELL);
    for (let r = 0; r < rows; r += 1) {
      for (let c = r % 2; c < cols; c += 2) {
        out.push({ key: `${r}-${c}`, left: c * CELL, top: r * CELL });
      }
    }
    return out;
  }, [width, height]);
  return (
    <View pointerEvents="none" style={[s.root, { width, height }]}>
      {cells.map((cell) => (
        <View
          key={cell.key}
          style={[s.cell, { left: cell.left, top: cell.top }]}
        />
      ))}
    </View>
  );
}
