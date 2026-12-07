import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

/** Shared vertical shell for authenticated screens; SafeAreaProvider remains at the app root. */
export function AppLayout({ header, children, navigation }: {
  header?: React.ReactNode;
  children: React.ReactNode;
  navigation?: React.ReactNode;
}) {
  const responsive = useResponsive();
  return <View style={styles.root}>
    {header}
    <View style={[styles.content, responsive.tablet && { maxWidth: responsive.contentMaxWidth, alignSelf: 'center' }]}>{children}</View>
    {navigation}
  </View>;
}

const styles = StyleSheet.create({ root: { flex: 1, minHeight: 0, width: '100%' }, content: { flex: 1, minHeight: 0, width: '100%' } });
