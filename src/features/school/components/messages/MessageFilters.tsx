import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Pressable, View } from 'react-native';
import { Text, t, useLanguage } from '@/i18n';
import type { MessagesStyles } from './messages.styles';

export type MessageFilter = 'all' | 'unread';
export function MessageFilters({ value, onChange, styles, reduceMotion, disabled = false }: { value: MessageFilter; onChange: (value: MessageFilter) => void; styles: MessagesStyles; reduceMotion: boolean; disabled?: boolean }) {
  const language = useLanguage();
  const progress = useRef(new Animated.Value(value === 'all' ? 0 : 1)).current;
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (reduceMotion) { progress.setValue(value === 'all' ? 0 : 1); return; }
    Animated.timing(progress, { toValue: value === 'all' ? 0 : 1, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [progress, reduceMotion, value]);
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, (width - 6) / 2)] });
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);
  return <View onLayout={onLayout} style={styles.filterWrap}>
    <Animated.View style={[styles.filterIndicator, { width: Math.max(0, (width - 6) / 2), transform: [{ translateX }] }]} />
    {(['all', 'unread'] as const).map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: value === item, disabled }} disabled={disabled} onPress={() => onChange(item)} style={styles.filterButton}>
      <Text style={[styles.filterText, value === item && styles.filterTextActive]}>{t(language, item === 'all' ? 'Tous' : 'Non lus')}</Text>
    </Pressable>)}
  </View>;
}
