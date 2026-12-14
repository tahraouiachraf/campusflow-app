import React from 'react';
import { View } from 'react-native';
import { SkeletonCard, SkeletonMetrics, SkeletonRows, SkeletonText } from '@/components/Shared';

export function HomeworkSummarySkeleton() {
  return <SkeletonCard><SkeletonText width="52%" height={13} /><View style={{ height: 12 }} /><SkeletonMetrics count={3} /></SkeletonCard>;
}

export function HomeworkListSkeleton() {
  return <SkeletonCard><SkeletonText width="44%" height={15} /><View style={{ height: 14 }} /><SkeletonRows count={3} variant="list" /></SkeletonCard>;
}

export function HomeworkDetailSkeleton() {
  return <View style={{ gap: 16 }}>
    <SkeletonCard><SkeletonText width="38%" height={12} /><View style={{ height: 14 }} /><SkeletonText width="78%" height={22} /><View style={{ height: 12 }} /><SkeletonText width="50%" height={12} lines={2} /></SkeletonCard>
    <SkeletonCard><SkeletonText width="32%" height={15} /><View style={{ height: 12 }} /><SkeletonText width="100%" height={13} lines={5} /></SkeletonCard>
    <SkeletonCard><SkeletonText width="56%" height={14} /><View style={{ height: 16 }} /><SkeletonText width="100%" height={52} /></SkeletonCard>
  </View>;
}
