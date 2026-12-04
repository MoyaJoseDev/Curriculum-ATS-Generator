import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import {
  AlertTriangle,
  Braces,
  CheckCircle2,
  Copy,
  Download,
  FileUp,
  Maximize2,
  Minimize2,
  Sparkles,
} from 'lucide-react';
import type { CvData, Locale, ParseResult } from '@/types';
import { buildAiPrompt } from '@/lib/aiPrompt';
import type { UiKey } from '@/lib/i18n';
import {
  countEntries,
  createEmptyCv,
  parseCvJson,
  serializeCv,
  slugifyFileName,
  stripJsonFences,
  visibleSections,
} from '@/lib/schema';
import { cn, copyText, downloadText, readFileAsText } from '@/lib/utils';
import { Badge, Button } from './ui';

type Translate = (key: UiKey, vars?: Record<string, string | number>) => string;
type Tone = 'neutral' | 'success' | 'danger';

interface JsonPanelProps {
  data: CvData;
  uiLocale: Locale;
  tr: Translate;
  onApply: (data: CvData) => void;
  onToast: (message: string, tone?: Tone) => void;
}

const MAX_FILE_BYTES = 1024 * 1024;

export function JsonPanel({ data, uiLocale, tr, onApply, onToast }: JsonPanelProps) {
  const [text, setText] = useState(() => serializeCv(data));
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState<ParseResult>(() => parseCvJson(serializeCv(data)));
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLPreElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (dirty) return;
    const canonical = serializeCv(data);
    setText(canonical);
    setResult(parseCvJson(canonical));
  }, [data, dirty]);

  useEffect(() => {
    if (!dirty) return;
    const timer = window.setTimeout(() => {
      setResult(parseCvJson(text));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [text, dirty]);

  const lines = Math.max(1, text.split('\n').length);
  const lineNumbers = Array.from({ length: lines }, (_, index) => index + 1).join('\n');
  const valid = result.ok && result.data !== null;

  const changeText = (value: string) => {
    setText(value);
    setDirty(true);
  };

  const handleFile = async (file: File) => {
    if (file.size > MAX_FILE_BYTES) {
      onToast(tr('fileTooLarge'), 'danger');
      return;
    }
    try {
      const content = await readFileAsText(file);
      setFileName(file.name);
      setText(content);
      setDirty(true);
      setResult(parseCvJson(content));
      onToast(tr('fileLoaded'), 'success');
    } catch {
      onToast(tr('fileError'), 'danger');
    }
  };

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void handleFile(file);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const apply = () => {
    // Valida el texto actual, no el resultado debounced: evita aplicar un JSON viejo.
    const current = parseCvJson(text);
    setResult(current);
    if (!current.ok || !current.data) {
      onToast(tr('applyError'), 'danger');
      return;
    }
    onApply(current.data);
    const canonical = serializeCv(current.data);
    setText(canonical);
    setResult(parseCvJson(canonical));
    setDirty(false);
    onToast(tr('applySuccess'), 'success');
  };

  const reformat = (pretty: boolean) => {
    try {
      const parsed: unknown = JSON.parse(stripJsonFences(text));
      const next = pretty ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed);
      setText(next);
      setDirty(true);
    } catch {
      onToast(tr('toastJsonInvalid'), 'danger');
    }
  };

  const copy = async (value: string, successMessage: string) => {
    const ok = await copyText(value);
    onToast(ok ? successMessage : tr('toastCopyError'), ok ? 'success' : 'danger');
  };

  const download = () => {
    const name = slugifyFileName(data.personalInfo.fullName || 'cv');
    downloadText(`${name}.json`, serializeCv(data));
    onToast(tr('toastDownloaded'), 'success');
  };

  const warnings = result.warnings;
  const errors = result.errors;
  const sections = result.data ? visibleSections(result.data).length : 0;
  const entries = result.data ? countEntries(result.data) : 0;

  return (
    <div className="json-panel">
      <div className="json-panel__intro">
        <h2 className="panel-heading">
          <Braces size={16} aria-hidden /> {tr('jsonTitle')}
        </h2>
        <p className="panel-text">{tr('jsonHint')}</p>
      </div>

      <div className="json-toolbar">
        <Button size="sm" variant="ghost" onClick={() => reformat(true)} title={tr('format')}>
          <Maximize2 size={14} aria-hidden />
          {tr('format')}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => reformat(false)} title={tr('minify')}>
          <Minimize2 size={14} aria-hidden />
          {tr('minify')}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => fileInputRef.current?.click()}>
          <FileUp size={14} aria-hidden />
          {tr('importFile')}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => void copy(serializeCv(data), tr('toastCopied'))}>
          <Copy size={14} aria-hidden />
          {tr('copyJson')}
        </Button>
        <Button size="sm" variant="ghost" onClick={download}>
          <Download size={14} aria-hidden />
          {tr('downloadJson')}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={handleFileInput}
          tabIndex={-1}
          aria-hidden
        />
      </div>

      <div
        className={cn('json-editor', dragging && 'is-dragging')}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <pre className="json-gutter" ref={gutterRef} aria-hidden>
          {lineNumbers}
        </pre>
        <textarea
          ref={textareaRef}
          className="json-textarea"
          value={text}
          spellCheck={false}
          aria-label={tr('jsonTitle')}
          onChange={(event) => changeText(event.target.value)}
          onScroll={(event) => {
            if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop;
          }}
        />
        {dragging ? <div className="json-editor__drop">{tr('dropFile')}</div> : null}
      </div>

      <div className="json-status" role="status" aria-live="polite">
        <div className="json-status__badges">
          <Badge tone={valid ? 'success' : 'danger'}>
            {valid ? <CheckCircle2 size={12} aria-hidden /> : <AlertTriangle size={12} aria-hidden />}
            {valid ? tr('validJson') : tr('invalidJson')}
          </Badge>
          {valid ? (
            <>
              <Badge>{tr('sectionsCount', { count: sections })}</Badge>
              <Badge>{tr('entriesCount', { count: entries })}</Badge>
            </>
          ) : null}
          {warnings.length > 0 ? (
            <Badge tone="warning">{tr('warnings')}: {warnings.length}</Badge>
          ) : null}
        </div>
        {fileName ? <span className="json-status__file">{fileName}</span> : null}
      </div>

      {errors.length > 0 ? (
        <div className="json-issues json-issues--error" role="alert">
          <p className="json-issues__title">{tr('validationErrors')}</p>
          <ul>
            {errors.map((issue, index) => (
              <li key={`${issue.path}-${index}`}>
                {issue.line ? <span className="json-issues__line">{tr('line', { line: issue.line })}: </span> : null}
                <code>{issue.path || 'JSON'}</code> — {issue.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {warnings.length > 0 ? (
        <div className="json-issues json-issues--warning">
          <p className="json-issues__title">{tr('validationWarnings')}</p>
          <ul>
            {warnings.slice(0, 8).map((issue, index) => (
              <li key={`${issue.path}-${index}`}>
                <code>{issue.path || 'JSON'}</code> — {issue.message}
              </li>
            ))}
          </ul>
          {warnings.length > 8 ? <p className="json-issues__more">+{warnings.length - 8}</p> : null}
        </div>
      ) : null}

      <div className="json-actions">
        <Button variant="primary" onClick={apply} disabled={!valid}>
          {tr('apply')}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            const canonical = serializeCv(data);
            setText(canonical);
            setResult(parseCvJson(canonical));
            setDirty(false);
            setFileName(null);
          }}
        >
          {tr('loadCurrent')}
        </Button>
        <Button variant="ghost" onClick={() => void copy(serializeCv(createEmptyCv(data.cvLanguage)), tr('toastCopied'))}>
          {tr('copyTemplate')}
        </Button>
        <Button variant="ghost" onClick={() => void copy(buildAiPrompt(uiLocale), tr('promptCopied'))}>
          <Sparkles size={15} aria-hidden />
          {tr('copyPrompt')}
        </Button>
      </div>

      <p className="panel-note">{tr('applyHint')}</p>
    </div>
  );
}
