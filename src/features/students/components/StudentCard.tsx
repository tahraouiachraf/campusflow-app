import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, View } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import { Text, t, useLanguage } from '@/i18n';
import type { ApiStudent } from '@/api';
import type { StudentsStyles } from './students.styles';
import { getStudentsPalette } from '@/theme';
import { AppAvatar } from '@/shared/components';

export function StudentCard({ student, styles, darkMode, onPress }: { student: ApiStudent; styles: StudentsStyles; darkMode: boolean; onPress: () => void }) {
  const language = useLanguage();
  const scale = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; sub.remove(); };
  }, []);
  const animate = (value: number, duration: number) => Animated.timing(scale, { toValue: value, duration, useNativeDriver: true }).start();
  const className = student.classroom || t(language, 'Classe non définie');
  const palette = getStudentsPalette(darkMode);
  return <Animated.View style={{ transform: [{ scale }] }}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${student.first_name} ${student.last_name}, ${className}, ${t(language, 'Référence')} ${student.reference}`}
      accessibilityHint={t(language, 'Ouvre le dossier scolaire de cet élève.')}
      onPress={onPress}
      onPressIn={() => { if (!reduceMotion) animate(0.985, 100); }}
      onPressOut={() => { if (!reduceMotion) animate(1, 160); }}
      style={styles.studentCard}
    >
      <View style={styles.studentTop}>
        <View style={styles.avatarRing}><AppAvatar size={46} icon="profile" darkMode={darkMode} backgroundColor={palette.iconSurface} iconColor={palette.iconColor} accessibilityLabel={`${student.first_name} ${student.last_name}`} /></View>
        <View style={styles.studentInfo}>
          <Text style={styles.studentName} numberOfLines={2}>{student.first_name} {student.last_name}</Text>
          <View style={styles.classLine}><CampusIcon name="school" size={14} color={palette.schoolIcon} /><Text numberOfLines={1} style={styles.classText}>{className}</Text></View>
        </View>
        <View style={styles.chevronButton}><CampusIcon name="chevron" size={18} color={palette.referenceIcon} /></View>
      </View>
      <View style={styles.divider} />
      <View style={styles.studentFooter}>
        <View style={styles.referenceLine}><CampusIcon name="receipt" size={14} color={palette.referenceIcon} /><Text style={styles.referenceText} numberOfLines={1}>{t(language, 'Référence')} · {student.reference}</Text></View>
        <Text style={styles.actionText}>{t(language, 'Consulter le dossier')}</Text>
      </View>
    </Pressable>
  </Animated.View>;
}
