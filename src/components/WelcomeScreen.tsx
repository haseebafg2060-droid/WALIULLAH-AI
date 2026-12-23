import {
  BookOpen,
  Code2,
  Feather,
  FileText,
  Image as ImageIcon,
  Languages,
  MessageSquare,
  PenLine,
  Sigma,
} from 'lucide-react';
import {ASSISTANT_MODES} from '../lib/constants';
import type {TranslationDict} from '../lib/i18n';
import type {AssistantMode} from '../types';
import {WaliullahLogo} from './WaliullahLogo';

const MODE_ICONS: Record<AssistantMode, typeof MessageSquare> = {
  general: MessageSquare,
  writing: PenLine,
  coding: Code2,
  translation: Languages,
  math: Sigma,
  education: BookOpen,
  creative: Feather,
  document: FileText,
  vision: ImageIcon,
};

interface WelcomeScreenProps {
  mode: AssistantMode;
  onSelectMode: (mode: AssistantMode) => void;
  onPickPrompt: (prompt: string, mode: AssistantMode) => void;
  t: TranslationDict;
}

export function WelcomeScreen({mode, onSelectMode, onPickPrompt, t}: WelcomeScreenProps) {
  const starters = t.starters[mode] ?? t.starters.general;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12 animate-fade-slide-up">
      <div className="mb-5 rounded-2xl shadow-md shadow-emerald-950/10 dark:shadow-emerald-950/35">
        <WaliullahLogo size={54} />
      </div>

      <h2 className="text-balance text-center text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-[2rem] leading-tight">
        {t.welcomeHeadline}
      </h2>

      <p className="mt-3 max-w-xl text-balance text-center text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-[15px]">
        {t.welcomeSubtext}
      </p>

      {/* Interactive capability mode selector */}
      <div className="mt-8 w-full">
        <div
          role="tablist"
          aria-label={t.chooseCapability}
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {ASSISTANT_MODES.map((m) => {
            const Icon = MODE_ICONS[m];
            const active = m === mode;
            return (
              <button
                key={m}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectMode(m)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#111722] dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{t.modes[m].label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompt starters for active mode */}
      <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {starters.map((starter) => (
          <button
            key={starter.title}
            type="button"
            onClick={() => onPickPrompt(starter.prompt, mode)}
            className="group flex flex-col items-start rounded-2xl border border-slate-200/90 bg-white p-4 text-start transition-colors hover:border-emerald-500/45 hover:bg-slate-50 dark:border-white/[0.08] dark:bg-[#111722] dark:hover:border-emerald-400/35 dark:hover:bg-[#151D2B] cursor-pointer"
          >
            <span className="text-sm font-medium text-slate-900 group-hover:text-emerald-700 dark:text-slate-100 dark:group-hover:text-emerald-300 transition-colors">
              {starter.title}
            </span>
            <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {starter.prompt}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
