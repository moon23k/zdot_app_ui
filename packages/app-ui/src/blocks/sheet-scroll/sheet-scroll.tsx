import { ScrollView, type ScrollViewProps } from 'react-native';

export type SheetScrollProps = Pick<
  ScrollViewProps,
  'children' | 'onScroll' | 'scrollEventThrottle'
>;

export function SheetScroll({
  children,
  onScroll,
  scrollEventThrottle,
}: SheetScrollProps) {
  return (
    <ScrollView onScroll={onScroll} scrollEventThrottle={scrollEventThrottle}>
      {children}
    </ScrollView>
  );
}
