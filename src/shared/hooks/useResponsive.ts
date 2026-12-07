import { useWindowDimensions } from 'react-native';
import { responsiveMetrics } from '@/theme/tokens';

/** Shared layout metrics; React Native Text continues to apply system font scaling. */
export function useResponsive() {
  const { width, height, fontScale } = useWindowDimensions();
  return { width, height, fontScale, ...responsiveMetrics(width, height) };
}
