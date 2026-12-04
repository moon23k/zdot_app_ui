import { makeStyles } from '../utils/styles';

export const useSelectMarker = makeStyles((t) => ({
  idle: {
    borderWidth: t.lineWidth.hairline,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  on: {
    borderWidth: t.lineWidth.focus,
    borderColor: t.colors.primary,
    backgroundColor: t.colors.surface,
  },
}));
