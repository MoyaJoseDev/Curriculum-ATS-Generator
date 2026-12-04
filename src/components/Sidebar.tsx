import type { KeyboardEvent } from 'react';
import { BookOpen, Braces, Palette, PenLine, ShieldCheck } from 'lucide-react';
import type { CvData, Locale } from '@/types';
import type { UiKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { ContentPanel } from './ContentPanel';
import { DesignPanel } from './DesignPanel';
import { JsonPanel } from './JsonPanel';

type UpdateData = (mutator: (draft: CvData) => void) => void;
type Translate = (key: UiKey, vars?: Record<string, string | number>) => string;

export type TabId = 'content' | 'design' | 'json';

interface SidebarProps {
  tab: TabId;
  onTabChange: (tab: TabId) => void;
  data: CvData;
  updateData: UpdateData;
  uiLocale: Locale;
  tr: Translate;
  isExample: boolean;
  onStartBlank: () => void;
  onApply: (data: CvData) => void;
  onResetDesign: () => void;
  onToast: (message: string, tone?: 'neutral' | 'success' | 'danger') => void;
}

const TABS: Array<{ id: TabId; label: UiKey; icon: typeof PenLine }> = [
  { id: 'content', label: 'tabContent', icon: PenLine },
  { id: 'design', label: 'tabDesign', icon: Palette },
  { id: 'json', label: 'tabJson', icon: Braces },
];

export function Sidebar({
  tab,
  onTabChange,
  data,
  updateData,
  uiLocale,
  tr,
  isExample,
  onStartBlank,
  onApply,
  onResetDesign,
  onToast,
}: SidebarProps) {
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + direction + TABS.length) % TABS.length;
    onTabChange(TABS[next].id);
    const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    buttons?.[next]?.focus();
  };

  return (
    <aside className="sidebar" aria-label={tr('tabContent')}>
      <nav className="tabs" role="tablist" aria-label={tr('tabContent')}>
        {TABS.map((item, index) => {
          const Icon = item.icon;
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              className={cn('tabs__item', selected && 'is-active')}
              onClick={() => onTabChange(item.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <Icon size={15} aria-hidden />
              {tr(item.label)}
            </button>
          );
        })}
      </nav>

      <div className="sidebar__body">
        <div
          role="tabpanel"
          id="panel-content"
          aria-labelledby="tab-content"
          hidden={tab !== 'content'}
          className="tab-panel"
        >
          <ContentPanel
            data={data}
            updateData={updateData}
            tr={tr}
            isExample={isExample}
            onStartBlank={onStartBlank}
          />
        </div>

        <div
          role="tabpanel"
          id="panel-design"
          aria-labelledby="tab-design"
          hidden={tab !== 'design'}
          className="tab-panel"
        >
          <DesignPanel data={data} updateData={updateData} tr={tr} onResetDesign={onResetDesign} />
        </div>

        <div
          role="tabpanel"
          id="panel-json"
          aria-labelledby="tab-json"
          hidden={tab !== 'json'}
          className="tab-panel"
        >
          <JsonPanel data={data} uiLocale={uiLocale} tr={tr} onApply={onApply} onToast={onToast} />
        </div>
      </div>

      <footer className="sidebar__footer">
        <a
          className="sidebar__guide"
          href={`${import.meta.env.BASE_URL}guia.html`}
          target="_blank"
          rel="noreferrer"
        >
          <BookOpen size={14} aria-hidden />
          {tr('footerGuide')}
        </a>
        <details>
          <summary>
            <ShieldCheck size={14} aria-hidden />
            {tr('footerPrivacy')}
          </summary>
          <p>{tr('footerPrivacyText')}</p>
        </details>
      </footer>
    </aside>
  );
}
