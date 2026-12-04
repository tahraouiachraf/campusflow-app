import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text, t, useLanguage } from '../i18n';
import { CampusIcon } from './CampusIcon';
import { C, brandGradient } from '../theme';

type Props = {
  schoolName: string;
  yearName: string;
  unreadMessages: number;
  showActions: boolean;
  onMenu: () => void;
  onMessages: () => void;
};

export function AppHeader({ schoolName, yearName, unreadMessages, showActions, onMenu, onMessages }: Props) {
  const language = useLanguage();
  return <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.root}>
    <View pointerEvents="none" style={s.orb} />
    <View style={s.row}>
      <Image source={require('../../assets/campusflow-icon.png')} style={s.logo} resizeMode="contain" accessibilityLabel="CampusFlow" />
      <View style={s.brand}>
        <Text style={s.title}>CampusFlow</Text>
        <Text style={s.subtitle}>{t(language, 'ESPACE FAMILLE')}</Text>
      </View>
      {showActions ? <>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Messages')} onPress={onMessages} style={s.action}>
          <CampusIcon name="bell" size={22} color={C.white} />
          {unreadMessages > 0 ? <View style={s.badge}><Text style={s.badgeText}>{unreadMessages > 99 ? '99+' : unreadMessages}</Text></View> : null}
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Ouvrir le menu')} onPress={onMenu} style={s.action}>
          <CampusIcon name="menu" size={24} color={C.white} />
        </TouchableOpacity>
      </> : null}
    </View>
    {schoolName || yearName ? <View style={s.meta}>
      <CampusIcon name="school" size={16} color="#D8E8FF" />
      <Text numberOfLines={1} style={s.school}>{schoolName}</Text>
      {yearName ? <Text numberOfLines={1} style={s.year}>{yearName}</Text> : null}
    </View> : null}
  </LinearGradient>;
}

const s = StyleSheet.create({
  root: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 14, gap: 11, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 44, height: 44, borderRadius: 13, backgroundColor: '#FFFFFF' },
  brand: { flex: 1, minWidth: 0 },
  title: { color: C.white, fontSize: 20, fontWeight: '800', letterSpacing: 0.1 },
  subtitle: { color: '#D8E8FF', fontSize: 11, lineHeight: 16, letterSpacing: 1.2, fontWeight: '700' },
  action: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFFFFF20', borderWidth: 1, borderColor: '#FFFFFF35', alignItems: 'center', justifyContent: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: '#FFFFFF25', paddingTop: 9 },
  school: { flex: 1, color: '#D8E8FF', fontSize: 12, lineHeight: 17 },
  year: { color: '#FFFFFF', fontSize: 12, lineHeight: 17, fontWeight: '700' },
  orb: { position: 'absolute', right: -65, top: -100, width: 240, height: 240, borderRadius: 120, backgroundColor: '#FFFFFF0C' },
  badge: { position: 'absolute', right: -3, top: -3, minWidth: 19, paddingHorizontal: 3, height: 19, borderRadius: 10, backgroundColor: C.danger, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: C.white, fontSize: 9, fontWeight: '800' },
});
