import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, View } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import { EmptyState } from '@/components/EmptyState';
import type { MessagesStyles } from './messages.styles';

export function MessageEmptyState({ unreadOnly, noResults = false, hasMore = false, styles, accent }: { unreadOnly: boolean; noResults?: boolean; hasMore?: boolean; styles: MessagesStyles; accent: string }) {
  const progress = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; sub.remove(); };
  }, []);
  useEffect(() => {
    if (reduceMotion) { progress.setValue(1); return; }
    Animated.spring(progress, { toValue: 1, damping: 18, stiffness: 150, mass: 0.8, useNativeDriver: true }).start();
  }, [progress, reduceMotion]);
  return <EmptyState icon="mail" compact title={noResults ? 'Aucun message ne correspond à la recherche' : unreadOnly ? 'Aucun message non lu' : 'Aucun message pour le moment'} description={noResults ? hasMore ? 'Aucun message chargé ne correspond. Modifiez la recherche ou chargez la suite.' : 'Aucun message chargé ne correspond. Essayez une autre recherche.' : unreadOnly ? 'Vous êtes à jour' : 'Les messages de votre établissement apparaîtront ici dès qu’ils seront disponibles.'} illustration={
    <Animated.View style={[styles.art, { opacity: progress, transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }) }, { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [7, 0] }) }] }]}>
      <View pointerEvents="none" style={[styles.artDot, { top: 7, left: 17 }]} />
      <View pointerEvents="none" style={[styles.artDot, { right: 12, top: 24, width: 8, height: 8 }]} />
      <View style={styles.artCircle}><CampusIcon name="mail" size={36} color={accent} /></View>
      <View style={styles.artCheck}><CampusIcon name="check" size={13} color="#FFFFFF" /></View>
    </Animated.View>
  } />;
}
