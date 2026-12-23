import {useMemo, useState} from 'react';
import {
  Check,
  MessageSquare,
  PanelLeftClose,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import type {TranslationDict} from '../lib/i18n';
import type {Conversation, UserProfile} from '../types';
import {WaliullahLogo} from './WaliullahLogo';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  profile: UserProfile;
  isDesktopCollapsed: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onCollapseDesktop: () => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
  onOpenSettings: () => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  t: TranslationDict;
}

export function Sidebar({
  conversations,
  activeId,
  profile,
  isDesktopCollapsed,
  isMobileOpen,
  onCloseMobile,
  onCollapseDesktop,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  onOpenSettings,
  searchInputRef,
  t,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [conversations, query]);

  const grouped = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayTs = startOfToday.getTime();
    const yesterdayTs = todayTs - 86_400_000;

    const today: Conversation[] = [];
    const yesterday: Conversation[] = [];
    const earlier: Conversation[] = [];

    for (const conv of filtered) {
      if (conv.updatedAt >= todayTs) {
        today.push(conv);
      } else if (conv.updatedAt >= yesterdayTs) {
        yesterday.push(conv);
      } else {
        earlier.push(conv);
      }
    }

    return [
      {label: t.today, items: today},
      {label: t.yesterday, items: yesterday},
      {label: t.earlier, items: earlier},
    ].filter((g) => g.items.length > 0);
  }, [filtered, t.today, t.yesterday, t.earlier]);

  const commitRename = (id: string) => {
    if (draftTitle.trim()) {
      onRenameConversation(id, draftTitle.trim());
    }
    setEditingId(null);
    setDraftTitle('');
  };

  const renderContent = () => (
    <div className="flex h-full flex-col bg-slate-100/90 text-slate-900 dark:bg-[#0D121B] dark:text-slate-100">
      {/* Brand row */}
      <div className="flex h-14 items-center justify-between gap-2 px-3.5">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-start cursor-pointer min-w-0"
        >
          <WaliullahLogo size={28} className="shrink-0" />
          <span className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
            {t.brandName}
          </span>
        </button>

        <button
          type="button"
          onClick={onCollapseDesktop}
          aria-label={t.collapseSidebar}
          title={t.collapseSidebar}
          className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white transition-colors lg:inline-flex cursor-pointer shrink-0"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.close}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white transition-colors lg:hidden cursor-pointer shrink-0"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Primary new chat + search */}
      <div className="space-y-2.5 px-3 pb-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 hover:border-emerald-500/50 hover:text-emerald-700 dark:border-white/[0.09] dark:bg-[#111722] dark:text-slate-100 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{t.newChat}</span>
        </button>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-9 w-full rounded-xl border border-slate-200/80 bg-white/80 ps-8 pe-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-100 dark:placeholder:text-slate-500 transition-colors"
          />
        </div>
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {conversations.length === 0 ? (
          <p className="px-3 py-8 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-500">
            {t.noConversations}
          </p>
        ) : grouped.length === 0 ? (
          <p className="px-3 py-8 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-500">
            {t.noSearchResults}
          </p>
        ) : (
          <div className="space-y-4">
            {grouped.map((group) => (
              <div key={group.label}>
                <p className="mb-1.5 px-2.5 text-[11px] font-medium text-slate-500 dark:text-slate-500">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((conv) => {
                    const isActive = conv.id === activeId;
                    const isEditing = editingId === conv.id;
                    const isConfirming = confirmDeleteId === conv.id;

                    if (isEditing) {
                      return (
                        <div key={conv.id} className="flex items-center gap-1 px-1 py-1">
                          <input
                            autoFocus
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename(conv.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            onBlur={() => commitRename(conv.id)}
                            className="h-8 flex-1 min-w-0 rounded-lg border border-emerald-500 bg-white px-2 text-xs text-slate-900 focus:outline-none dark:bg-[#111722] dark:text-white"
                          />
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => commitRename(conv.id)}
                            aria-label={t.save}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400 cursor-pointer shrink-0"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    }

                    if (isConfirming) {
                      return (
                        <div
                          key={conv.id}
                          className="flex items-center justify-between gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-xs dark:border-red-500/25 dark:bg-red-500/10"
                        >
                          <span className="truncate font-medium text-red-800 dark:text-red-200">
                            {t.confirmDelete}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteConversation(conv.id);
                                setConfirmDeleteId(null);
                              }}
                              className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-red-500 cursor-pointer"
                            >
                              {t.delete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-md px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-white/10 cursor-pointer"
                            >
                              {t.cancel}
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={conv.id}
                        className={`group flex items-center gap-1 rounded-xl px-2.5 py-2 transition-colors ${
                          isActive
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-[#161F2E] dark:text-white'
                            : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectConversation(conv.id);
                            onCloseMobile();
                          }}
                          className="flex min-w-0 flex-1 items-center gap-2 text-start cursor-pointer"
                        >
                          <MessageSquare
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isActive
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          />
                          <span className="truncate text-[13px] font-medium">{conv.title}</span>
                        </button>

                        <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDraftTitle(conv.title);
                              setEditingId(conv.id);
                              setConfirmDeleteId(null);
                            }}
                            aria-label={t.rename}
                            title={t.rename}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/80 hover:text-slate-800 dark:hover:bg-white/[0.1] dark:hover:text-white cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteId(conv.id);
                              setEditingId(null);
                            }}
                            aria-label={t.delete}
                            title={t.delete}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-500/15 dark:hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer user profile & settings */}
      <div className="border-t border-slate-200/80 p-2.5 dark:border-white/[0.07]">
        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-start hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600/15 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              {profile.initials}
            </div>
            <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
              {profile.displayName}
            </span>
          </div>
          <Settings className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden h-screen shrink-0 border-e border-slate-200/80 dark:border-white/[0.08] lg:block transition-[width] duration-200 overflow-hidden ${
          isDesktopCollapsed ? 'w-0 border-e-0' : 'w-[272px]'
        }`}
      >
        <div className="h-full w-[272px]">{renderContent()}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label={t.close}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs cursor-pointer"
          />
          <aside className="relative z-10 h-full w-[288px] max-w-[85vw] border-e border-slate-200/80 dark:border-white/[0.08] shadow-2xl">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
}
