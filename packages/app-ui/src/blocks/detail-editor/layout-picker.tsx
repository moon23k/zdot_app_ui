import { View } from 'react-native';
import { makeStyles } from '../../utils/styles';
import { type DetailLayout } from './detail-types';

export const LABELS: Record<DetailLayout, string> = {
  image_top: '사진 위 · 글 아래',
  text_top: '글 위 · 사진 아래',
  side: '나란히',
  image: '꽉 찬 사진',
  two_images: '사진 두 장',
  card: '카드',
  text: '글만',
  table: '표',
  steps: '순서',
};

const DIAGRAM_ROWS = [0, 1, 2];
const SOFT_TITLE = 6;
const SOFT_LINE = 4;

const useStyles = makeStyles((t) => ({
  cellShort: { width: '30%' },
  cellLong: { width: '55%' },
  steps: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
  },
  step: { flex: 1, alignItems: 'center', gap: t.space[1] },
  softTitle: {
    width: '56%',
    height: SOFT_TITLE,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.input,
  },
  softLine: {
    width: '70%',
    height: SOFT_LINE,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.border,
  },
  softPhoto: {
    alignSelf: 'stretch',
    flex: 1,
    borderRadius: t.radius.sm,
    backgroundColor: t.colors.border,
  },
  softFull: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: t.colors.border,
  },
  softSplit: {
    alignSelf: 'stretch',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[1],
  },
  softSide: { width: '44%', alignSelf: 'stretch' },
  softSideText: { flex: 1, gap: t.space[1] },
  softWide: { width: '100%' },
  softCard: {
    alignSelf: 'stretch',
    flex: 1,
    alignItems: 'center',
    gap: t.space[1],
    padding: t.space[1],
    borderRadius: t.radius.sm,
    backgroundColor: t.colors.surface,
  },
  softTableRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: t.space[1],
    paddingVertical: t.space[1],
    borderTopWidth: 1,
    borderColor: t.colors.border,
  },
  softDot: {
    width: t.space[2],
    height: t.space[2],
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.input,
  },
}));

export function SoftDiagram({ layout }: { layout: DetailLayout }) {
  const s = useStyles();
  const title = <View style={s.softTitle} />;
  const line = <View style={s.softLine} />;
  const photo = <View style={s.softPhoto} />;
  switch (layout) {
    case 'image_top':
      return (
        <>
          {photo}
          {title}
          {line}
        </>
      );
    case 'text_top':
      return (
        <>
          {title}
          {line}
          {photo}
        </>
      );
    case 'side':
      return (
        <View style={s.softSplit}>
          <View style={[s.softPhoto, s.softSide]} />
          <View style={s.softSideText}>
            <View style={[s.softTitle, s.softWide]} />
            <View style={[s.softLine, s.softWide]} />
            {line}
          </View>
        </View>
      );
    case 'image':
      return <View style={s.softFull} />;
    case 'two_images':
      return (
        <>
          {title}
          <View style={s.softSplit}>
            {photo}
            {photo}
          </View>
        </>
      );
    case 'card':
      return (
        <View style={s.softCard}>
          {photo}
          {title}
          {line}
        </View>
      );
    case 'text':
      return (
        <>
          {title}
          {line}
          {line}
          {line}
        </>
      );
    case 'table':
      return (
        <>
          {title}
          {DIAGRAM_ROWS.map((row) => (
            <View key={row} style={s.softTableRow}>
              <View style={[s.softLine, s.cellShort]} />
              <View style={[s.softLine, s.cellLong]} />
            </View>
          ))}
        </>
      );
    case 'steps':
      return (
        <>
          {title}
          <View style={s.steps}>
            {DIAGRAM_ROWS.map((row) => (
              <View key={row} style={s.step}>
                <View style={s.softDot} />
              </View>
            ))}
          </View>
        </>
      );
    default:
      return photo;
  }
}
