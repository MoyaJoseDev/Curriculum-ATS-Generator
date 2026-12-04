import { Download, FilePlus2, FileText, Moon, Sun } from 'lucide-react';
import type { Locale } from '@/types';
import { LOCALES } from '@/lib/i18n';
import type { UiKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button, IconButton, Segmented } from './ui';

interface TopBarProps {
  uiLocale: Locale;
  onLocaleChange: (locale: Locale) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  saveState: 'saving' | 'saved';
  onNew: () => void;
  onPrint: () => void;
  mobileView: 'edit' | 'preview';
  onMobileViewChange: (view: 'edit' | 'preview') => void;
  tr: (key: UiKey) => string;
}

const localeLabels: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
  pt: 'Português',
};

export function TopBar({
  uiLocale,
  onLocaleChange,
  theme,
  onToggleTheme,
  saveState,
  onNew,
  onPrint,
  mobileView,
  onMobileViewChange,
  tr,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar__brand">
        <span className="brand-mark" aria-hidden>
          <FileText size={18} strokeWidth={2.2} />
        </span>
        <div className="brand-copy">
          <h1 className="brand-name">
            {tr('appName')}
            <span className="sr-only"> — {tr('tagline')}</span>
          </h1>
          <span className="brand-tagline">{tr('tagline')}</span>
        </div>
      </div>

      <div className="topbar__center">
        <Segmented
          value={mobileView}
          onChange={onMobileViewChange}
          label={tr('preview')}
          options={[
            { value: 'edit', label: tr('mobileEdit') },
            { value: 'preview', label: tr('mobilePreview') },
          ]}
        />
      </div>

      <div className="topbar__actions">
        <span className={cn('save-status', saveState === 'saving' && 'is-saving')} aria-live="polite">
          <span className="save-dot" aria-hidden />
          {saveState === 'saving' ? tr('saving') : tr('saved')}
        </span>

        <label className="locale-select">
          <span className="sr-only">{tr('switchLanguage')}</span>
          <select
            className="input select select--compact"
            value={uiLocale}
            onChange={(event) => onLocaleChange(event.target.value as Locale)}
            aria-label={tr('switchLanguage')}
          >
            {LOCALES.map((locale) => (
              <option key={locale} value={locale}>
                {localeLabels[locale]}
              </option>
            ))}
          </select>
        </label>

        <IconButton label={tr('toggleTheme')} onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={17} aria-hidden /> : <Moon size={17} aria-hidden />}
        </IconButton>

        <Button variant="ghost" onClick={onNew} className="hide-sm" title={tr('newCv')}>
          <FilePlus2 size={16} aria-hidden />
          <span>{tr('newCv')}</span>
        </Button>

        <Button variant="primary" onClick={onPrint} title={tr('pdfHint')} aria-label={tr('downloadPdf')}>
          <Download size={16} aria-hidden />
          <span>{tr('downloadPdf')}</span>
        </Button>
      </div>
    </header>
  );
}
