import type { ImageSourcePropType } from 'react-native';

export function imageSource(item: {
  uri?: string | null;
  source?: ImageSourcePropType;
}): ImageSourcePropType {
  return item.source ?? { uri: item.uri ?? '' };
}
