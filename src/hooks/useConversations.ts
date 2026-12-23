import {useCallback, useEffect, useState} from 'react';
import {
  clearConversationsStorage,
  exportConversationsJson,
  loadConversations,
  saveConversations,
} from '../lib/storage';
import type {AssistantMode, ChatMessage, Conversation} from '../types';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function deriveConversationTitle(text: string, fallback: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return fallback;
  return cleaned.length > 48 ? `${cleaned.slice(0, 48).trim()}…` : cleaned;
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  const createConversation = useCallback(
    (mode: AssistantMode, title: string): Conversation => {
      const now = Date.now();
      const next: Conversation = {
        id: makeId('conv'),
        title,
        mode,
        messages: [],
        createdAt: now,
        updatedAt: now,
      };
      setConversations((prev) => [next, ...prev]);
      setActiveId(next.id);
      return next;
    },
    []
  );

  const renameConversation = useCallback((id: string, newTitle: string) => {
    const trimmed = newTitle.trim().slice(0, 80);
    if (!trimmed) return;
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? {...c, title: trimmed, updatedAt: Date.now()} : c))
    );
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      setActiveId((current) => (current === id ? null : current));
    },
    []
  );

  const clearAllConversations = useCallback(() => {
    clearConversationsStorage();
    setConversations([]);
    setActiveId(null);
  }, []);

  const exportHistory = useCallback(() => {
    exportConversationsJson(conversations);
  }, [conversations]);

  const appendMessages = useCallback(
    (conversationId: string, messagesToAdd: ChatMessage[], updatedTitle?: string) => {
      setConversations((prev) =>
        prev
          .map((c) => {
            if (c.id !== conversationId) return c;
            return {
              ...c,
              title: updatedTitle ?? c.title,
              messages: [...c.messages, ...messagesToAdd],
              updatedAt: Date.now(),
            };
          })
          .sort((a, b) => b.updatedAt - a.updatedAt)
      );
    },
    []
  );

  const updateMessage = useCallback(
    (conversationId: string, messageId: string, updater: (msg: ChatMessage) => ChatMessage) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== conversationId) return c;
          return {
            ...c,
            updatedAt: Date.now(),
            messages: c.messages.map((m) => (m.id === messageId ? updater(m) : m)),
          };
        })
      );
    },
    []
  );

  const replaceMessagesFrom = useCallback((conversationId: string, nextMessages: ChatMessage[]) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId ? {...c, messages: nextMessages, updatedAt: Date.now()} : c
      )
    );
  }, []);

  const setConversationMode = useCallback((conversationId: string, mode: AssistantMode) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? {...c, mode} : c))
    );
  }, []);

  return {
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
    makeMessageId: () => makeId('msg'),
  };
}
