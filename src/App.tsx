import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ArrowDown} from 'lucide-react';
import {ChatComposer} from './components/ChatComposer';
import {ErrorBanner} from './components/ErrorBanner';
import {ErrorBoundary} from './components/ErrorBoundary';
import {Header} from './components/Header';
import {MessageItem} from './components/MessageItem';
import {SettingsModal} from './components/SettingsModal';
import {Sidebar} from './components/Sidebar';
import {SplashScreen} from './components/SplashScreen';
import {WelcomeScreen} from './components/WelcomeScreen';
import {useConversations, deriveConversationTitle} from './hooks/useConversations';
import {usePreferences} from './hooks/usePreferences';
import {detectLanguage, resolveUiLanguage, TRANSLATIONS} from './lib/i18n';
import {checkBackendHealth, streamChatCompletion} from './services/aiService';
import type {
  AssistantMode,
  Attachment,
  BackendHealth,
  ChatMessage,
} from './types';

function Workspace() {
  const {
    conversations,
    activeId,
    activeConversation,
    setActiveId,
    createConversation,
    renameConversation,
    deleteConversation,
    clearAllConversations,
    exportHistory,
    appendMessages,
    updateMessage,
    replaceMessagesFrom,
    setConversationMode,
    makeMessageId,
  } = useConversations();

  const [showSplash, setShowSplash] = useState(true);
  const [selectedMode, setSelectedMode] = useState<AssistantMode>('general');
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [streamingConvId, setStreamingConvId] = useState<string | null>(null);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isNearBottomRef = useRef(true);

  const lastUserText = useMemo(() => {
    const msgs = activeConversation?.messages ?? [];
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'user' && msgs[i].content.trim()) {
        return msgs[i].content;
      }
    }
    return undefined;
  }, [activeConversation]);

  const prefsHook = usePreferences('en');
  const {preferences} = prefsHook;

  const activeUiLanguage = useMemo(
    () => resolveUiLanguage(preferences.language, lastUserText),
    [preferences.language, lastUserText]
  );

  // Keep <html lang> and <html dir> synchronized with active UI language
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', activeUiLanguage);
    root.setAttribute(
      'dir',
      activeUiLanguage === 'ps' || activeUiLanguage === 'ur' || activeUiLanguage === 'fa'
        ? 'rtl'
        : 'ltr'
    );
  }, [activeUiLanguage]);

  const t = TRANSLATIONS[activeUiLanguage];
  const isStreaming = streamingConvId !== null;
  const currentMode = activeConversation?.mode ?? selectedMode;

  const refreshHealth = useCallback(async () => {
    setCheckingHealth(true);
    const result = await checkBackendHealth();
    setHealth(result);
    setCheckingHealth(false);
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({top: container.scrollHeight, behavior});
    isNearBottomRef.current = true;
    setShowScrollButton(false);
  }, []);

  // Auto-scroll during streaming when user hasn't scrolled up
  useEffect(() => {
    if (isNearBottomRef.current) {
      scrollToBottom(isStreaming ? 'auto' : 'smooth');
    }
  }, [activeConversation?.messages, isStreaming, scrollToBottom]);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const nearBottom = distanceFromBottom < 120;
    isNearBottomRef.current = nearBottom;
    setShowScrollButton(!nearBottom && container.scrollHeight > container.clientHeight + 200);
  }, []);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setStreamingConvId(null);
    setStreamingMsgId(null);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsDesktopCollapsed(false);
        setIsMobileOpen(true);
        window.setTimeout(() => searchInputRef.current?.focus(), 60);
      } else if (e.key === 'Escape') {
        if (settingsOpen) {
          setSettingsOpen(false);
        } else if (isMobileOpen) {
          setIsMobileOpen(false);
        } else if (isStreaming) {
          stopGeneration();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen, isMobileOpen, isStreaming, stopGeneration]);

  const mapErrorCode = useCallback(
    (code: string, fallback: string) => {
      switch (code) {
        case 'RATE_LIMITED':
          return t.errorRateLimited;
        case 'API_KEY_INVALID':
          return t.errorApiKeyInvalid;
        case 'API_NOT_CONFIGURED':
          return t.errorApiNotConfigured;
        case 'BACKEND_OFFLINE':
          return t.errorBackendOffline;
        default:
          return fallback || t.errorGeneric;
      }
    },
    [t]
  );

  const runStream = useCallback(
    async (
      convId: string,
      historyForApi: ChatMessage[],
      assistantMsgId: string,
      mode: AssistantMode
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setStreamingConvId(convId);
      setStreamingMsgId(assistantMsgId);
      setErrorMsg(null);
      isNearBottomRef.current = true;

      let accumulated = '';

      await streamChatCompletion({
        messages: historyForApi,
        mode,
        language: preferences.language,
        thinkingLevel: preferences.thinkingLevel,
        signal: controller.signal,
        callbacks: {
          onDelta: (chunk) => {
            accumulated += chunk;
            updateMessage(convId, assistantMsgId, (msg) => ({
              ...msg,
              content: accumulated,
              error: false,
            }));
          },
          onDone: () => {
            setStreamingConvId(null);
            setStreamingMsgId(null);
            abortControllerRef.current = null;
          },
          onError: (code, message) => {
            const localized = mapErrorCode(code, message);
            setStreamingConvId(null);
            setStreamingMsgId(null);
            abortControllerRef.current = null;
            setErrorMsg(localized);
            updateMessage(convId, assistantMsgId, (msg) => ({
              ...msg,
              content: localized,
              error: true,
              errorCode: code,
            }));
          },
        },
      });
    },
    [preferences.language, preferences.thinkingLevel, updateMessage, mapErrorCode]
  );

  const handleSend = useCallback(
    async (text: string, attachments: Attachment[], modeOverride?: AssistantMode) => {
      if (isStreaming) return;
      const trimmed = text.trim();
      if (!trimmed && attachments.length === 0) return;

      const useMode = modeOverride ?? currentMode;
      const detectedLang = trimmed ? detectLanguage(trimmed) : activeUiLanguage;

      let targetConvId = activeConversation?.id ?? null;
      let existingMessages = activeConversation?.messages ?? [];
      let updatedTitle: string | undefined;

      if (!targetConvId) {
        const title = deriveConversationTitle(
          trimmed || attachments[0]?.name || t.newConversationTitle,
          t.newConversationTitle
        );
        const created = createConversation(useMode, title);
        targetConvId = created.id;
        existingMessages = [];
      } else if (existingMessages.length === 0) {
        updatedTitle = deriveConversationTitle(
          trimmed || attachments[0]?.name || t.newConversationTitle,
          t.newConversationTitle
        );
      }

      const userMsg: ChatMessage = {
        id: makeMessageId(),
        role: 'user',
        content: trimmed,
        timestamp: Date.now(),
        attachments: attachments.length > 0 ? attachments : undefined,
        mode: useMode,
        language: detectedLang,
      };

      const assistantMsgId = makeMessageId();
      const assistantPlaceholder: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
        mode: useMode,
        language: detectedLang,
      };

      appendMessages(targetConvId, [userMsg, assistantPlaceholder], updatedTitle);
      const historyForApi = [...existingMessages, userMsg];

      await runStream(targetConvId, historyForApi, assistantMsgId, useMode);
    },
    [
      isStreaming,
      currentMode,
      activeUiLanguage,
      activeConversation,
      t.newConversationTitle,
      createConversation,
      makeMessageId,
      appendMessages,
      runStream,
    ]
  );

  const handleRegenerate = useCallback(async () => {
    if (!activeConversation || isStreaming) return;
    const msgs = activeConversation.messages;
    if (msgs.length < 2) return;

    const lastUserIdx = [...msgs].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;
    const actualUserIdx = msgs.length - 1 - lastUserIdx;
    const historyUpToUser = msgs.slice(0, actualUserIdx + 1);

    const assistantMsgId = makeMessageId();
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      mode: activeConversation.mode,
    };

    replaceMessagesFrom(activeConversation.id, [...historyUpToUser, assistantPlaceholder]);
    await runStream(
      activeConversation.id,
      historyUpToUser,
      assistantMsgId,
      activeConversation.mode
    );
  }, [activeConversation, isStreaming, makeMessageId, replaceMessagesFrom, runStream]);

  const handleNewChat = useCallback(() => {
    stopGeneration();
    setErrorMsg(null);
    setActiveId(null);
  }, [stopGeneration, setActiveId]);

  const handleSelectMode = useCallback(
    (mode: AssistantMode) => {
      setSelectedMode(mode);
      if (activeConversation) {
        setConversationMode(activeConversation.id, mode);
      }
    },
    [activeConversation, setConversationMode]
  );

  const handleSelectConversation = useCallback(
    (id: string) => {
      if (id === activeId) return;
      stopGeneration();
      setErrorMsg(null);
      setActiveId(id);
      isNearBottomRef.current = true;
    },
    [activeId, stopGeneration, setActiveId]
  );

  const messages = activeConversation?.messages ?? [];
  const headerTitle = activeConversation?.title || t.brandName;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#F8FAFC] text-slate-900 dark:bg-[#080B10] dark:text-slate-100">
      {showSplash && (
        <SplashScreen
          brandName={t.brandName}
          tagline={t.tagline}
          onFinish={() => setShowSplash(false)}
        />
      )}

      <Sidebar
        conversations={conversations}
        activeId={activeId}
        profile={preferences.profile}
        isDesktopCollapsed={isDesktopCollapsed}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onCollapseDesktop={() => setIsDesktopCollapsed(true)}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onRenameConversation={renameConversation}
        onDeleteConversation={deleteConversation}
        onOpenSettings={() => {
          setSettingsOpen(true);
          void refreshHealth();
        }}
        searchInputRef={searchInputRef}
        t={t}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={headerTitle}
          isSidebarCollapsed={isDesktopCollapsed}
          onToggleDesktopSidebar={() => setIsDesktopCollapsed((c) => !c)}
          onOpenMobileSidebar={() => setIsMobileOpen(true)}
          onNewChat={handleNewChat}
          theme={preferences.theme}
          onToggleTheme={prefsHook.toggleTheme}
          language={preferences.language}
          onLanguageChange={prefsHook.setLanguage}
          t={t}
        />

        <main className="relative flex min-h-0 flex-1 flex-col">
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex flex-1 flex-col overflow-y-auto"
          >
            {messages.length === 0 ? (
              <WelcomeScreen
                mode={currentMode}
                onSelectMode={handleSelectMode}
                onPickPrompt={(prompt, mode) => void handleSend(prompt, [], mode)}
                t={t}
              />
            ) : (
              <div className="flex flex-col py-4 sm:py-6">
                {messages.map((msg, idx) => {
                  const isLast = idx === messages.length - 1;
                  const msgStreaming =
                    isStreaming &&
                    streamingConvId === activeConversation?.id &&
                    streamingMsgId === msg.id;

                  return (
                    <MessageItem
                      key={msg.id}
                      message={msg}
                      isStreaming={msgStreaming}
                      isLastAssistant={isLast && msg.role === 'assistant'}
                      uiLanguage={activeUiLanguage}
                      userInitials={preferences.profile.initials}
                      onRegenerate={handleRegenerate}
                      t={t}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {showScrollButton && (
            <button
              type="button"
              onClick={() => scrollToBottom('smooth')}
              aria-label={t.scrollToBottom}
              className="absolute bottom-36 end-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md hover:bg-slate-50 dark:border-white/[0.12] dark:bg-[#111722] dark:text-slate-200 dark:hover:bg-[#172030] transition-colors cursor-pointer"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
          )}

          {errorMsg && (
            <div className="px-3 sm:px-6">
              <ErrorBanner
                message={errorMsg}
                onDismiss={() => setErrorMsg(null)}
                onRetry={messages.length >= 2 ? () => void handleRegenerate() : undefined}
                retryLabel={t.retry}
                closeLabel={t.close}
              />
            </div>
          )}

          <ChatComposer
            mode={currentMode}
            thinkingLevel={preferences.thinkingLevel}
            onThinkingLevelChange={prefsHook.setThinkingLevel}
            isStreaming={isStreaming}
            onSend={(txt, atts) => void handleSend(txt, atts)}
            onStop={stopGeneration}
            onAttachmentError={(msg) => setErrorMsg(msg)}
            t={t}
          />
        </main>
      </div>

      <SettingsModal
        open={settingsOpen}
        preferences={preferences}
        health={health}
        checkingHealth={checkingHealth}
        conversationCount={conversations.length}
        onClose={() => setSettingsOpen(false)}
        onThemeChange={prefsHook.setTheme}
        onLanguageChange={prefsHook.setLanguage}
        onDisplayNameChange={prefsHook.updateDisplayName}
        onRecheckHealth={() => void refreshHealth()}
        onExportChats={exportHistory}
        onClearAllChats={() => {
          clearAllConversations();
          setErrorMsg(null);
        }}
        t={t}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Workspace />
    </ErrorBoundary>
  );
}
