import {useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Moon,
  RefreshCw,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {SUPPORTED_LANGUAGES} from '../lib/i18n';
import type {TranslationDict} from '../lib/i18n';
import type {BackendHealth, LanguagePreference, Theme, UserPreferences} from '../types';

interface SettingsModalProps {
  open: boolean;
  preferences: UserPreferences;
  health: BackendHealth | null;
  checkingHealth: boolean;
  conversationCount: number;
  onClose: () => void;
  onThemeChange: (theme: Theme) => void;
  onLanguageChange: (language: LanguagePreference) => void;
  onDisplayNameChange: (name: string) => void;
  onRecheckHealth: () => void;
  onExportChats: () => void;
  onClearAllChats: () => void;
  t: TranslationDict;
}

export function SettingsModal({
  open,
  preferences,
  health,
  checkingHealth,
  conversationCount,
  onClose,
  onThemeChange,
  onLanguageChange,
  onDisplayNameChange,
  onRecheckHealth,
  onExportChats,
  onClearAllChats,
  t,
}: SettingsModalProps) {
  const [nameInput, setNameInput] = useState(preferences.profile.displayName);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  const handleSaveName = () => {
    onDisplayNameChange(nameInput);
  };

  const renderHealthStatus = () => {
    if (checkingHealth || !health) {
      return (
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          <span>{t.serviceChecking}</span>
        </div>
      );
    }
    if (health.reachable && health.aiConfigured) {
      return (
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            {t.serviceConnected}
            {health.model ? ` · ${health.model}` : ''}
          </span>
        </div>
      );
    }
    if (health.reachable && !health.aiConfigured) {
      return (
        <div className="flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{t.serviceKeyMissing}</span>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-2 text-xs font-medium text-red-700 dark:text-red-400">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>{t.serviceUnreachable}</span>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-gentle-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#111722]">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08]">
          <h2
            id="settings-modal-title"
            className="text-base font-semibold text-slate-900 dark:text-white"
          >
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto px-5 py-5">
          {/* Profile */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {t.profileSection}
            </h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName();
                }}
                placeholder={t.displayNamePlaceholder}
                aria-label={t.displayName}
                className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.1] dark:bg-[#0B0F17] dark:text-white"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="h-10 rounded-xl bg-emerald-600 px-4 text-xs font-medium text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-[#04110C] dark:hover:bg-emerald-400 transition-colors cursor-pointer shrink-0"
              >
                {t.save}
              </button>
            </div>
          </section>

          {/* Appearance */}
          <section className="space-y-2.5 border-t border-slate-200/70 pt-5 dark:border-white/[0.07]">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {t.appearanceSection}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onThemeChange('dark')}
                className={`flex h-10 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  preferences.theme === 'dark'
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#0B0F17] dark:text-slate-300'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>{t.darkMode}</span>
              </button>
              <button
                type="button"
                onClick={() => onThemeChange('light')}
                className={`flex h-10 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  preferences.theme === 'light'
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#0B0F17] dark:text-slate-300'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>{t.lightMode}</span>
              </button>
            </div>
          </section>

          {/* Language */}
          <section className="space-y-2.5 border-t border-slate-200/70 pt-5 dark:border-white/[0.07]">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {t.languageSection}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onLanguageChange('auto')}
                className={`h-9 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  preferences.language === 'auto'
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-[#0B0F17] dark:text-slate-300'
                }`}
              >
                {t.autoDetect}
              </button>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  className={`h-9 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                    preferences.language === lang.code
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-[#0B0F17] dark:text-slate-300'
                  }`}
                >
                  {lang.nativeName}
                </button>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t.languageAutoHint}
            </p>
          </section>

          {/* AI Backend Status */}
          <section className="space-y-2.5 border-t border-slate-200/70 pt-5 dark:border-white/[0.07]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                {t.serviceSection}
              </h3>
              <button
                type="button"
                onClick={onRecheckHealth}
                disabled={checkingHealth}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.07] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${checkingHealth ? 'animate-spin' : ''}`} />
                <span>{t.recheckStatus}</span>
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 space-y-1.5 dark:border-white/[0.08] dark:bg-[#0B0F17]">
              {renderHealthStatus()}
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {t.serviceKeyHint}
              </p>
            </div>
          </section>

          {/* Storage & History */}
          <section className="space-y-3 border-t border-slate-200/70 pt-5 dark:border-white/[0.07]">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {t.storageSection}
            </h3>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t.storageNote}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportChats}
                disabled={conversationCount === 0}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-45 dark:border-white/[0.1] dark:bg-[#0B0F17] dark:text-slate-200 dark:hover:bg-white/[0.07] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.exportChats}</span>
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  disabled={conversationCount === 0}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-45 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.clearAllChats}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-red-700 dark:text-red-300">
                    {t.confirmClearAll}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllChats();
                      setConfirmClear(false);
                    }}
                    className="h-8 rounded-lg bg-red-600 px-3 text-xs font-medium text-white hover:bg-red-500 cursor-pointer"
                  >
                    {t.delete}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="h-8 rounded-lg px-2.5 text-xs text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
