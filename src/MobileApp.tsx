import React, { useEffect } from 'react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import MobileAppContent from './app/MobileApp';
void SplashScreen.preventAutoHideAsync().catch(() => undefined);
export default function MobileApp() {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular: require('../assets/fonts/Inter-Regular.ttf'), Inter_500Medium: require('../assets/fonts/Inter-Medium.ttf'), Inter_600SemiBold: require('../assets/fonts/Inter-SemiBold.ttf'), Inter_700Bold: require('../assets/fonts/Inter-Bold.ttf'), NotoSansArabic_400Regular: require('@expo-google-fonts/noto-sans-arabic/400Regular/NotoSansArabic_400Regular.ttf'), NotoSansArabic_500Medium: require('@expo-google-fonts/noto-sans-arabic/500Medium/NotoSansArabic_500Medium.ttf'), NotoSansArabic_600SemiBold: require('@expo-google-fonts/noto-sans-arabic/600SemiBold/NotoSansArabic_600SemiBold.ttf'), NotoSansArabic_700Bold: require('@expo-google-fonts/noto-sans-arabic/700Bold/NotoSansArabic_700Bold.ttf') });
  useEffect(() => { if (fontsLoaded || fontError) void SplashScreen.hideAsync().catch(() => undefined); }, [fontsLoaded, fontError]);
  if (!fontsLoaded && !fontError) return null;
  return <MobileAppContent />;
}
