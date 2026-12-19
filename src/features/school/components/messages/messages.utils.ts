import type { MessageItem } from '@/types';

function normalized(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
}

export function sortMessagesChronologically<T extends Pick<MessageItem, 'sent_at'>>(messages: readonly T[]) {
  return messages.map((message, index) => ({ message, index, timestamp: Date.parse(message.sent_at) }))
    .sort((a, b) => {
      const aValid = Number.isFinite(a.timestamp);
      const bValid = Number.isFinite(b.timestamp);
      if (aValid !== bValid) return aValid ? -1 : 1;
      if (aValid && bValid && a.timestamp !== b.timestamp) return b.timestamp - a.timestamp;
      return a.index - b.index;
    })
    .map(entry => entry.message);
}

/** Local search is deliberately limited to the messages already fetched by the paginated API. */
export function searchLoadedMessages(messages: readonly MessageItem[], query: string, schoolName: string) {
  const term = normalized(query.trim());
  const ordered = sortMessagesChronologically(messages);
  if (!term) return ordered;
  return ordered.filter(message => normalized([schoolName, message.subject, message.body].filter(Boolean).join(' ')).includes(term));
}

export function normalizeUnreadCount(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function formatMessageTimestamp(value: string, language: 'fr' | 'en' | 'ar') {
  const date = new Date(value);
  if (!value || !Number.isFinite(date.getTime())) return null;
  const hasTime = /(?:T|\s)\d{2}:\d{2}/.test(value);
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-MA' : language === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'medium', ...(hasTime ? { timeStyle: 'short' as const } : {}) }).format(date);
}

