import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import { Text, t, useLanguage } from '@/i18n';
import type { MessageItem } from '@/types';
import type { MessagesStyles } from './messages.styles';
import { formatMessageTimestamp } from './messages.utils';

export function MessageListItem({ message, schoolName, styles, accent, isLast = false }: { message: MessageItem; schoolName: string; styles: MessagesStyles; accent: string; isLast?: boolean }) {
  const language = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const unread = !message.read_at;
  const formattedDate = formatMessageTimestamp(message.sent_at, language) ?? t(language, 'Date indisponible');
  return <Pressable accessibilityRole="button" accessibilityLabel={`${t(language, expanded ? 'Fermer le message' : 'Ouvrir le message')}: ${message.subject || t(language, 'Message sans objet')}. ${schoolName}. ${t(language, unread ? 'Non lu' : 'Lu')}`} accessibilityHint={t(language, unread ? 'Nouveau message' : 'Message lu')} onPress={() => setExpanded(value => !value)} style={[styles.row, unread && styles.rowUnread, isLast && styles.rowLast]}>
    <View style={styles.senderIcon}><CampusIcon name="school" size={20} color={accent} /></View>
    <View style={styles.rowCopy}>
      <View style={styles.rowTop}><Text numberOfLines={1} style={styles.sender}>{schoolName}</Text>{unread ? <View style={styles.unreadDot} /> : null}</View>
      <Text numberOfLines={2} style={[styles.subject, unread && styles.subjectUnread]}>{message.subject?.trim() || t(language, 'Message sans objet')}</Text>
      {message.body?.trim() ? <Text numberOfLines={2} style={styles.preview}>{message.body.trim()}</Text> : null}
      <Text style={styles.meta}>{formattedDate} · {t(language, unread ? 'Non lu' : 'Lu')}</Text>
      {expanded ? <Text style={styles.expanded}>{message.body}</Text> : null}
    </View>
    <View style={[styles.chevron, expanded && { transform: [{ rotate: '90deg' }] }]}><CampusIcon name="chevron" size={17} color={accent} /></View>
  </Pressable>;
}
