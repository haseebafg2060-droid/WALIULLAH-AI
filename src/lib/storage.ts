import type {Conversation, UserPreferences} from '../types';

const PREFS_KEY = 'waliullah_ai_preferences';
const CHATS_KEY = 'waliullah_ai_conversations';

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  language: 'auto',
  defaultMode: 'general',
  thinkingLevel: 'medium',
  profile: {
    displayName: 'Guest',
    initials: 'G',
  },
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      language:
        parsed.language === 'en' ||
        parsed.language === 'ps' ||
        parsed.language === 'ur' ||
        parsed.language === 'fa'
          ? parsed.language
          : 'auto',
      defaultMode: parsed.defaultMode || 'general',
      thinkingLevel:
        parsed.thinkingLevel === 'minimal' || parsed.thinkingLevel === 'high'
          ? parsed.thinkingLevel
          : 'medium',
      profile: {
        displayName:
          typeof parsed.profile?.displayName === 'string' && parsed.profile.displayName.trim()
            ? parsed.profile.displayName.trim().slice(0, 60)
            : 'Guest',
        initials:
          typeof parsed.profile?.initials === 'string' && parsed.profile.initials.trim()
            ? parsed.profile.initials.trim().slice(0, 2)
            : 'G',
      },
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors for preference persistence
  }
}

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(CHATS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((c): c is Conversation => Boolean(c && typeof c.id === 'string' && Array.isArray(c.messages)))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch {
    return [];
  }
}

/**
 * Persist conversations safely without exceeding browser localStorage quota.
 * Binary attachment payloads are stripped after sending; metadata stays intact.
 */
export function saveConversations(conversations: Conversation[]): void {
  const sanitized: Conversation[] = conversations.slice(0, 100).map((conv) => ({
    ...conv,
    messages: conv.messages.map((msg) => ({
      ...msg,
      attachments: msg.attachments?.map((att) => ({
        id: att.id,
        name: att.name,
        mimeType: att.mimeType,
        size: att.size,
        data: '',
      })),
    })),
  }));

  try {
    localStorage.setItem(CHATS_KEY, JSON.stringify(sanitized));
  } catch {
    // Fallback: keep most recent 30 conversations if storage is tight
    try {
      localStorage.setItem(CHATS_KEY, JSON.stringify(sanitized.slice(0, 30)));
    } catch {
      // Ignore if still full
    }
  }
}

export function clearConversationsStorage(): void {
  try {
    localStorage.removeItem(CHATS_KEY);
  } catch {
    // Ignore
  }
}

export function exportConversationsJson(conversations: Conversation[]): void {
  const cleanData = conversations.map((c) => ({
    id: c.id,
    title: c.title,
    mode: c.mode,
    createdAt: new Date(c.createdAt).toISOString(),
    updatedAt: new Date(c.updatedAt).toISOString(),
    messages: c.messages.map((m) => ({
      role: m.role,
      content: m.content,
      timestamp: new Date(m.timestamp).toISOString(),
      attachments: m.attachments?.map((a) => ({name: a.name, mimeType: a.mimeType, size: a.size})),
    })),
  }));

  const blob = new Blob([JSON.stringify(cleanData, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `waliullah-ai-history-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
