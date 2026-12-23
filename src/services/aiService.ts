import type {
  AssistantMode,
  BackendHealth,
  ChatMessage,
  LanguagePreference,
  StreamCallbacks,
  ThinkingLevel,
} from '../types';

function getApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_URL as string | undefined)?.trim() ?? '';
  if (!configured) return '';
  return configured.replace(/\/+$/, '');
}

export async function checkBackendHealth(): Promise<BackendHealth> {
  const baseUrl = getApiBaseUrl();
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${baseUrl}/api/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);

    if (!res.ok) {
      return {reachable: false, aiConfigured: false, checkedAt: Date.now()};
    }

    const data = (await res.json()) as {
      status?: string;
      aiConfigured?: boolean;
      model?: string;
    };

    return {
      reachable: data.status === 'ok',
      aiConfigured: Boolean(data.aiConfigured),
      model: data.model,
      checkedAt: Date.now(),
    };
  } catch {
    return {reachable: false, aiConfigured: false, checkedAt: Date.now()};
  }
}

export interface StreamChatParams {
  messages: ChatMessage[];
  mode: AssistantMode;
  language: LanguagePreference;
  thinkingLevel: ThinkingLevel;
  signal: AbortSignal;
  callbacks: StreamCallbacks;
}

export async function streamChatCompletion({
  messages,
  mode,
  language,
  thinkingLevel,
  signal,
  callbacks,
}: StreamChatParams): Promise<void> {
  const baseUrl = getApiBaseUrl();
  const payload = {
    mode,
    language,
    thinkingLevel,
    messages: messages
      .filter((m) => !m.error)
      .slice(-30)
      .map((m) => ({
        role: m.role,
        content: m.content,
        attachments: m.attachments
          ?.filter((a) => Boolean(a.data))
          .map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
            data: a.data,
          })),
      })),
  };

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return;
    }
    callbacks.onError('BACKEND_OFFLINE', 'Unable to connect to the AI backend server.');
    return;
  }

  if (!response.ok) {
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      try {
        const data = (await response.json()) as {code?: string; message?: string};
        callbacks.onError(
          data.code || `HTTP_${response.status}`,
          data.message || `Request failed (${response.status}).`
        );
        return;
      } catch {
        // fall through
      }
    }
    if (response.status === 404 || response.status === 405) {
      callbacks.onError('BACKEND_OFFLINE', 'No AI backend endpoint found at /api/chat.');
    } else if (response.status === 429) {
      callbacks.onError('RATE_LIMITED', 'Rate limit reached. Please wait a moment.');
    } else {
      callbacks.onError(`HTTP_${response.status}`, `Server returned HTTP ${response.status}.`);
    }
    return;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('text/event-stream')) {
    callbacks.onError('BACKEND_OFFLINE', 'Unexpected non-streaming response from server.');
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    callbacks.onError('STREAM_ERROR', 'Streaming response body is unavailable.');
    return;
  }

  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let completed = false;

  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, {stream: true});
      const events = buffer.split('\n\n');
      buffer = events.pop() ?? '';

      for (const block of events) {
        const lines = block.split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const rawJson = trimmed.slice(5).trim();
          if (!rawJson) continue;

          try {
            const event = JSON.parse(rawJson) as {
              type?: string;
              text?: string;
              code?: string;
              message?: string;
            };
            if (event.type === 'delta' && typeof event.text === 'string') {
              callbacks.onDelta(event.text);
            } else if (event.type === 'error') {
              callbacks.onError(
                event.code || 'UPSTREAM_ERROR',
                event.message || 'An error occurred while generating the response.'
              );
              completed = true;
              return;
            } else if (event.type === 'done') {
              completed = true;
              callbacks.onDone();
              return;
            }
          } catch {
            // Skip malformed SSE line safely
          }
        }
      }
    }

    if (!completed) {
      callbacks.onDone();
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return;
    }
    callbacks.onError('STREAM_ERROR', 'The response stream was interrupted.');
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // already released
    }
  }
}

export async function fileToAttachmentData(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}
