import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { Text, t, useLanguage } from '@/i18n';
import { AppSearchInput } from '@/shared/components';
import { searchLoadedMessages } from '../components/messages/messages.utils';
import { SkeletonBlock, SkeletonFadeIn, SkeletonRows } from '@/components/Shared';
import { useReducedMotion } from '@/shared/hooks/useMotionPreferences';
import { AppErrorState } from '@/components/FeedbackStates';
import type { MessageItem } from '@/types';
import { getMessagesPalette } from '@/theme';
import { createMessagesStyles } from '../components/messages/messages.styles';
import { MessageEmptyState } from '../components/messages/MessageEmptyState';
import { MessageFilters, type MessageFilter } from '../components/messages/MessageFilters';
import { MessageListItem } from '../components/messages/MessageListItem';
import { MessageSummaryCard } from '../components/messages/MessageSummaryCard';

type Props = {
  messages: MessageItem[];
  unreadCount: number;
  schoolName: string;
  loading: boolean;
  error?: string;
  refreshing: boolean;
  canLoadMore: boolean;
  moreLoading: boolean;
  darkMode: boolean;
  onRefresh: () => void;
  onRetry: () => void;
  onLoadMore: () => void;
  filter: MessageFilter;
  filtering: boolean;
  onFilterChange: (filter: MessageFilter) => void;
};

export function MessagesScreen({ messages, unreadCount, schoolName, loading, error, refreshing, canLoadMore, moreLoading, darkMode, onRefresh, onRetry, onLoadMore, filter, filtering, onFilterChange }: Props) {
  const language = useLanguage();
  const reduceMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');
  const palette = useMemo(() => getMessagesPalette(darkMode), [darkMode]);
  const styles = useMemo(() => createMessagesStyles(palette), [palette]);
  const visibleMessages = useMemo(() => searchLoadedMessages(messages, searchQuery, schoolName), [messages, searchQuery, schoolName]);
  const searching = Boolean(searchQuery.trim());
  const initialLoading = (loading || filtering) && messages.length === 0 && !refreshing && !error;
  const showError = Boolean(error) && messages.length === 0 && !initialLoading;

  return <View style={styles.screen}>
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.accent} colors={[palette.accent]} progressBackgroundColor={palette.surface} />}
    >
      {!showError ? initialLoading ? <View accessible accessibilityLabel={t(language, 'Chargement…')} accessibilityState={{ busy: true }} style={[styles.summary, styles.skeletonCard]}><SkeletonBlock width={54} height={54} radius={18} /><View style={{ flex: 1, gap: 8 }}><SkeletonBlock width="55%" height={10} /><SkeletonBlock width="78%" height={16} /><SkeletonBlock width="42%" height={11} /></View><SkeletonBlock width={34} height={30} /></View> : <SkeletonFadeIn><MessageSummaryCard unreadCount={unreadCount} styles={styles} accent={palette.accent} reduceMotion={reduceMotion} /></SkeletonFadeIn> : null}
      <AppSearchInput value={searchQuery} onChangeText={setSearchQuery} placeholder={t(language, 'Rechercher un message')} accessibilityLabel={t(language, 'Rechercher un message')} clearLabel={t(language, 'Effacer la recherche')} darkMode={darkMode} returnKeyType="search" autoCorrect={false} style={styles.searchInput} />
      {searching ? <Text style={styles.searchScope}>{t(language, 'Recherche limitée aux messages déjà chargés')}</Text> : null}
      <MessageFilters value={filter} onChange={onFilterChange} styles={styles} reduceMotion={reduceMotion} disabled={filtering || refreshing || moreLoading} />

      {initialLoading ? <View style={styles.listCard}>
        <View style={[styles.skeletonCard, { borderWidth: 0 }]}><SkeletonBlock width="45%" height={14} /><SkeletonBlock width="70%" height={12} /></View>
        <SkeletonRows count={4} variant="message" />
      </View> : null}

      {showError ? <AppErrorState title="Impossible de charger les messages." description={error || 'Vérifiez votre connexion et réessayez.'} onRetry={onRetry} retrying={loading || refreshing} darkMode={darkMode} compact style={styles.error} /> : null}
      {!showError && error && messages.length > 0 ? <AppErrorState title="Actualisation des messages impossible. Les données précédentes sont conservées." description={error} onRetry={onRetry} retrying={loading || refreshing} darkMode={darkMode} compact style={styles.error} /> : null}

      {!initialLoading && !showError && visibleMessages.length === 0 ? <View style={styles.emptyWrap}>
        <MessageEmptyState unreadOnly={filter === 'unread'} noResults={searching} hasMore={canLoadMore} styles={styles} accent={palette.accent} onAccent={palette.onAccent} reduceMotion={reduceMotion} />
        {searching && canLoadMore ? <TouchableOpacity accessibilityRole="button" onPress={onLoadMore} style={styles.loadMore}><Text style={styles.loadMoreText}>{t(language, 'Charger la suite')}</Text></TouchableOpacity> : null}
      </View> : null}

      {!initialLoading && visibleMessages.length > 0 ? <SkeletonFadeIn style={styles.listCard}>
        {visibleMessages.map((message, index) => <MessageListItem key={message.id} message={message} schoolName={schoolName} styles={styles} accent={palette.accent} isLast={index === visibleMessages.length - 1} />)}
        {moreLoading ? <View style={styles.listFooter}><SkeletonRows count={2} variant="message" /></View> : null}
        {canLoadMore && !moreLoading ? <View style={styles.listFooter}><TouchableOpacity accessibilityRole="button" onPress={onLoadMore} style={styles.loadMore}><Text style={styles.loadMoreText}>{t(language, 'Charger la suite')}</Text></TouchableOpacity></View> : null}
      </SkeletonFadeIn> : null}

    </ScrollView>
  </View>;
}


