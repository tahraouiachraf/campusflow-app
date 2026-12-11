import React from 'react';
import { AppTabs } from '@/shared/components';
import { t, useLanguage } from '@/i18n';
import type { MessagesStyles } from './messages.styles';

export type MessageFilter = 'all' | 'unread';

export function MessageFilters({ value, onChange, styles, reduceMotion, disabled = false }: {
  value: MessageFilter; onChange: (value: MessageFilter) => void; styles: MessagesStyles; reduceMotion: boolean; disabled?: boolean;
}) {
  const language = useLanguage();
  const items = [
    { key: 'all', label: t(language, 'Tous') },
    { key: 'unread', label: t(language, 'Non lus') },
  ] as const;

  return <AppTabs
    items={items}
    value={value}
    onChange={onChange}
    reduceMotion={reduceMotion}
    disabled={disabled}
    style={styles.filterWrap}
    buttonStyle={styles.filterButton}
    labelStyle={styles.filterText}
    activeLabelStyle={styles.filterTextActive}
    indicatorInset={3}
    indicatorStyle={styles.filterIndicator}
  />;
}
