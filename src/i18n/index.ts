import { NativeModules, Platform } from 'react-native';
import { en } from '@/i18n/en';
import { pl } from '@/i18n/pl';
import type { AppLanguage, UiTexts } from '@/i18n/types';

function detectLanguage(): AppLanguage {
  try {
    const candidates: string[] = [];

    const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (intlLocale) candidates.push(intlLocale);

    if (Platform.OS === 'ios') {
      const settings = NativeModules.SettingsManager?.settings;
      const appleLocale =
        settings?.AppleLocale || settings?.AppleLanguages?.[0];
      if (typeof appleLocale === 'string') candidates.push(appleLocale);
    } else if (Platform.OS === 'android') {
      const locale = NativeModules.I18nManager?.localeIdentifier;
      if (typeof locale === 'string') candidates.push(locale);
    }

    if (typeof navigator !== 'undefined' && navigator.language) {
      candidates.push(navigator.language);
    }

    for (const raw of candidates) {
      if (raw.toLowerCase().replace('_', '-').startsWith('pl')) {
        return 'pl';
      }
    }
  } catch {
    /* fall through */
  }
  return 'en';
}

export const appLanguage: AppLanguage = detectLanguage();

export const localeTag = appLanguage === 'pl' ? 'pl-PL' : 'en-US';

/** Active UI dictionary (Polish device → PL, otherwise EN). */
export const uiTexts: UiTexts = appLanguage === 'pl' ? pl : en;

export type { AppLanguage, UiTexts };
