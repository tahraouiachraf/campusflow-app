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
    getFeatureColors,
    styles,
} from '@/theme';
import type { FeatureColorKey } from '@/theme';

import { CampusIcon } from '@/components/CampusIcon';
import { EmptyState } from '@/components/EmptyState';
import { SchoolProfileCard } from '@/components/SchoolProfileCard';
import { SchoolProfileState } from '@/components/SchoolProfileState';
import { SkeletonFadeIn, SkeletonRows } from '@/components/Shared';
import { HomeDashboardSections } from '@/features/home/components/HomeDashboardSections';
import { formatSchoolTime, getFirstName, getTimetablePreview } from '@/features/home/homeDashboard';
import { AppButton } from '@/shared/components';

import type { AttendanceItem, MessageItem, StudentFinance, TimetableItem, SchoolPage } from '@/types';
import type { ApiStudent } from '@/api';
import { MOBILE_FEATURES } from '@/config/app';
import type { MobileAccountProfile } from '@/shared/utils/accountRoles';
import { weekdayName } from '@/utils';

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

    colorKey: FeatureColorKey;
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
    students: ApiStudent[];
    studentTotal: number;
    studentsLoading: boolean;
    studentError: boolean;
    studentsResolved: boolean;
    studentErrorText?: string;
    retryStudents?: () => void;
    retryTimetable?: () => void;
    retryAttendance?: () => void;
    retryFinance?: () => void;
    retryMessages?: () => void;
    yearName: string;
    schoolYearAvailable?: boolean;
    schoolName?: string;
    avatarUrl?: string | null;
    darkMode: boolean;
    onStudentSelect: (student: ApiStudent) => void;

    openStudents: () => void;
    openProfile: () => void;
    openPayments: () => void;
    openMessages: () => void;
    openSchoolPage: (page: SchoolPage) => void;
    isStudentAccount?: boolean;
    profileType?: MobileAccountProfile;
    userName?: string;
    attendance: AttendanceItem[];
    attendanceLoading: boolean;
    attendanceError?: string;
    attendancePeriod: string;
    finance: StudentFinance | null;
    financeLoading: boolean;
    financeError?: string;
    messages: MessageItem[];
    messagesLoading: boolean;
    messagesError?: string;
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
    darkMode,
}: {
    item: Shortcut;
    label: string;
    index: number;
    cardWidth: number;
    reducedMotion: boolean;
    darkMode: boolean;
}) {
    const scale = useRef(new Animated.Value(1)).current;
    const translateY = useRef(new Animated.Value(0)).current;
    const featureColor = getFeatureColors(item.colorKey, darkMode);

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
                            backgroundColor: featureColor.background,
                        },
                    ]}
                >
                    <CampusIcon
                        name={item.icon}
                        size={25}
                        color={featureColor.foreground}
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
    students,
    studentTotal,
    studentsLoading,
    studentError,
    studentsResolved,
    studentErrorText,
    retryStudents,
    retryTimetable,
    retryAttendance,
    retryFinance,
    retryMessages,
    yearName,
    schoolYearAvailable = true,
    schoolName = '',
    avatarUrl,
    darkMode,
    onStudentSelect,
    openStudents,
    openProfile,
    openPayments,
    openMessages,
    openSchoolPage,
    isStudentAccount = false,
    profileType,
    userName,
    attendance,
    attendanceLoading,
    attendanceError,
    attendancePeriod,
    finance,
    financeLoading,
    financeError,
    messages,
    messagesLoading,
    messagesError,
}: Props) {
    const language = useLanguage();
    const { width } = useWindowDimensions();
    const accountProfile = profileType ?? (isStudentAccount ? 'student' : 'parent');

    const reducedMotion = useReduceMotion();

    /* =====================================================
       QUICK ACCESS
    ===================================================== */

    const shortcuts: Shortcut[] = [
        {
            label: 'Emploi du temps',
            icon: 'calendar',
            colorKey: 'timetable' as const,
            action: () => openSchoolPage('timetable'),
        },
        ...(MOBILE_FEATURES.grades ? [{
            label: 'Notes et résultats',
            icon: 'grades',
            colorKey: 'grades',
            action: () => openSchoolPage('learning'),
        } as Shortcut] : []),
        {
            label: 'Présences et retards',
            icon: 'attendance',
            colorKey: 'attendance' as const,
            action: () => openSchoolPage('attendance'),
        },
        ...(!isStudentAccount ? [{
            label: 'Mes enfants',
            icon: 'children' as const,
            colorKey: 'students',
            action: openStudents,
        } as Shortcut] : []),
        {
            label: 'Paiements',
            icon: 'payments',
            colorKey: 'finance' as const,
            action: openPayments,
        },

        ...(canViewTransport
            ? [
                  {
                      label: 'Transport scolaire',
                      icon: 'transport' as const,
                      colorKey: 'transport' as const,
                      action: () => openSchoolPage('transport'),
                  },
              ]
            : []),

        {
            label: 'Messages',
            icon: 'message',
            colorKey: 'messages' as const,
            action: openMessages,
            badge: unreadMessages,
        },
        {
            label: 'Vie scolaire',
            icon: 'schoolLife',
            colorKey: 'school' as const,
            action: () => openSchoolPage('home'),
        },
        {
            label: 'Mon profil',
            icon: 'profile',
            colorKey: 'profile' as const,
            action: openProfile,
        },
    ];

    const upcoming = getTimetablePreview(timetable, selectedStudent, 3);

    /* =====================================================
       RESPONSIVE GRID
       Standard screens use 3 fixed-width columns; compact screens use 2.
    ===================================================== */

    const columns = width < 340 ? 1 : width < 600 ? 2 : 3;
    const gap = 12;
    const [gridWidth, setGridWidth] = useState(() => Math.max(0, Math.min(width - 32, 1088)));
    const cardWidth = gridWidth > 0 ? (gridWidth - gap * (columns - 1)) / columns : 0;
    const shortcutRows: Shortcut[][] = [];

    for (let i = 0; i < shortcuts.length; i += columns) {
        shortcutRows.push(shortcuts.slice(i, i + columns));
    }

    if (accountProfile === 'unsupported') return <SchoolProfileState kind="unsupported" darkMode={darkMode} />;

    return (
        <>
            <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 2 }}>
                <Text style={styles.homeSectionTitle} accessibilityRole="header">
                    {userName ? `${t(language, 'Bonjour')}, ${getFirstName(userName)}` : t(language, 'Bienvenue')}
                </Text>
                <Text style={styles.homeSectionSubtitle}>{t(language, 'Bienvenue sur votre espace scolaire')}</Text>
            </View>
            <View style={{ marginTop: 16, marginBottom: 14 }}>
                {!schoolYearAvailable ? <SchoolProfileState kind="no-academic-year" darkMode={darkMode} />
                    : studentError ? <SchoolProfileState kind="error" darkMode={darkMode} errorMessage={studentErrorText} onRetry={retryStudents} />
                    : !studentsResolved ? <SchoolProfileCard student={null} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading} onSelect={onStudentSelect} onViewAll={openStudents} />
                    : accountProfile === 'student'
                        ? studentTotal === 1
                            ? <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} schoolName={schoolName} darkMode={darkMode} loading={!selectedStudent || studentsLoading} variant="student" avatarUrl={avatarUrl} onSelect={onStudentSelect} onViewAll={openStudents} />
                            : <SchoolProfileState kind={studentTotal === 0 ? 'student-empty' : 'student-ambiguous'} darkMode={darkMode} />
                        : studentTotal === 0
                            ? <SchoolProfileState kind="parent-empty" darkMode={darkMode} />
                            : <SchoolProfileCard student={selectedStudent} students={students} total={studentTotal} yearName={yearName} darkMode={darkMode} loading={studentsLoading || !studentsResolved} error={false} onSelect={onStudentSelect} onViewAll={openStudents} />}
            </View>

            {/* ============================================
                QUICK ACCESS HEADER
            ============================================ */}

            <View style={[styles.homeSectionHeader, { marginTop: 14 }]}> 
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
                                darkMode={darkMode}
                            />
                        ))}
                    </View>
                ))}
            </View>

            {selectedStudent ? <>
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
                            {t(language, 'Emploi du temps hebdomadaire')}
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
                <>
                    <SkeletonFadeIn style={styles.homeClassList}>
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
                                    {t(language, weekdayName(item.weekday))}
                                </Text>

                                <Text style={styles.homeClassEnd}>
                                    {`${formatSchoolTime(item.starts_at, language)} – ${formatSchoolTime(item.ends_at, language)}`}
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
                    </SkeletonFadeIn>
                    {hasError ? <View style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
                        <Text style={styles.homeEmptyText}>{t(language, 'Actualisation de l’emploi du temps impossible. Les données précédentes sont conservées.')}</Text>
                        {retryTimetable ? <AppButton label={t(language, 'Réessayer')} onPress={retryTimetable} variant="outline" size="small" darkMode={darkMode} /> : null}
                    </View> : null}
                </>
            ) : loading && !hasError ? (
                <View style={styles.homeClassList}>
                    <SkeletonRows count={2} variant="course" />
                </View>
            ) : hasError ? (
                <View style={[styles.homeEmptyClasses, { alignItems: 'center', gap: 8 }]}>
                    <Text style={styles.homeEmptyText}>{t(language, 'Emploi du temps indisponible.')}</Text>
                    {retryTimetable ? <AppButton label={t(language, 'Réessayer')} onPress={retryTimetable} variant="outline" size="small" darkMode={darkMode} /> : null}
                </View>
            ) : (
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
                            'Aucun créneau hebdomadaire communiqué pour le moment.',
                        )}
                    </Text>
                </View>
            )}
            </> : null}
            <HomeDashboardSections
                student={selectedStudent}
                attendance={attendance}
                attendanceLoading={attendanceLoading}
                attendanceError={attendanceError}
                attendancePeriod={attendancePeriod}
                finance={finance}
                financeLoading={financeLoading}
                financeError={financeError}
                messages={messages}
                messagesLoading={messagesLoading}
                messagesError={messagesError}
                unreadMessages={unreadMessages}
                darkMode={darkMode}
                retryAttendance={retryAttendance}
                retryFinance={retryFinance}
                retryMessages={retryMessages}
                openAttendance={() => openSchoolPage('attendance')}
                openPayments={openPayments}
                openMessages={openMessages}
            />
        </>
    );
}
