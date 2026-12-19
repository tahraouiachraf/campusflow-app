import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, Image, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { AppCard, AppSection, AppText } from '@/shared/components';
import { AppErrorState } from '@/components/FeedbackStates';
import { SkeletonRows } from '@/components/Shared';
import { t, useLanguage } from '@/i18n';
import { getThemeColors, spacing } from '@/theme/tokens';
import { fetchAnnouncement, fetchAnnouncements, type Announcement } from './announcementsApi';

type Context = { serverUrl: string; schoolId: string; yearId: string; token: string; darkMode: boolean; openList: () => void; openDetail: (id: string) => void };
const formatDate = (value: string | null, lang: 'fr' | 'en' | 'ar') => value ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-US' : 'fr-FR', { dateStyle: 'medium' }).format(new Date(value)) : '';
const cleanExcerpt = (value: string) => value.replace(/\s+/g, ' ').trim();
const imageUri = (serverUrl: string, value: string) => /^https?:\/\//i.test(value) ? value : `${serverUrl.replace(/\/$/, '')}${value}`;

export function NewsHomePreview({ serverUrl, schoolId, yearId, token, darkMode, openList, openDetail }: Context) {
  const language = useLanguage();
  const [items, setItems] = useState<Announcement[]>([]); const [loading, setLoading] = useState(false); const [error, setError] = useState(''); const [retry, setRetry] = useState(0);
  const load = useCallback(async (signal?: AbortSignal) => {
    if (!serverUrl || !schoolId || !yearId || !token) return;
    setLoading(true); setError('');
    try { const result = await fetchAnnouncements(serverUrl, schoolId, yearId, token, 1, signal); setItems(result.items.slice(0, 2)); }
    catch (cause) { if (!signal?.aborted) setError(cause instanceof Error ? cause.message : t(language, 'Actualités indisponibles.')); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [language, schoolId, serverUrl, token, yearId]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); const sub = AppState.addEventListener('change', state => { if (state === 'active') void load(); }); return () => { controller.abort(); sub.remove(); }; }, [load, retry]);
  if (!loading && !error && items.length === 0) return null;
  const palette = getThemeColors(darkMode);
  return <AppSection title={t(language, 'Actualités')} description={t(language, 'Les dernières informations de votre établissement')} icon="megaphone" actionLabel={t(language, 'Voir tout')} onAction={openList} darkMode={darkMode} style={{ marginTop: spacing.section }}>
    <AppCard darkMode={darkMode} padding="compact">
      {loading && !items.length ? <SkeletonRows count={2} variant="message" /> : null}
      {error ? <AppErrorState compact title={t(language, 'Actualités indisponibles.')} description={error} onRetry={() => setRetry(value => value + 1)} darkMode={darkMode} /> : null}
      {items.map((item, index) => <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`${item.title}. ${t(language, 'Lire la suite')}`} onPress={() => openDetail(item.id)} style={({ pressed }) => ({ paddingVertical: spacing.sm, opacity: pressed ? 0.8 : 1, borderTopWidth: index ? 1 : 0, borderTopColor: palette.border })}>
        {item.image_url ? <Image source={{ uri: imageUri(serverUrl, item.image_url), headers: { Authorization: `Bearer ${token}` } }} resizeMode="cover" style={{ height: 150, width: '100%', borderRadius: 12, backgroundColor: palette.surfaceMuted, marginBottom: spacing.sm }} /> : null}
        <AppText variant="caption" tone="secondary" darkMode={darkMode}>{item.author}{item.published_at ? ` · ${formatDate(item.published_at, language)}` : ''}</AppText>
        <AppText variant="cardTitle" darkMode={darkMode} numberOfLines={2} style={{ marginTop: spacing.xs }}>{item.title}</AppText>
        <AppText variant="body" tone="secondary" darkMode={darkMode} numberOfLines={3} style={{ marginTop: spacing.xs }}>{cleanExcerpt(item.excerpt)}</AppText>
        <AppText variant="link" darkMode={darkMode} style={{ marginTop: spacing.xs }}>{t(language, 'Lire la suite')}</AppText>
      </Pressable>)}
    </AppCard>
  </AppSection>;
}

export function AnnouncementScreen({ serverUrl, schoolId, yearId, token, darkMode, announcementId, openDetail, onBack }: Omit<Context, 'openList' | 'openDetail'> & { announcementId?: string | null; openDetail: (id: string) => void; onBack: () => void }) {
  return announcementId ? <AnnouncementDetail serverUrl={serverUrl} schoolId={schoolId} yearId={yearId} token={token} darkMode={darkMode} id={announcementId} onBack={onBack} /> : <AnnouncementList serverUrl={serverUrl} schoolId={schoolId} yearId={yearId} token={token} darkMode={darkMode} openDetail={openDetail} />;
}

function AnnouncementList({ serverUrl, schoolId, yearId, token, darkMode, openDetail }: Pick<Context, 'serverUrl' | 'schoolId' | 'yearId' | 'token' | 'darkMode' | 'openDetail'>) {
  const language = useLanguage(); const palette = getThemeColors(darkMode);
  const [items, setItems] = useState<Announcement[]>([]); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [moreLoading, setMoreLoading] = useState(false); const [error, setError] = useState(''); const [page, setPage] = useState(1); const [lastPage, setLastPage] = useState(1);
  const load = useCallback(async (target = 1, refresh = false) => {
    if (!serverUrl || !schoolId || !yearId || !token) return;
    if (refresh) setRefreshing(true); else if (target > 1) setMoreLoading(true); else setLoading(true); setError('');
    try { const result = await fetchAnnouncements(serverUrl, schoolId, yearId, token, target); setItems(current => target === 1 ? result.items : [...current, ...result.items.filter(item => !current.some(old => old.id === item.id))]); setPage(result.pagination.current_page); setLastPage(result.pagination.last_page); }
    catch (cause) { setError(cause instanceof Error ? cause.message : t(language, 'Actualités indisponibles.')); }
    finally { setLoading(false); setRefreshing(false); setMoreLoading(false); }
  }, [language, schoolId, serverUrl, token, yearId]);
  useEffect(() => { void load(1); const sub = AppState.addEventListener('change', state => { if (state === 'active') void load(1, true); }); return () => sub.remove(); }, [load]);
  return <FlatList data={items} keyExtractor={item => item.id} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: spacing.page, paddingBottom: spacing.section, flexGrow: 1 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(1, true)} tintColor={palette.primary} colors={[palette.primary]} />} onEndReachedThreshold={0.4} onEndReached={() => { if (!loading && !moreLoading && page < lastPage) void load(page + 1); }} ListHeaderComponent={error ? <AppErrorState compact title={t(language, 'Actualités indisponibles.')} description={error} onRetry={() => void load(1)} darkMode={darkMode} /> : null} ListEmptyComponent={loading ? <SkeletonRows count={4} variant="message" /> : !error ? <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}><AppText variant="cardTitle" darkMode={darkMode}>{t(language, 'Aucune actualité disponible')}</AppText><AppText variant="body" tone="secondary" darkMode={darkMode} style={{ marginTop: spacing.sm, textAlign: 'center' }}>{t(language, 'Les publications de votre établissement apparaîtront ici.')}</AppText></View> : null} renderItem={({ item }) => <Pressable accessibilityRole="button" onPress={() => openDetail(item.id)} style={({ pressed }) => ({ marginTop: spacing.md, opacity: pressed ? 0.85 : 1 })}>
    <AppCard darkMode={darkMode} padding="compact">{item.image_url ? <Image source={{ uri: imageUri(serverUrl, item.image_url), headers: { Authorization: `Bearer ${token}` } }} resizeMode="cover" style={{ height: 190, width: '100%', borderRadius: 12, backgroundColor: palette.surfaceMuted, marginBottom: spacing.sm }} /> : null}<AppText variant="caption" tone="secondary" darkMode={darkMode}>{item.author}{item.published_at ? ` · ${formatDate(item.published_at, language)}` : ''}</AppText><AppText variant="cardTitle" darkMode={darkMode} style={{ marginTop: spacing.xs }}>{item.title}</AppText><AppText variant="body" tone="secondary" darkMode={darkMode} numberOfLines={3} style={{ marginTop: spacing.xs }}>{cleanExcerpt(item.excerpt)}</AppText>{item.classrooms.length ? <AppText variant="caption" tone="secondary" darkMode={darkMode} style={{ marginTop: spacing.xs }}>{item.classrooms.map(row => row.name).join(', ')}</AppText> : null}<AppText variant="link" darkMode={darkMode} style={{ marginTop: spacing.sm }}>{t(language, 'Lire la suite')}</AppText></AppCard>
  </Pressable>} ListFooterComponent={moreLoading ? <ActivityIndicator color={palette.primary} style={{ padding: spacing.md }} /> : null} />;
}

function AnnouncementDetail({ serverUrl, schoolId, yearId, token, darkMode, id, onBack }: { serverUrl: string; schoolId: string; yearId: string; token: string; darkMode: boolean; id: string; onBack: () => void }) {
  const language = useLanguage(); const palette = getThemeColors(darkMode); const [item, setItem] = useState<Announcement | null>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [retry, setRetry] = useState(0);
  const load = useCallback(async (signal?: AbortSignal) => { setLoading(true); setError(''); try { setItem(await fetchAnnouncement(serverUrl, schoolId, yearId, id, token, signal)); } catch (cause) { if (!signal?.aborted) setError(cause instanceof Error ? cause.message : t(language, 'Cette actualité est devenue inaccessible.')); } finally { if (!signal?.aborted) setLoading(false); } }, [id, language, schoolId, serverUrl, token, yearId]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load, retry]);
  if (loading && !item) return <View style={{ flex: 1, padding: spacing.page }}><SkeletonRows count={4} variant="message" /></View>;
  if (error || !item) return <View style={{ flex: 1, padding: spacing.page, justifyContent: 'center' }}><AppErrorState title={t(language, 'Cette actualité est devenue inaccessible.')} description={error} onRetry={() => { setItem(null); setRetry(value => value + 1); }} darkMode={darkMode} /><Pressable accessibilityRole="button" onPress={onBack} style={{ alignSelf: 'center', padding: spacing.md }}><AppText variant="link" darkMode={darkMode}>{t(language, 'Retour aux actualités')}</AppText></Pressable></View>;
  return <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.page, paddingBottom: spacing.section }}><Pressable accessibilityRole="button" onPress={onBack} hitSlop={10} style={{ paddingVertical: spacing.sm, alignSelf: 'flex-start' }}><AppText variant="link" darkMode={darkMode}>‹  {t(language, 'Retour aux actualités')}</AppText></Pressable><AppCard darkMode={darkMode} padding="standard"><AppText variant="caption" tone="secondary" darkMode={darkMode}>{item.author}{item.published_at ? ` · ${formatDate(item.published_at, language)}` : ''}</AppText><AppText variant="pageTitle" darkMode={darkMode} style={{ marginTop: spacing.sm, marginBottom: spacing.md }}>{item.title}</AppText>{item.classrooms.length ? <AppText variant="caption" tone="secondary" darkMode={darkMode} style={{ marginBottom: spacing.md }}>{item.classrooms.map(row => row.name).join(', ')}</AppText> : null}{item.image_url ? <Image source={{ uri: imageUri(serverUrl, item.image_url), headers: { Authorization: `Bearer ${token}` } }} resizeMode="contain" style={{ width: '100%', height: 240, borderRadius: 12, backgroundColor: palette.surfaceMuted, marginBottom: spacing.md }} /> : null}<AppText variant="body" darkMode={darkMode} style={{ lineHeight: 25 }}>{item.body}</AppText></AppCard></ScrollView>;
}
