import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

type MotionPreferenceValue = { reduceMotion: boolean; ready: boolean };
const MotionPreferenceContext = createContext<MotionPreferenceValue>({ reduceMotion: true, ready: true });

/** One system listener for Reduce Motion, shared by every animated component. */
export function MotionPreferenceProvider({ children }: { children: React.ReactNode }) {
  const [reduceMotion, setReduceMotion] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then(value => { if (mounted) { setReduceMotion(value); setReady(true); } })
      .catch(() => { if (mounted) setReady(true); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      setReduceMotion(value);
      setReady(true);
    });
    return () => { mounted = false; subscription.remove(); };
  }, []);
  const value = useMemo(() => ({ reduceMotion, ready }), [reduceMotion, ready]);
  return <MotionPreferenceContext.Provider value={value}>{children}</MotionPreferenceContext.Provider>;
}

export function useReducedMotion() { return useContext(MotionPreferenceContext).reduceMotion; }
export function useMotionPreferences() { return useContext(MotionPreferenceContext); }
