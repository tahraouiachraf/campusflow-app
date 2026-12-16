import React, { useEffect } from 'react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import MobileAppContent from './app/MobileApp';
void SplashScreen.preventAutoHideAsync().catch(() => undefined);
export default function MobileApp() {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular: require('../assets/fonts/Inter-Regular.ttf'), Inter_500Medium: require('../assets/fonts/Inter-Medium.ttf'), Inter_600SemiBold: require('../assets/fonts/Inter-SemiBold.ttf'), Inter_700Bold: require('../assets/fonts/Inter-Bold.ttf') });
  useEffect(() => { if (fontsLoaded || fontError) void SplashScreen.hideAsync().catch(() => undefined); }, [fontsLoaded, fontError]);
  if (!fontsLoaded && !fontError) return null;
  return <MobileAppContent />;
}