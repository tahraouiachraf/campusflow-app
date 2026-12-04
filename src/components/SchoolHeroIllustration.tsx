import React from 'react';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

/** Local, responsive school illustration for the home welcome banner. */
export function SchoolHeroIllustration({ compact = false }: { compact?: boolean }) {
  return <Svg width={compact ? 96 : 136} height={compact ? 92 : 128} viewBox="0 0 180 160" fill="none" accessibilityLabel="Livres et chapeau de diplômé">
    <Defs>
      <LinearGradient id="heroBookBlue" x1="34" y1="109" x2="143" y2="142" gradientUnits="userSpaceOnUse"><Stop stopColor="#52A9F5"/><Stop offset="1" stopColor="#0753C8"/></LinearGradient>
      <LinearGradient id="heroBookGold" x1="44" y1="88" x2="148" y2="119" gradientUnits="userSpaceOnUse"><Stop stopColor="#FFD77C"/><Stop offset="1" stopColor="#F2A83B"/></LinearGradient>
      <LinearGradient id="heroBookLight" x1="50" y1="69" x2="145" y2="97" gradientUnits="userSpaceOnUse"><Stop stopColor="#FFFFFF"/><Stop offset="1" stopColor="#D9E9FF"/></LinearGradient>
      <LinearGradient id="heroCap" x1="58" y1="26" x2="128" y2="71" gradientUnits="userSpaceOnUse"><Stop stopColor="#2789EA"/><Stop offset="1" stopColor="#0643AD"/></LinearGradient>
    </Defs>
    <Circle cx="112" cy="82" r="60" fill="#FFFFFF" fillOpacity=".5"/>
    <Ellipse cx="98" cy="145" rx="67" ry="7" fill="#0B4FAE" fillOpacity=".12"/>
    <Path d="m31 119 80-22 47 14-81 24-46-16Z" fill="url(#heroBookBlue)"/>
    <Path d="m31 119 46 16v8l-46-16v-8Z" fill="#0647B0"/>
    <Path d="m77 135 81-24v8l-81 24v-8Z" fill="#0B5CCB"/>
    <Path d="m39 99 76-20 39 13-77 22-38-15Z" fill="url(#heroBookGold)"/>
    <Path d="m39 99 38 15v8L39 107v-8Z" fill="#E3942D"/>
    <Path d="m77 114 77-22v8l-77 22v-8Z" fill="#F0AD49"/>
    <Path d="m46 81 69-18 36 12-70 20-35-14Z" fill="url(#heroBookLight)"/>
    <Path d="m46 81 35 14v7L46 88v-7Z" fill="#AFCDF2"/>
    <Path d="m81 95 70-20v7L81 102v-7Z" fill="#C7DCF8"/>
    <Path d="m50 47 42-21 48 23-45 22-45-24Z" fill="url(#heroCap)"/>
    <Path d="m50 47 45 24v7L50 54v-7Z" fill="#0753C8"/>
    <Path d="m95 71 45-22v7L95 78v-7Z" fill="#063A91"/>
    <Path d="M138 49v28" stroke="#FFC64D" strokeWidth="3" strokeLinecap="round"/>
    <Circle cx="138" cy="80" r="4" fill="#FFC64D"/>
    <Circle cx="55" cy="39" r="3" fill="#FFFFFF" fillOpacity=".85"/>
    <Circle cx="150" cy="64" r="2.5" fill="#FFFFFF" fillOpacity=".75"/>
  </Svg>;
}
