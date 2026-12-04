import React, { useState } from 'react';
import { Image, ScrollView, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { CampusIcon } from '../components/CampusIcon';
import { Text, t, useLanguage } from '../i18n';
import { C, resolveIconBackground, typography } from '../theme';

const slides = [
    { icon: 'school' as const, title: 'Bienvenue sur CampusFlow', description: 'Retrouvez les informations de votre école et de votre famille dans une seule application.', label: 'Votre espace scolaire' },
    { icon: 'calendar' as const, title: 'Suivez la vie scolaire', description: 'Consultez les emplois du temps, les résultats, les présences et les informations de vos enfants.', label: 'Un suivi clair au quotidien' },
    { icon: 'message' as const, title: 'Restez en lien avec l’école', description: 'Retrouvez les messages de l’établissement et consultez les informations de paiement disponibles.', label: 'Tout reste à portée de main' },
];

export function OnboardingScreen({ onDone }: { onDone: () => void }) {
    const language = useLanguage();
    const { width, height } = useWindowDimensions();
    const compact = width < 365;
    const shortScreen = height < 720;
    const responsive = {
        horizontalPadding: compact ? 16 : Math.min(24, width * 0.06),
        heroHeight: shortScreen ? 235 : compact ? 255 : 285,
    };
    const [active, setActive] = useState(0);
    const slide = slides[active];
    const finish = () => onDone();

    return <View style={[styles.root, { paddingHorizontal: responsive.horizontalPadding }]}>
      <View style={styles.contentFrame}>
        <View style={styles.header}>
            <View style={styles.brand}>
                <Image source={require('../../assets/campusflow-icon.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="CampusFlow" />
                <View><Text style={styles.brandName}>CampusFlow</Text><Text style={styles.brandCaption}>{t(language, 'ESPACE FAMILLE')}</Text></View>
            </View>
            <TouchableOpacity accessibilityRole="button" onPress={finish} hitSlop={10} style={styles.skipButton}>
                <Text style={styles.skipText}>{t(language, 'Ignorer')}</Text>
            </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={[styles.scroll, { minHeight: Math.max(350, height - 185) }]} showsVerticalScrollIndicator={false}>
            <View style={[styles.hero, { height: responsive.heroHeight }]}>
                <View style={styles.heroOrbOne} /><View style={styles.heroOrbTwo} />
                <View style={styles.heroTop}><Text style={styles.heroKicker}>{t(language, 'CAMPUSFLOW · ESPACE FAMILLE')}</Text><Text style={styles.heroStep}>{String(active + 1).padStart(2, '0')} / 03</Text></View>
                <View style={styles.illustration}>
                    <View style={styles.bookCard}><CampusIcon name={slide.icon} size={54} color={C.blue} /></View>
                    <View style={[styles.floatingBadge, { backgroundColor: resolveIconBackground('#E7F1FD') }]}><CampusIcon name={active === 0 ? 'children' : active === 1 ? 'grades' : 'message'} size={20} color={C.blue} /></View>
                    <View style={styles.floatingDot} />
                </View>
                <View style={styles.heroPill}><View style={styles.pillDot} /><Text style={styles.pillText}>{t(language, slide.label)}</Text></View>
            </View>

            <View style={styles.copyBlock}>
                <Text style={styles.eyebrow}>{t(language, 'BIENVENUE')}</Text>
                <Text style={styles.title}>{t(language, slide.title)}</Text>
                <Text style={styles.description}>{t(language, slide.description)}</Text>
            </View>

            <View style={styles.pager} accessibilityRole="tablist" accessibilityLabel={t(language, 'Présentation de l’application')}>
                {slides.map((item, index) => <TouchableOpacity key={item.title} accessibilityRole="tab" accessibilityLabel={`${t(language, 'Écran')} ${index + 1}`} accessibilityState={{ selected: active === index }} onPress={() => setActive(index)} style={[styles.pageTab, active === index && styles.pageTabActive]} />)}
            </View>
        </ScrollView>

        <View style={styles.footer}>
            {active > 0 && <TouchableOpacity accessibilityRole="button" onPress={() => setActive(index => index - 1)} style={styles.backButton}><CampusIcon name="back" size={20} color={C.dark} /></TouchableOpacity>}
            <TouchableOpacity accessibilityRole="button" onPress={() => active < slides.length - 1 ? setActive(index => index + 1) : finish()} style={styles.nextButton}>
                <Text style={styles.nextText}>{t(language, active < slides.length - 1 ? 'Suivant' : 'Commencer')}</Text>
                {active < slides.length - 1 ? <CampusIcon name="next" size={19} color={C.white} /> : <CampusIcon name="next" size={19} color={C.white} />}
            </TouchableOpacity>
        </View>
      </View>
    </View>;
}

const styles = {
    root: { flex: 1, width: '100%' as const, backgroundColor: '#FFFFFF', paddingTop: 12 },
    contentFrame: { flex: 1, width: '100%' as const, maxWidth: 560, alignSelf: 'center' as const },
    header: { minHeight: 54, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
    brand: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 9 },
    logo: { width: 39, height: 39, borderRadius: 12 },
    brandName: { color: '#172B45', fontSize: 16, fontWeight: '900' as const, letterSpacing: -0.3 },
    brandCaption: { marginTop: 2, color: '#8491A4', fontSize: 8, fontWeight: '800' as const, letterSpacing: 1.1 },
    skipButton: { minHeight: 42, minWidth: 58, alignItems: 'center' as const, justifyContent: 'center' as const, paddingHorizontal: 9 },
    skipText: { color: '#687A93', fontSize: 13, fontWeight: '700' as const },
    scroll: { flexGrow: 1, justifyContent: 'center' as const, paddingBottom: 16 },
    hero: { height: 290, maxHeight: 350, minHeight: 250, marginTop: 10, borderRadius: 28, backgroundColor: C.blue, overflow: 'hidden' as const, padding: 20, justifyContent: 'space-between' as const },
    heroOrbOne: { position: 'absolute' as const, width: 270, height: 270, borderRadius: 140, backgroundColor: 'rgba(255,255,255,0.055)', top: 20, right: -100 },
    heroOrbTwo: { position: 'absolute' as const, width: 180, height: 180, borderRadius: 100, borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)', bottom: -90, left: -50 },
    heroTop: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
    heroKicker: { color: '#D8E9FF', fontSize: 9, fontWeight: '900' as const, letterSpacing: 1.25 },
    heroStep: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' as const },
    illustration: { alignItems: 'center' as const, justifyContent: 'center' as const, flex: 1 },
    bookCard: { width: 128, height: 128, borderRadius: 39, backgroundColor: '#FFFFFF', alignItems: 'center' as const, justifyContent: 'center' as const, transform: [{ rotate: '-4deg' }] },
    floatingBadge: { position: 'absolute' as const, right: '20%' as const, top: '28%' as const, width: 45, height: 45, borderRadius: 16, backgroundColor: '#E7F1FD', alignItems: 'center' as const, justifyContent: 'center' as const, borderWidth: 4, borderColor: C.blue },
    floatingDot: { position: 'absolute' as const, left: '22%' as const, top: '24%' as const, width: 13, height: 13, borderRadius: 7, backgroundColor: '#FFC85C' },
    heroPill: { alignSelf: 'center' as const, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.14)' },
    pillDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#66E0B3' },
    pillText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' as const },
    copyBlock: { paddingTop: 27, paddingHorizontal: 2 },
    eyebrow: { color: '#176BD3', fontSize: 10, fontWeight: '900' as const, letterSpacing: 1.6, marginBottom: 8 },
    title: { color: '#172B45', fontSize: typography.size.display, lineHeight: 34, fontWeight: '900' as const, letterSpacing: -0.65 },
    description: { color: '#687A93', fontSize: typography.size.bodyLarge, lineHeight: 23, marginTop: 9, maxWidth: 460 },
    pager: { flexDirection: 'row' as const, justifyContent: 'center' as const, alignItems: 'center' as const, gap: 7, paddingTop: 22 },
    pageTab: { height: 7, width: 7, borderRadius: 5, backgroundColor: '#D6E0EE' },
    pageTabActive: { width: 24, backgroundColor: C.blue },
    footer: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, paddingTop: 8, paddingBottom: 10 },
    backButton: { width: 52, height: 54, borderRadius: 16, borderWidth: 1, borderColor: '#DCE6F2', alignItems: 'center' as const, justifyContent: 'center' as const },
    nextButton: { flex: 1, height: 54, borderRadius: 16, backgroundColor: C.blue, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 9, shadowColor: C.blue, shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
    nextText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' as const },
};
