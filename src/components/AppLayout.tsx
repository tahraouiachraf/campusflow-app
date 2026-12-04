import React from 'react';
import { StyleSheet, View } from 'react-native';

/** Shared vertical shell for authenticated screens; SafeAreaProvider remains at the app root. */
export function AppLayout({ header, children, navigation }: {
  header?: React.ReactNode;
  children: React.ReactNode;
  navigation?: React.ReactNode;
}) {
  return <View style={styles.root}>
    {header}
    <View style={styles.content}>{children}</View>
    {navigation}
  </View>;
}

const styles = StyleSheet.create({ root: { flex: 1, minHeight: 0 }, content: { flex: 1, minHeight: 0 } });
