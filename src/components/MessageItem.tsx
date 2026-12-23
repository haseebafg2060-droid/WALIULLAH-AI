import {useMemo, useState} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import {AlertCircle, Check, Copy, FileText, RefreshCw} from 'lucide-react';
import {formatBytes, formatTime} from '../lib/constants';
import {detectLanguage, isRtlLanguage} from '../lib/i18n';
import type {TranslationDict} from '../lib/i18n';
import type {ChatMessage, UILanguage} from '../types';
import {WaliullahLogo} from './WaliullahLogo';

interface CodeBlockProps {
  className?: string;
  children?: React.ReactNode;
  copyLabel: string;
  copiedLabel: string;
}

function extractTextContent(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractTextContent).join('');
  if (node && typeof node === 'object' && 'props' in node) {
    const props = (node as {props?: {children?: React.ReactNode}}).props;
    return extractTextContent(props?.children);
  }
  return '';
}

function CodeBlock({className, children, copyLabel, copiedLabel}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const langMatch = /language-([\w+-]+)/.exec(className || '');
  const language = langMatch ? langMatch[1] : 'code';

  const handleCopy = async () => {
    const raw = extractTextContent(children).replace(/\n$/, '');
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div
      dir="ltr"
      className="my-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-start dark:border-white/[0.1] dark:bg-[#0B0F17]"
    >
      <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-3.5 py-2 dark:border-white/[0.07] dark:bg-white/[0.03]">
        <span className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-400">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{copyLabel}</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[13px] leading-relaxed">
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}

interface MessageItemProps {
  message: ChatMessage;
  isStreaming?: boolean;
  isLastAssistant?: boolean;
  uiLanguage: UILanguage;
  userInitials: string;
  onRegenerate?: () => void;
  t: TranslationDict;
}

export function MessageItem({
  message,
  isStreaming = false,
  isLastAssistant = false,
  uiLanguage,
  userInitials,
  onRegenerate,
  t,
}: MessageItemProps) {
  const [copied, setCopied] = useState(false);

  const detectedLang = useMemo(
    () => (message.content ? detectLanguage(message.content) : uiLanguage),
    [message.content, uiLanguage]
  );
  const messageIsRtl = isRtlLanguage(detectedLang);
  const messageDir = messageIsRtl ? 'rtl' : 'ltr';
  const fontClass =
    detectedLang === 'ur'
      ? 'font-urdu-content'
      : messageIsRtl
      ? 'font-rtl-content'
      : '';

  const locale =
    uiLanguage === 'ps'
      ? 'ps-AF'
      : uiLanguage === 'ur'
      ? 'ur-PK'
      : uiLanguage === 'fa'
      ? 'fa-IR'
      : 'en-US';

  const timeString = formatTime(message.timestamp, locale);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (message.role === 'user') {
    return (
      <div className="mx-auto flex w-full max-w-3xl justify-end gap-3 px-4 py-3 sm:px-6 animate-fade-slide-up">
        <div className="flex max-w-[88%] flex-col items-end gap-2 sm:max-w-[78%]">
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap justify-end gap-2">
              {message.attachments.map((att) => {
                const isImage = att.mimeType.startsWith('image/');
                if (isImage && att.previewUrl) {
                  return (
                    <div
                      key={att.id}
                      className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.1]"
                    >
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        referrerPolicy="no-referrer"
                        className="max-h-48 max-w-[220px] object-cover"
                      />
                    </div>
                  );
                }
                return (
                  <div
                    key={att.id}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 dark:border-white/[0.1] dark:bg-[#111722] dark:text-slate-200"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <div className="min-w-0">
                      <p className="max-w-[160px] truncate font-medium">{att.name}</p>
                      <p className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                        {formatBytes(att.size)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {message.content && (
            <div
              dir={messageDir}
              className={`rounded-2xl bg-slate-200/75 px-4 py-2.5 text-[15px] leading-relaxed text-slate-900 whitespace-pre-wrap break-words dark:bg-[#1A2435] dark:text-slate-100 ${fontClass}`}
            >
              {message.content}
            </div>
          )}

          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-500">
            <span className="tabular-nums">{timeString}</span>
            <button
              type="button"
              onClick={handleCopyMessage}
              aria-label={t.copyMessage}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-200/60 hover:text-slate-800 dark:hover:bg-white/[0.06] dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              <span>{copied ? t.copied : t.copyMessage}</span>
            </button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-700 dark:border-white/[0.1] dark:bg-[#111722] dark:text-slate-200"
        >
          {userInitials}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl items-start gap-3 px-4 py-4 sm:px-6 animate-fade-slide-up">
      <div className="mt-0.5 shrink-0">
        <WaliullahLogo size={30} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-900 dark:text-white">{t.brandName}</span>
          <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
          <span className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
            {timeString}
          </span>
        </div>

        {message.error ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            <p className="leading-relaxed">{message.content}</p>
          </div>
        ) : message.content ? (
          <div
            dir={messageDir}
            className={`markdown-body text-slate-800 dark:text-slate-100 ${fontClass} ${
              isStreaming ? 'streaming-cursor' : ''
            }`}
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
              skipHtml
              components={{
                a: ({href, children}) => {
                  const safeHref =
                    href && (href.startsWith('https://') || href.startsWith('http://') || href.startsWith('mailto:'))
                      ? href
                      : undefined;
                  return (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {children}
                    </a>
                  );
                },
                pre: ({children}) => <>{children}</>,
                code: ({className, children, ...props}) => {
                  const isBlock = Boolean(className?.includes('language-')) || extractTextContent(children).includes('\n');
                  if (isBlock) {
                    return (
                      <CodeBlock
                        className={className}
                        copyLabel={t.copyCode}
                        copiedLabel={t.copied}
                      >
                        {children}
                      </CodeBlock>
                    );
                  }
                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        ) : isStreaming ? (
          <div className="flex items-center gap-1.5 py-2" aria-label="Generating response">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.2s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.1s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce" />
          </div>
        ) : null}

        {!isStreaming && message.content && (
          <div className="mt-2.5 flex items-center gap-1">
            {!message.error && (
              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{t.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t.copyMessage}</span>
                  </>
                )}
              </button>
            )}

            {isLastAssistant && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{message.error ? t.retry : t.regenerate}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
