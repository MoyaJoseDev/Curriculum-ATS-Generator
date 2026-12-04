import { useCallback, useEffect, useRef, useState } from 'react';
import type { CvData, Locale } from '@/types';
import { t } from '@/lib/i18n';
import type { UiKey } from '@/lib/i18n';
import { createEmptyCv, DEFAULT_DESIGN } from '@/lib/schema';
import { createSampleCv } from '@/lib/sample';
import { clearSession, loadSession, loadTheme, saveSession, saveTheme } from '@/lib/storage';
import { detectLocale, isCvEmpty } from '@/lib/utils';
import { printCv } from '@/lib/pdf';
import { TopBar } from '@/components/TopBar';
import { Sidebar } from '@/components/Sidebar';
import type { TabId } from '@/components/Sidebar';
import { PreviewStage } from '@/components/PreviewStage';
import { Toast } from '@/components/ui';

const boot = typeof window !== 'undefined' ? loadSession() : null;
const initialLocale = boot?.uiLocale ?? detectLocale();

type Tone = 'neutral' | 'success' | 'danger';

export default function App() {
  const [data, setData] = useState<CvData>(() => boot?.data ?? createSampleCv(initialLocale));
  const [uiLocale, setUiLocale] = useState<Locale>(initialLocale);
  const [isExample, setIsExample] = useState<boolean>(boot ? boot.isExample : true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = loadTheme();
    if (stored) return stored;
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });
  const [tab, setTab] = useState<TabId>('content');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(max-width: 900px)').matches ? 'edit' : 'preview',
  );
  const [editMode, setEditMode] = useState(false);
  const [saveState, setSaveState] = useState<'saving' | 'saved'>('saved');
  const [toast, setToast] = useState<{ message: string; tone: Tone } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const tr = useCallback((key: UiKey, vars?: Record<string, string | number>) => t(uiLocale, key, vars), [uiLocale]);

  const showToast = useCallback((message: string, tone: Tone = 'neutral') => {
    setToast({ message, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const updateData = useCallback((mutator: (draft: CvData) => void) => {
    setData((previous) => {
      const next = structuredClone(previous);
      mutator(next);
      return next;
    });
    setIsExample(false);
  }, []);

  const applyData = useCallback((next: CvData) => {
    setData(next);
    setIsExample(false);
  }, []);

  const startBlank = useCallback(() => {
    setData(createEmptyCv(uiLocale));
    setIsExample(false);
    setEditMode(false);
    setTab('content');
    clearSession();
    showToast(tr('toastNewCv'), 'success');
    // El autosave guarda el CV vacío en el siguiente ciclo.
  }, [showToast, tr, uiLocale]);

  const newCv = useCallback(() => {
    if (!isCvEmpty(data) && !window.confirm(tr('confirmNewText'))) return;
    startBlank();
  }, [data, startBlank, tr]);

  const loadExample = useCallback(() => {
    setData(createSampleCv(uiLocale));
    setIsExample(true);
    setEditMode(false);
    showToast(tr('toastExample'), 'success');
  }, [showToast, tr, uiLocale]);

  const resetDesign = useCallback(() => {
    updateData((draft) => {
      draft.design = { ...DEFAULT_DESIGN };
    });
    showToast(tr('toastReset'), 'success');
  }, [showToast, tr, updateData]);

  const changeLocale = useCallback(
    (locale: Locale) => {
      setUiLocale(locale);
      // El idioma de la UI no debe reescribir el contenido de un CV real.
      if (isExample) setData(createSampleCv(locale));
    },
    [isExample],
  );

  const handleTabChange = useCallback((next: TabId) => {
    setTab(next);
    if (window.matchMedia?.('(max-width: 900px)').matches) setMobileView('edit');
  }, []);

  const openJson = useCallback(() => {
    setTab('json');
    setMobileView('edit');
  }, []);

  const handlePrint = useCallback(async () => {
    showToast(tr('toastPdfReady'), 'success');
    const previousTitle = document.title;
    const name = data.personalInfo.fullName.trim();
    document.title = name ? `${name} — CV` : 'CV';
    try {
      await printCv();
    } catch {
      showToast(tr('toastPdfBlocked'), 'danger');
    } finally {
      document.title = previousTitle;
    }
  }, [data.personalInfo.fullName, showToast, tr]);

  useEffect(() => {
    document.documentElement.lang = uiLocale;
  }, [uiLocale]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    setSaveState('saving');
    const timer = window.setTimeout(() => {
      saveSession({ data, uiLocale, isExample });
      setSaveState('saved');
    }, 550);
    return () => window.clearTimeout(timer);
  }, [data, uiLocale, isExample]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  return (
    <div className="app-shell" data-mobile-view={mobileView}>
      <a className="skip-link" href="#app-main">
        {tr('skipToEditor')}
      </a>

      <TopBar
        uiLocale={uiLocale}
        onLocaleChange={changeLocale}
        theme={theme}
        onToggleTheme={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
        saveState={saveState}
        onNew={newCv}
        onPrint={handlePrint}
        mobileView={mobileView}
        onMobileViewChange={setMobileView}
        tr={tr}
      />

      <main className="workspace" id="app-main" tabIndex={-1}>
        <Sidebar
          tab={tab}
          onTabChange={handleTabChange}
          data={data}
          updateData={updateData}
          uiLocale={uiLocale}
          tr={tr}
          isExample={isExample}
          onStartBlank={startBlank}
          onApply={applyData}
          onResetDesign={resetDesign}
          onToast={showToast}
        />

        <PreviewStage
          data={data}
          tr={tr}
          editMode={editMode}
          onToggleEdit={() => setEditMode((value) => !value)}
          onUpdate={updateData}
          onLoadExample={loadExample}
          onOpenJson={openJson}
        />
      </main>

      <Toast message={toast?.message ?? null} tone={toast?.tone} />
    </div>
  );
}
