import { useEffect } from 'react';
import { useThemeStore } from '../stores/themeStore';
import { useTranslation } from 'react-i18next';

export const useTheme = () => {
  const { theme, setTheme } = useThemeStore();

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  return { theme, setTheme };
};

export const useLanguage = () => {
  const { language, setLanguage } = useThemeStore();
  const { i18n } = useTranslation();

  useEffect(() => {
    const root = window.document.documentElement;
    
    // Set direction
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    root.lang = language;
    
    // Update i18n
    i18n.changeLanguage(language);
    
    // Store in localStorage
    localStorage.setItem('language', language);
  }, [language, i18n]);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  return { language, setLanguage, toggleLanguage, isRTL: language === 'ar' };
};
