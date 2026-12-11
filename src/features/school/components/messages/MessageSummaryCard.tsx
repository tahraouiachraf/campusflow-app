import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import { Text, t, useLanguage } from '@/i18n';
import type { MessagesStyles } from './messages.styles';

export function MessageSummaryCard({ unreadCount, styles, accent }: { unreadCount: number; styles: MessagesStyles; accent: string }) {
  const language = useLanguage();
  const opacity = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; sub.remove(); };
  }, []);
  useEffect(() => {
    if (reduceMotion) { opacity.setValue(1); return; }
    Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [opacity, reduceMotion]);
  return <Animated.View style={[styles.summary, { opacity, transform: [{ scale: opacity.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
    <Animated.View style={styles.summaryIcon}><CampusIcon name="mail" size={22} color={accent} /></Animated.View>
    <Animated.View style={styles.summaryCopy}>
      <Text style={styles.eyebrow}>{t(language, 'Boîte de réception')}</Text>
      <Text style={styles.summaryTitle}>{unreadCount ? t(language, 'Messages non lus') : t(language, 'Vous êtes à jour')}</Text>
      <Text style={styles.summaryMeta}>{unreadCount} {t(language, unreadCount === 1 ? 'message non lu' : 'messages non lus')}</Text>
    </Animated.View>
    <Text numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={`${unreadCount} ${t(language, unreadCount === 1 ? 'message non lu' : 'messages non lus')}`} style={styles.count}>{unreadCount}</Text>
  </Animated.View>;
}
