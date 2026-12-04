import React from 'react';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';
import { getHomeWelcomePalette } from '../theme';

/** Crisp, theme-aware vector artwork for the home welcome banner. */
export function SchoolHeroIllustration({ compact = false }: { compact?: boolean }) {
  const palette = getHomeWelcomePalette().illustration;

  return (
    <Svg
      width={compact ? 96 : 136}
      height={compact ? 92 : 128}
      viewBox="0 0 180 160"
      fill="none"
      accessibilityLabel="Chapeau de diplômé et livre ouvert"
    >
      <Defs>
        <LinearGradient id="welcomeBookPage" x1="30" y1="75" x2="151" y2="126" gradientUnits="userSpaceOnUse">
          <Stop stopColor={palette.page} />
          <Stop offset="1" stopColor={palette.pageShade} />
        </LinearGradient>
        <LinearGradient id="welcomeBookCover" x1="43" y1="115" x2="140" y2="145" gradientUnits="userSpaceOnUse">
          <Stop stopColor={palette.cover} />
          <Stop offset="1" stopColor={palette.coverDark} />
        </LinearGradient>
        <LinearGradient id="welcomeCap" x1="51" y1="25" x2="133" y2="73" gradientUnits="userSpaceOnUse">
          <Stop stopColor={palette.capLight} />
          <Stop offset="0.52" stopColor={palette.cap} />
          <Stop offset="1" stopColor={palette.capDark} />
        </LinearGradient>
        <LinearGradient id="welcomeGlow" x1="44" y1="51" x2="133" y2="124" gradientUnits="userSpaceOnUse">
          <Stop stopColor={palette.glow} stopOpacity="0.2" />
          <Stop offset="1" stopColor={palette.glow} stopOpacity="0" />
        </LinearGradient>
      </Defs>

      {/* restrained highlights, not a large backdrop */}
      <Circle cx="139" cy="38" r="3" fill={palette.detail} fillOpacity="0.8" />
      <Circle cx="151" cy="55" r="1.8" fill={palette.tassel} />
      <Path d="M23 63c5-5 11-5 16 0" stroke={palette.detail} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      <Ellipse cx="92" cy="143" rx="63" ry="6" fill={palette.coverDark} fillOpacity="0.16" />

      {/* open book with a soft center fold and fine page lines */}
      <Path d="M25 88c22-10 43-8 65 7v39c-21-14-43-17-65-7V88Z" fill="url(#welcomeBookPage)" stroke={palette.pageShade} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M90 95c21-15 43-17 65-7v39c-22-10-44-7-65 7V95Z" fill="url(#welcomeBookPage)" stroke={palette.pageShade} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M90 96v38" stroke={palette.pageLine} strokeOpacity="0.8" strokeWidth="2" strokeLinecap="round" />
      <Path d="M39 98c14-4 27-1 39 5M39 108c14-4 27 0 39 6M141 98c-14-4-27-1-39 5M141 108c-14-4-27 0-39 6" stroke={palette.pageLine} strokeOpacity="0.62" strokeWidth="1.7" strokeLinecap="round" />
      <Path d="M25 127c22-10 44-7 65 7 21-14 43-17 65-7v7c-23-9-45-6-65 8-20-14-42-17-65-8v-7Z" fill="url(#welcomeBookCover)" />
      <Path d="M90 134v8" stroke={palette.capLight} strokeOpacity="0.9" strokeWidth="2" />

      {/* graduation cap, balanced over the open pages */}
      <Path d="m39 57 51-27 52 27-52 27-51-27Z" fill="url(#welcomeCap)" />
      <Path d="m54 66 36 19 36-19v12c-21 15-51 15-72 0V66Z" fill={palette.capDark} />
      <Path d="m39 57 51 27 52-27" stroke={palette.detail} strokeOpacity="0.8" strokeWidth="1.5" strokeLinejoin="round" />
      <Circle cx="90" cy="57" r="3" fill={palette.tassel} />
      <Path d="M142 57v27c0 5-4 9-9 9" stroke={palette.tassel} strokeWidth="2.8" strokeLinecap="round" />
      <Path d="M133 90c-3 2-4 6-3 10l3 5 3-5c1-4 0-8-3-10Z" fill={palette.tassel} />
      <Path d="M63 47 90 34l27 13" stroke="url(#welcomeGlow)" strokeWidth="5" strokeLinecap="round" />
    </Svg>
  );
}
