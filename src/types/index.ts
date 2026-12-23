export type UILanguage = 'en' | 'ps' | 'ur' | 'fa';
export type LanguagePreference = 'auto' | UILanguage;
export type Theme = 'dark' | 'light';
export type ThinkingLevel = 'minimal' | 'medium' | 'high';

export type AssistantMode =
  | 'general'
  | 'writing'
  | 'coding'
  | 'translation'
  | 'math'
  | 'education'
  | 'creative'
  | 'document'
  | 'vision';

export interface Attachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  data: string; // base64 string without data URL prefix
  previewUrl?: string; // object URL or data URL for images in current session
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  attachments?: Attachment[];
  mode?: AssistantMode;
  language?: UILanguage;
  error?: boolean;
  errorCode?: string;
}

export interface Conversation {
  id: string;
  title: string;
  mode: AssistantMode;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface UserProfile {
  displayName: string;
  initials: string;
}

export interface UserPreferences {
  theme: Theme;
  language: LanguagePreference;
  defaultMode: AssistantMode;
  thinkingLevel: ThinkingLevel;
  profile: UserProfile;
}

export interface BackendHealth {
  reachable: boolean;
  aiConfigured: boolean;
  model?: string;
  checkedAt: number;
}

export interface StreamCallbacks {
  onDelta: (text: string) => void;
  onDone: () => void;
  onError: (code: string, message: string) => void;
}
