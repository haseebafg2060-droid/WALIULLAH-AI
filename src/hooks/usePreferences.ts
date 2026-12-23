import {useCallback, useEffect, useState} from 'react';
import {computeInitials} from '../lib/constants';
import {loadPreferences, savePreferences} from '../lib/storage';
import type {
  AssistantMode,
  LanguagePreference,
  Theme,
  ThinkingLevel,
  UILanguage,
  UserPreferences,
} from '../types';
import {isRtlLanguage} from '../lib/i18n';

export function usePreferences(activeUiLanguage: UILanguage) {
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());

  // Persist changes
  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', preferences.theme === 'dark' ? '#080B10' : '#F8FAFC');
    }
  }, [preferences.theme]);

  // Sync lang and dir attributes for proper RTL/LTR rendering
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', activeUiLanguage);
    root.setAttribute('dir', isRtlLanguage(activeUiLanguage) ? 'rtl' : 'ltr');
  }, [activeUiLanguage]);

  const setTheme = useCallback((theme: Theme) => {
    setPreferences((prev) => ({...prev, theme}));
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => ({...prev, theme: prev.theme === 'dark' ? 'light' : 'dark'}));
  }, []);

  const setLanguage = useCallback((language: LanguagePreference) => {
    setPreferences((prev) => ({...prev, language}));
  }, []);

  const setDefaultMode = useCallback((defaultMode: AssistantMode) => {
    setPreferences((prev) => ({...prev, defaultMode}));
  }, []);

  const setThinkingLevel = useCallback((thinkingLevel: ThinkingLevel) => {
    setPreferences((prev) => ({...prev, thinkingLevel}));
  }, []);

  const updateDisplayName = useCallback((name: string) => {
    const cleaned = name.trim().slice(0, 60) || 'Guest';
    setPreferences((prev) => ({
      ...prev,
      profile: {
        displayName: cleaned,
        initials: computeInitials(cleaned),
      },
    }));
  }, []);

  return {
    preferences,
    setTheme,
    toggleTheme,
    setLanguage,
    setDefaultMode,
    setThinkingLevel,
    updateDisplayName,
  };
}
