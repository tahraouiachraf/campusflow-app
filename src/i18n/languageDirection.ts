import type { Language } from './LanguageProvider';

export type NativeDirectionManager = {
  allowRTL: (enabled: boolean) => void;
  forceRTL: (enabled: boolean) => void;
};

export function languageUsesRTL(language: Language) {
  return language === 'ar';
}

/** Set the app's direction independently of the device locale. */
export function configureNativeDirection(language: Language, currentIsRTL: boolean, manager: NativeDirectionManager) {
  const targetIsRTL = languageUsesRTL(language);
  manager.allowRTL(targetIsRTL);
  manager.forceRTL(targetIsRTL);
  return currentIsRTL !== targetIsRTL;
}
