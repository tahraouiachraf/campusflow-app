import React, { useEffect, useRef, useState } from 'react';

import {
    AccessibilityInfo,
    Animated,
    Easing,
    Pressable,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import { Text, useLanguage, t } from '@/i18n';

import {
    brandGradient,
    C,
    getHomeWelcomePalette,
    resolveIconBackground,
    styles,
} from '@/theme';

import { CampusIcon } from '@/components/CampusIcon';
import { SchoolHeroIllustration } from '@/components/SchoolHeroIllustration';
import { SkeletonRows } from '@/components/Shared';

import type { TimetableItem, SchoolPage } from '@/types';
import type { ApiStudent } from '@/api';
import { MOBILE_FEATURES } from '@/config/app';

/* =========================================================
   TYPES
========================================================= */

type Shortcut = {
    label: string;
    icon:
        | 'calendar'
        | 'grades'
        | 'attendance'
        | 'children'
        | 'payments'
        | 'transport'
        | 'message'
        | 'school'
        | 'schoolLife'
        | 'profile';

    tint: string;
    background: string;
    action: () => void;
    badge?: number;
};

type Props = {
    timetable: TimetableItem[];
    loading: boolean;
    hasError?: boolean;
    unreadMessages: number;
    canViewTransport: boolean;
    selectedStudent: ApiStudent | null;

    openStudents: () => void;
    openProfile: () => void;
    openPayments: () => void;
    openMessages: () => void;
    openSchoolPage: (page: SchoolPage) => void;
};

/* =========================================================
   ACCESSIBILITY
========================================================= */

function useReduceMotion() {
    const [reduced, setReduced] = useState(true);

    useEffect(() => {
        let mounted = true;

        AccessibilityInfo.isReduceMotionEnabled()
            .then(value => {
                if (mounted) {
                    setReduced(value);
                }
            })
            .catch(() => {});

        const subscription = AccessibilityInfo.addEventListener(
            'reduceMotionChanged',
            setReduced,
        );

        return () => {
            mounted = false;
            subscription.remove();
        };
    }, []);

    return reduced;
}

/* =========================================================
   ANIMATED SHORTCUT
========================================================= */

function ShortcutCard({
    item,
    label,
    index,
    cardWidth,
    reducedMotion,
}: {
    item: Shortcut;
    label: string;
    index: number;
    cardWidth: number;
    reducedMotion: boolean;
}) {
    const scale = useRef(new Animated.Value(1)).current;
    const translateY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (reducedMotion) {
            translateY.setValue(0);
            scale.setValue(1);
            return;
        }

        translateY.setValue(7);

        const animation = Animated.timing(translateY, {
            toValue: 0,
            duration: 320,
            delay: index * 30,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        });

        animation.start();

        return () => animation.stop();
    }, [index, reducedMotion, scale, translateY]);

    const animateScale = (value: number) => {
        if (reducedMotion) return;

        Animated.spring(scale, {
            toValue: value,
            speed: 25,
            bounciness: 3,
            useNativeDriver: true,
        }).start();
    };

    return (
        <Animated.View
            style={[
                styles.homeQuickCardContainer,
                {
                    width: cardWidth,
                    flexGrow: 0,
                    flexShrink: 0,
                    transform: [
                        { translateY },
                        { scale },
                    ],
                },
            ]}
        >
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={label}
                onPress={item.action}
                onPressIn={() => animateScale(0.97)}
                onPressOut={() => animateScale(1)}
                style={[
                    styles.homeQuickCard,
                ]}
            >
                <View
                    style={[
                        styles.homeQuickIcon,
                        {
                            backgroundColor: resolveIconBackground(item.background),
                        },
                    ]}
                >
                    <CampusIcon
                        name={item.icon}
                        size={25}
                        color={item.tint}
                    />
                </View>

                <Text
                    numberOfLines={2}
                    style={styles.homeQuickLabel}
                >
                    {label}
                </Text>

                {!!item.badge && item.badge > 0 && (
                    <View style={styles.homeQuickBadge}>
                        <Text style={styles.homeQuickBadgeText}>
                            {item.badge > 99 ? '99+' : item.badge}
                        </Text>
                    </View>
                )}
            </Pressable>
        </Animated.View>
    );
}

/* =========================================================
   HOME SCREEN
========================================================= */

export function HomeScreen({
    timetable,
    loading,
    hasError = false,
    unreadMessages,
    canViewTransport,
    selectedStudent,
    openStudents,
    openProfile,
    openPayments,
    openMessages,
    openSchoolPage,
}: Props) {
    const language = useLanguage();
    const { width } = useWindowDimensions();

    const compactHero = width < 360;
    const welcomePalette = getHomeWelcomePalette();
    const reducedMotion = useReduceMotion();

    const heroTranslate = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (reducedMotion) {
            heroTranslate.setValue(0);
            return;
        }

        heroTranslate.setValue(8);

        const animation = Animated.timing(heroTranslate, {
            toValue: 0,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        });

        animation.start();

        return () => animation.stop();
    }, [heroTranslate, reducedMotion]);

    /* =====================================================
       QUICK ACCESS
    ===================================================== */

    const shortcuts: Shortcut[] = [
        {
            label: 'Emploi du temps',
            icon: 'calendar',
            tint: '#1264D8',
            background: '#EAF2FF',
            action: () => openSchoolPage('timetable'),
        },
        ...(MOBILE_FEATURES.grades ? [{
            label: 'Notes et résultats',
            icon: 'grades',
            tint: '#E23D52',
            background: '#FFF0F1',
            action: () => openSchoolPage('learning'),
        } as Shortcut] : []),
        {
            label: 'Présences et retards',
            icon: 'attendance',
            tint: '#18A66A',
            background: '#E8F8EF',
            action: () => openSchoolPage('attendance'),
        },
        {
            label: 'Mes enfants',
            icon: 'children',
            tint: '#536F99',
            background: '#EDF3FA',
            action: openStudents,
        },
        {
            label: 'Paiements',
            icon: 'payments',
            tint: '#EE851B',
            background: '#FFF4E8',
            action: openPayments,
        },

        ...(canViewTransport
            ? [
                  {
                      label: 'Transport scolaire',
                      icon: 'transport' as const,
                      tint: '#1479C9',
                      background: '#E9F6FF',
                      action: () => openSchoolPage('transport'),
                  },
              ]
            : []),

        {
            label: 'Messages',
            icon: 'message',
            tint: '#3C63D8',
            background: '#EDF2FF',
            action: openMessages,
            badge: unreadMessages,
        },
        {
            label: 'Vie scolaire',
            icon: 'schoolLife',
            tint: '#087EA4',
            background: '#E7F8FC',
            action: () => openSchoolPage('home'),
        },
        {
            label: 'Mon profil',
            icon: 'profile',
            tint: '#375889',
            background: '#EDF3FA',
            action: openProfile,
        },
    ];

    const upcoming = timetable.slice(0, 2);

    /* =====================================================
       RESPONSIVE GRID
       Standard screens use 3 fixed-width columns; compact screens use 2.
    ===================================================== */

    const columns = width <= 360 ? 2 : 3;
    const gap = 12;
    const [gridWidth, setGridWidth] = useState(() => Math.max(0, Math.min(width - 32, 1088)));
    const cardWidth = gridWidth > 0 ? (gridWidth - gap * (columns - 1)) / columns : 0;
    const shortcutRows: Shortcut[][] = [];

    for (let i = 0; i < shortcuts.length; i += columns) {
        shortcutRows.push(shortcuts.slice(i, i + columns));
    }

    return (
        <>
            {/* ============================================
                WELCOME CARD
            ============================================ */}

            <Animated.View
                style={{
                    marginTop: 16,
                    transform: [{ translateY: heroTranslate }],
                }}
            >
                <LinearGradient
                    colors={[...welcomePalette.gradient]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                        styles.homeWelcomeCard,
                        compactHero && styles.homeWelcomeCardCompact,
                        welcomePalette.darkMode && styles.homeWelcomeCardDark,
                        { backgroundColor: welcomePalette.gradient[0], borderColor: welcomePalette.border },
                    ]}
                >
                    <View
                        pointerEvents="none"
                        style={[styles.homeWelcomeCircle, { backgroundColor: welcomePalette.decoration }]}
                    />

                    <View
                        pointerEvents="none"
                        style={[styles.homeWelcomeCircleSecondary, { backgroundColor: welcomePalette.decorationSecondary }]}
                    />

                    <View style={styles.homeWelcomeCopy}>
                        <Text
                            style={[
                                styles.homeWelcomeTitle,
                                { color: welcomePalette.title },
                                compactHero &&
                                    styles.homeWelcomeTitleCompact,
                            ]}
                        >
                            {t(
                                language,
                                'Bienvenue sur votre espace scolaire',
                            )}
                        </Text>

                        <View style={[styles.homeWelcomeAccent, { backgroundColor: welcomePalette.accent }]} />

                        <Text
                            style={[
                                styles.homeWelcomeDescription,
                                { color: welcomePalette.description },
                                compactHero &&
                                    styles.homeWelcomeDescriptionCompact,
                            ]}
                        >
                            {t(
                                language,
                                'Suivez votre scolarité, consultez vos résultats et restez informé.',
                            )}
                        </Text>
                    </View>

                    <View
                        style={[
                            styles.homeWelcomeArt,
                            compactHero && styles.homeWelcomeArtCompact,
                        ]}
                    >
                        <SchoolHeroIllustration
                            compact={compactHero}
                        />
                    </View>
                </LinearGradient>
            </Animated.View>

            {/* ============================================
                QUICK ACCESS HEADER
            ============================================ */}

            <View style={styles.homeSectionHeader}>
                <View style={styles.homeSectionHeading}>
                    <LinearGradient
                        colors={brandGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.homeSectionIcon}
                    >
                        <CampusIcon
                            name="report"
                            size={19}
                            color={C.white}
                        />
                    </LinearGradient>

                    <View style={styles.homeSectionCopy}>
                        <Text style={styles.homeSectionTitle}>
                            {t(language, 'Accès rapides')}
                        </Text>

                        <Text style={styles.homeSectionSubtitle}>
                            {t(language, 'Tout votre espace')}
                        </Text>
                    </View>
                </View>
            </View>

            {/* ============================================
                QUICK ACCESS GRID
            ============================================ */}

            <View
                style={styles.homeQuickGrid}
                onLayout={event => setGridWidth(event.nativeEvent.layout.width)}
            >
                {shortcutRows.map((row, rowIndex) => (
                    <View
                        key={`row-${rowIndex}`}
                        style={[styles.homeQuickRow, { columnGap: gap }]}
                    >
                        {row.map((item, itemIndex) => (
                            <ShortcutCard
                                key={item.icon}
                                item={item}
                                label={t(language, item.label)}
                                index={rowIndex * columns + itemIndex}
                                cardWidth={cardWidth}
                                reducedMotion={reducedMotion}
                            />
                        ))}
                    </View>
                ))}
            </View>

            {/* ============================================
                UPCOMING CLASSES HEADER
            ============================================ */}

            <View style={styles.homeSectionHeader}>
                <View style={styles.homeSectionHeading}>
                    <LinearGradient
                        colors={brandGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.homeSectionIcon}
                    >
                        <CampusIcon
                            name="calendar"
                            size={19}
                            color={C.white}
                        />
                    </LinearGradient>

                    <View style={styles.homeSectionCopy}>
                        <Text style={styles.homeSectionTitle}>
                            {t(language, 'Prochains cours')}
                        </Text>

                        <Text
                            style={styles.homeSectionSubtitle}
                            numberOfLines={1}
                        >
                            {selectedStudent
                                ? `${selectedStudent.first_name} ${selectedStudent.last_name}`
                                : t(language, 'Emploi du temps')}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    accessibilityRole="button"
                    activeOpacity={0.75}
                    onPress={() => openSchoolPage('timetable')}
                    style={styles.homeSeeAll}
                >
                    <Text style={styles.homeSeeAllText}>
                        {t(language, 'Voir tout')}
                    </Text>

                    <CampusIcon
                        name="chevron"
                        size={15}
                        color={C.blue}
                    />
                </TouchableOpacity>
            </View>

            {/* ============================================
                UPCOMING CLASSES
            ============================================ */}

            {upcoming.length > 0 ? (
                <View style={styles.homeClassList}>
                    {upcoming.map(item => (
                        <TouchableOpacity
                            key={item.id}
                            accessibilityRole="button"
                            activeOpacity={0.85}
                            onPress={() => openSchoolPage('timetable')}
                            style={styles.homeClassRow}
                        >
                            <View style={styles.homeClassTime}>
                                <Text style={styles.homeClassStart}>
                                    {item.starts_at.slice(0, 5)}
                                </Text>

                                <Text style={styles.homeClassEnd}>
                                    {item.ends_at.slice(0, 5)}
                                </Text>
                            </View>

                            <View style={styles.homeClassDivider} />

                            <View style={styles.homeClassDetails}>
                                <Text
                                    style={styles.homeClassTitle}
                                    numberOfLines={1}
                                >
                                    {item.subject ||
                                        t(language, 'Cours')}
                                </Text>

                                <Text
                                    style={styles.homeClassMeta}
                                    numberOfLines={2}
                                >
                                    {[
                                        item.teacher ||
                                            item.classroom?.name,
                                        item.room,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </Text>
                            </View>

                            <View style={styles.homeClassIcon}>
                                <CampusIcon
                                    name="school"
                                    size={23}
                                    color={C.blue}
                                />
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            ) : loading ? (
                <View style={styles.homeClassList}>
                    <SkeletonRows count={2} variant="course" />
                </View>
            ) : hasError ? null : (
                <View style={styles.homeEmptyClasses}>
                    <View style={styles.homeEmptyIcon}>
                        <CampusIcon
                            name="calendar"
                            size={22}
                            color={C.blue}
                        />
                    </View>

                    <Text style={styles.homeEmptyText}>
                        {t(
                            language,
                            'Aucun cours communiqué pour le moment.',
                        )}
                    </Text>
                </View>
            )}
        </>
    );
}
