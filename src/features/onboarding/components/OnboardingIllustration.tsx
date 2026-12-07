import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CampusIcon } from '@/components/CampusIcon';
import type { CampusIconName } from '@/components/CampusIcon';
import { Text, t, useLanguage } from '@/i18n';
import { resolveIconBackground, resolveIconColor, tones } from '@/theme';
import type { OnboardingPalette } from '@/theme';
import type { OnboardingStyles } from '../styles/onboarding.styles';
import type { OnboardingStep } from '../data/onboarding.data';

type Props = { step: OnboardingStep; height: number; compact: boolean; styles: OnboardingStyles; palette: OnboardingPalette; reduceMotion: boolean };
type FloatItem = { icon: CampusIconName; label: string; tone: keyof typeof tones; position: 'left' | 'top' | 'right' };

const illustrationContent: Record<OnboardingStep['illustration'], { phoneTitle: string; phoneMeta: string; icon: CampusIconName; cards: [FloatItem, FloatItem] }> = {
  family: {
    phoneTitle: 'Mes enfants', phoneMeta: '2 profils scolaires', icon: 'children',
    cards: [
      { icon: 'children', label: 'Mes enfants', tone: 'blue', position: 'left' },
      { icon: 'calendar', label: 'Vie scolaire', tone: 'green', position: 'right' },
    ],
  },
  school: {
    phoneTitle: 'Emploi du temps', phoneMeta: 'Prochain cours · 09:00', icon: 'calendar',
    cards: [
      { icon: 'attendance', label: 'Présences', tone: 'green', position: 'left' },
      { icon: 'grades', label: 'Résultats', tone: 'amber', position: 'right' },
    ],
  },
  messages: {
    phoneTitle: 'Messages', phoneMeta: 'Votre école vous informe', icon: 'message',
    cards: [
      { icon: 'message', label: 'Messages reçus', tone: 'blue', position: 'left' },
      { icon: 'payments', label: 'Paiements', tone: 'amber', position: 'right' },
    ],
  },
};

export function OnboardingIllustration({ step, height, compact, styles, palette, reduceMotion }: Props) {
  const language = useLanguage();
  const floatOne = useRef(new Animated.Value(0)).current;
  const floatTwo = useRef(new Animated.Value(0)).current;
  const content = illustrationContent[step.illustration];

  useEffect(() => {
    if (reduceMotion) {
      floatOne.setValue(0);
      floatTwo.setValue(0);
      return;
    }
    const createFloat = (value: Animated.Value, delay: number) => Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(value, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(value, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    const first = createFloat(floatOne, 80);
    const second = createFloat(floatTwo, 420);
    first.start();
    second.start();
    return () => { first.stop(); second.stop(); };
  }, [floatOne, floatTwo, reduceMotion]);

  const cardMotion = (value: Animated.Value) => ({ transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] });
  const renderFloatCard = (item: FloatItem, motion: Animated.Value) => {
    const tone = tones[item.tone];
    const positionStyle = item.position === 'left' ? styles.floatCardLeft : item.position === 'top' ? styles.floatCardTop : styles.floatCardRight;
    return <Animated.View key={item.label} style={[styles.floatCard, positionStyle, cardMotion(motion)]}>
      <View style={[styles.floatIcon, { backgroundColor: resolveIconBackground(tone.bg) }]}><CampusIcon name={item.icon} size={16} color={resolveIconColor(tone.fg)} /></View>
      <Text style={styles.floatText} numberOfLines={1}>{t(language, item.label)}</Text>
    </Animated.View>;
  };

  return <View style={[styles.hero, { height }]} accessibilityLabel={t(language, step.pill)}>
    <LinearGradient colors={palette.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFillObject} />
    <View pointerEvents="none" style={styles.heroOrb} />
    <View pointerEvents="none" style={styles.heroRing} />
    <View pointerEvents="none" style={styles.heroSparkle} />
    {renderFloatCard(content.cards[0], floatOne)}
    {renderFloatCard(content.cards[1], floatTwo)}
    <View style={[styles.phoneWrap, { transform: [{ scale: compact ? 0.86 : height < 230 ? 0.92 : 1 }] }]}>
      <View style={styles.phoneShadow} />
      <View style={styles.phone}>
        <View style={styles.phoneNotch} />
        <View style={styles.phoneBrandRow}>
          <View style={styles.phoneLogo}><CampusIcon name="school" size={13} color={palette.accent} /></View>
          <Text style={styles.phoneBrand}>CampusFlow</Text>
        </View>
        <Text style={styles.phoneGreeting}>{t(language, 'Bienvenue 👋')}</Text>
        <View style={styles.phoneFeatureCard}>
          <View style={styles.phoneFeatureIcon}><CampusIcon name={content.icon} size={16} color={palette.accent} /></View>
          <View style={styles.phoneFeatureText}>
            <Text style={styles.phoneFeatureTitle} numberOfLines={1}>{t(language, content.phoneTitle)}</Text>
            <Text style={styles.phoneFeatureMeta} numberOfLines={1}>{t(language, content.phoneMeta)}</Text>
          </View>
          <CampusIcon name="chevron" size={13} color={palette.muted} />
        </View>
        <Text style={styles.phoneSectionLabel}>{t(language, 'Vue d’ensemble')}</Text>
        <View style={styles.phoneRow}>
          {[['calendar', 'blue'], ['message', 'green'], ['payments', 'amber']].map(([icon, toneKey]) => {
            const tone = tones[toneKey];
            return <View key={icon} style={styles.phoneMiniCard}><CampusIcon name={icon as CampusIconName} size={15} color={resolveIconColor(tone.fg)} /></View>;
          })}
        </View>
      </View>
    </View>
    <View style={styles.heroPill}><View style={styles.pillDot} /><Text style={styles.pillText}>{t(language, step.pill)}</Text></View>
  </View>;
}
