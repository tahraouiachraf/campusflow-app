import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppButton, AppCard, AppInput, AppSection, AppText, AppBadge } from '@/shared/components';
import { AppErrorState } from '@/components/FeedbackStates';
import { CampusIcon } from '@/components/CampusIcon';
import { getThemeColors, spacing } from '@/theme';
import { t, useLanguage } from '@/i18n';
import { ApiError } from '@/api';
import { errorMessage } from '@/shared/utils/errors';
import { fetchHomeworkDetail, updateHomeworkProgress } from './homeworkApi';
import { formatHomeworkDueDate, homeworkStatusLabel, homeworkStatusTone } from './homework.utils';
import type { HomeworkDetail as HomeworkDetailData } from './homework.types';
import { HomeworkDetailSkeleton } from './HomeworkSkeleton';

type Props = {
  serverUrl: string; schoolId: string; enrollmentId: string; yearId: string; token: string; homeworkId: string;
  scopeKey: string; darkMode: boolean; canWriteProgress: boolean; onUnauthorized: () => void; onSaved: () => void;
};

export function HomeworkDetailScreen({ serverUrl, schoolId, enrollmentId, yearId, token, homeworkId, scopeKey, darkMode, canWriteProgress, onUnauthorized, onSaved }: Props) {
  const language = useLanguage();
  const theme = getThemeColors(darkMode);
  const [detail, setDetail] = useState<HomeworkDetailData | null>(null);
  const [loadedKey, setLoadedKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const currentKey = `${scopeKey}:${homeworkId}`;
  const activeKey = useRef(currentKey);
  activeKey.current = currentKey;
  const saveController = useRef<AbortController | null>(null);
  const saveInFlight = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    activeKey.current = currentKey;
    setDetail(null); setLoadedKey(''); setError(''); setSaveError(''); setSaved(false); setLoading(true);
    void fetchHomeworkDetail(serverUrl, schoolId, enrollmentId, yearId, homeworkId, token, controller.signal)
      .then(result => {
        if (controller.signal.aborted || activeKey.current !== currentKey) return;
        setDetail(result); setLoadedKey(currentKey); setCompleted(result.completed); setComment(result.comment ?? '');
      })
      .catch(reason => {
        if (controller.signal.aborted || activeKey.current !== currentKey) return;
        if (reason instanceof ApiError && reason.status === 401) onUnauthorized();
        else setError(errorMessage(reason, language));
      })
      .finally(() => { if (!controller.signal.aborted && activeKey.current === currentKey) setLoading(false); });
    return () => { controller.abort(); saveController.current?.abort(); };
  }, [currentKey, enrollmentId, homeworkId, language, onUnauthorized, schoolId, serverUrl, token, yearId, retryCount]);

  const save = async () => {
    if (!detail || !canWriteProgress || !detail.can_update_progress || saving || saveInFlight.current) return;
    const keyAtStart = currentKey;
    const controller = new AbortController();
    saveController.current = controller;
    saveInFlight.current = true;
    setSaving(true); setSaveError(''); setSaved(false);
    try {
      const result = await updateHomeworkProgress(serverUrl, schoolId, enrollmentId, yearId, homeworkId, token, {
        completed,
        // The backend clears omitted, empty and null comments. Always send the visible value to preserve it.
        comment: comment.trim().length ? comment : null,
      }, controller.signal);
      if (controller.signal.aborted || activeKey.current !== keyAtStart) return;
      setDetail(result); setCompleted(result.completed); setComment(result.comment ?? ''); setSaved(true);
      onSaved();
    } catch (reason) {
      if (controller.signal.aborted || activeKey.current !== keyAtStart) return;
      if (reason instanceof ApiError && reason.status === 401) onUnauthorized();
      else setSaveError(errorMessage(reason, language));
    } finally {
      if (saveController.current === controller) saveInFlight.current = false;
      if (!controller.signal.aborted && activeKey.current === keyAtStart) setSaving(false);
    }
  };

  if (loading || loadedKey !== currentKey) return <HomeworkDetailSkeleton />;
  if (error || !detail) return <AppErrorState title="Impossible de charger le devoir." description={error || t(language, 'La ressource demandée est indisponible.')} onRetry={() => { setError(''); setLoading(true); setRetryCount(value => value + 1); }} darkMode={darkMode} />;

  const editable = canWriteProgress && detail.can_update_progress;
  const tone = homeworkStatusTone(detail.status);
  return <View style={{ gap: spacing.sectionCompact }}>
    <AppCard darkMode={darkMode} variant="outlined" padding="comfortable">
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primarySoft }}>
          <CampusIcon name="grades" size={22} color={theme.primary} />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
          <AppText variant="caption" tone="secondary" darkMode={darkMode}>{detail.subject ?? t(language, 'Matière non précisée')}</AppText>
          <AppText variant="cardTitle" darkMode={darkMode}>{detail.title}</AppText>
          <AppText variant="caption" tone="secondary" darkMode={darkMode}>
            {[detail.classroom, detail.due_on ? `${t(language, 'Date limite')} · ${formatHomeworkDueDate(detail.due_on, language)}` : t(language, 'Aucune date limite')].filter(Boolean).join(' · ')}
          </AppText>
        </View>
        <AppBadge tone={tone} darkMode={darkMode}>{t(language, homeworkStatusLabel[detail.status])}</AppBadge>
      </View>
    </AppCard>

    <AppSection title={t(language, 'Consignes')} icon="school" darkMode={darkMode}>
      <AppCard darkMode={darkMode} variant="outlined" padding="comfortable">
        <AppText variant="body" darkMode={darkMode} style={{ lineHeight: 22 }}>{detail.instructions || t(language, 'Aucune consigne détaillée.')}</AppText>
      </AppCard>
    </AppSection>

    <AppSection title={t(language, 'Suivi de réalisation')} icon="check" darkMode={darkMode}>
      <AppCard darkMode={darkMode} variant="outlined" padding="comfortable">
        {editable ? <>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: completed, disabled: saving }} accessibilityLabel={t(language, 'Marquer comme terminé')} disabled={saving} onPress={() => { setCompleted(value => !value); setSaved(false); }} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: completed ? theme.success : theme.borderStrong, backgroundColor: completed ? theme.success : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {completed ? <CampusIcon name="check" size={16} color={theme.onPrimary} /> : null}
            </View>
            <AppText variant="bodyMedium" darkMode={darkMode}>{t(language, 'Marquer comme terminé')}</AppText>
          </Pressable>
          <AppInput label={t(language, 'Commentaire')} value={comment} onChangeText={value => { setComment(value); setSaved(false); }} placeholder={t(language, 'Ajouter un commentaire (facultatif)')} multiline maxLength={500} numberOfLines={4} textAlignVertical="top" darkMode={darkMode} inputStyle={{ minHeight: 96, textAlignVertical: 'top' }} accessibilityLabel={t(language, 'Commentaire')} />
          <AppText variant="caption" tone="secondary" darkMode={darkMode} style={{ textAlign: 'right', marginTop: 4 }}>{comment.length}/500</AppText>
          {saveError ? <AppErrorState compact title="Enregistrement impossible." description={saveError} darkMode={darkMode} /> : null}
          {saved ? <AppBadge tone="success" darkMode={darkMode} style={{ alignSelf: 'flex-start', marginTop: 8 }}>{t(language, 'Enregistré')}</AppBadge> : null}
          <AppButton label={t(language, 'Enregistrer')} onPress={() => { void save(); }} loading={saving} disabled={saving} darkMode={darkMode} style={{ marginTop: 14, minHeight: 48 }} />
        </> : <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <CampusIcon name={detail.completed ? 'check' : 'calendar'} size={20} color={detail.completed ? theme.success : theme.textSecondary} />
            <AppText variant="bodyMedium" darkMode={darkMode}>{t(language, detail.completed ? 'Terminé' : 'À faire')}</AppText>
          </View>
          <AppText variant="body" tone="secondary" darkMode={darkMode}>{detail.comment || t(language, 'Aucun commentaire.')}</AppText>
          <AppText variant="caption" tone="secondary" darkMode={darkMode} style={{ marginTop: 12 }}>
            {detail.can_update_progress
              ? t(language, 'La modification du suivi n’est pas activée dans cet environnement.')
              : t(language, 'Le suivi est en lecture seule pour ce devoir.')}
          </AppText>
        </>}
      </AppCard>
    </AppSection>
  </View>;
}
