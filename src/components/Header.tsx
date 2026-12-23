import {Globe, Menu, Moon, PanelLeft, Plus, Sun} from 'lucide-react';
import {SUPPORTED_LANGUAGES} from '../lib/i18n';
import type {LanguagePreference, Theme} from '../types';
import type {TranslationDict} from '../lib/i18n';

interface HeaderProps {
  title: string;
  isSidebarCollapsed: boolean;
  onToggleDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
  onNewChat: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  language: LanguagePreference;
  onLanguageChange: (lang: LanguagePreference) => void;
  t: TranslationDict;
}

export function Header({
  title,
  isSidebarCollapsed,
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
  onNewChat,
  theme,
  onToggleTheme,
  language,
  onLanguageChange,
  t,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200/80 bg-[#F8FAFC]/90 px-3 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#080B10]/90 sm:px-5">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label={t.openMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white transition-colors lg:hidden cursor-pointer shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>

        {isSidebarCollapsed && (
          <button
            type="button"
            onClick={onToggleDesktopSidebar}
            aria-label={t.expandSidebar}
            title={t.expandSidebar}
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white transition-colors lg:inline-flex cursor-pointer shrink-0"
          >
            <PanelLeft className="h-4.5 w-4.5" />
          </button>
        )}

        <h1 className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white sm:text-[15px]">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <div className="relative flex items-center">
          <Globe className="pointer-events-none absolute start-2.5 h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
          <select
            aria-label={t.language}
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as LanguagePreference)}
            className="h-9 appearance-none rounded-lg border border-slate-200 bg-white ps-8 pe-6 text-xs font-medium text-slate-700 hover:border-slate-300 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/[0.1] dark:bg-[#111722] dark:text-slate-200 dark:hover:border-white/20 transition-colors cursor-pointer"
          >
            <option value="auto">{t.autoDetect}</option>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
          title={theme === 'dark' ? t.lightMode : t.darkMode}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white transition-colors cursor-pointer shrink-0"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onNewChat}
          className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#04110C] dark:hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.newChat}</span>
        </button>
      </div>
    </header>
  );
}
