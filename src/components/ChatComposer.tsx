import {useEffect, useRef, useState} from 'react';
import {ArrowUp, FileText, Paperclip, Square, X} from 'lucide-react';
import {
  ALLOWED_FILE_ACCEPT,
  ALLOWED_MIME_TYPES,
  formatBytes,
  inferMimeType,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS_PER_MESSAGE,
} from '../lib/constants';
import {fileToAttachmentData} from '../services/aiService';
import type {TranslationDict} from '../lib/i18n';
import type {AssistantMode, Attachment, ThinkingLevel} from '../types';

interface ChatComposerProps {
  mode: AssistantMode;
  thinkingLevel: ThinkingLevel;
  onThinkingLevelChange: (level: ThinkingLevel) => void;
  isStreaming: boolean;
  onSend: (text: string, attachments: Attachment[]) => void;
  onStop: () => void;
  onAttachmentError: (msg: string) => void;
  t: TranslationDict;
}

export function ChatComposer({
  mode,
  thinkingLevel,
  onThinkingLevelChange,
  isStreaming,
  onSend,
  onStop,
  onAttachmentError,
  t,
}: ChatComposerProps) {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [text]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const incoming = Array.from(fileList);
    if (attachments.length + incoming.length > MAX_ATTACHMENTS_PER_MESSAGE) {
      onAttachmentError(t.attachmentLimit);
      return;
    }

    const next: Attachment[] = [];
    for (const file of incoming) {
      const mimeType = inferMimeType(file);
      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        onAttachmentError(t.attachmentUnsupported);
        continue;
      }
      if (file.size > MAX_ATTACHMENT_BYTES) {
        onAttachmentError(t.attachmentTooLarge);
        continue;
      }
      try {
        const base64 = await fileToAttachmentData(file);
        const isImage = mimeType.startsWith('image/');
        next.push({
          id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType,
          size: file.size,
          data: base64,
          previewUrl: isImage ? `data:${mimeType};base64,${base64}` : undefined,
        });
      } catch {
        onAttachmentError(t.errorGeneric);
      }
    }

    if (next.length > 0) {
      setAttachments((prev) => [...prev, ...next]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const submit = () => {
    if (isStreaming) return;
    const trimmed = text.trim();
    if (!trimmed && attachments.length === 0) return;
    onSend(trimmed, attachments);
    setText('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const canSend = text.trim().length > 0 || attachments.length > 0;

  return (
    <div className="w-full px-3 pt-2 pb-safe sm:px-6 sm:pb-4">
      <div className="mx-auto max-w-3xl">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={`rounded-2xl border bg-white transition-colors dark:bg-[#111722] ${
            isDragging
              ? 'border-emerald-500 ring-2 ring-emerald-500/20'
              : 'border-slate-200/90 focus-within:border-emerald-500/60 dark:border-white/[0.1] dark:focus-within:border-emerald-400/50'
          }`}
        >
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 px-3 pt-3">
              {attachments.map((att) => {
                const isImage = att.mimeType.startsWith('image/');
                return (
                  <div
                    key={att.id}
                    className="group relative flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 pe-2 ps-2 py-1.5 text-xs dark:border-white/[0.1] dark:bg-[#0B0F17]"
                  >
                    {isImage && att.previewUrl ? (
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <FileText className="h-4 w-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="max-w-[140px] truncate font-medium text-slate-800 dark:text-slate-200">
                        {att.name}
                      </p>
                      <p className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                        {formatBytes(att.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      aria-label={t.removeAttachment}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-800 dark:hover:bg-white/[0.1] dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="px-4 pt-3 pb-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.composerPlaceholder}
              dir="auto"
              className="max-h-[180px] min-h-[28px] w-full resize-none bg-transparent text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5">
            <div className="flex items-center gap-1 min-w-0">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ALLOWED_FILE_ACCEPT}
                className="hidden"
                onChange={(e) => void handleFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={t.attachFile}
                title={t.attachFile}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <Paperclip className="h-4.5 w-4.5" />
              </button>

              <span className="hidden sm:inline text-slate-300 dark:text-white/15" aria-hidden="true">|</span>

              <span className="hidden sm:inline truncate px-1.5 text-xs text-slate-500 dark:text-slate-400">
                {t.modes[mode].label}
              </span>

              <select
                aria-label={t.thinkingDepth}
                value={thinkingLevel}
                onChange={(e) => onThinkingLevelChange(e.target.value as ThinkingLevel)}
                className="h-8 rounded-lg bg-transparent px-2 text-xs font-medium text-slate-600 hover:bg-slate-100 focus:outline-none dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <option value="minimal">{t.depthFast}</option>
                <option value="medium">{t.depthBalanced}</option>
                <option value="high">{t.depthDeep}</option>
              </select>
            </div>

            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                aria-label={t.stop}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" />
                <span>{t.stop}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={!canSend}
                aria-label={t.send}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 disabled:bg-slate-200 disabled:text-slate-400 dark:bg-emerald-500 dark:text-[#04110C] dark:hover:bg-emerald-400 dark:disabled:bg-white/[0.08] dark:disabled:text-slate-500 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                <ArrowUp className="h-4.5 w-4.5" />
              </button>
            )}
          </div>
        </div>

        <p className="mt-2 text-center text-[11px] text-slate-500 dark:text-slate-500">
          {t.disclaimer}
        </p>
      </div>
    </div>
  );
}
