import type { CSSProperties } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, RotateCcw, ShieldCheck } from 'lucide-react';
import type { CvData, Locale, SectionId, TemplateId } from '@/types';
import type { UiKey } from '@/lib/i18n';
import { LOCALES } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Badge, Button, IconButton, Segmented, SelectField } from './ui';

type UpdateData = (mutator: (draft: CvData) => void) => void;
type Translate = (key: UiKey, vars?: Record<string, string | number>) => string;

interface DesignPanelProps {
  data: CvData;
  updateData: UpdateData;
  tr: Translate;
  onResetDesign: () => void;
}

const TEMPLATES: Array<{ id: TemplateId; label: UiKey; description: UiKey }> = [
  { id: 'professional', label: 'templateProfessional', description: 'templateProfessionalDesc' },
  { id: 'modern', label: 'templateModern', description: 'templateModernDesc' },
  { id: 'classic', label: 'templateClassic', description: 'templateClassicDesc' },
];

const ACCENTS = ['#2F6F62', '#1D4ED8', '#0E7490', '#B45309', '#9F1239', '#374151'];

const SECTION_LABELS: Record<SectionId, UiKey> = {
  profile: 'profile',
  experience: 'experience',
  education: 'education',
  skills: 'skills',
  languages: 'languages',
  certifications: 'certifications',
  projects: 'projects',
};

const LOCALE_LABELS: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
  pt: 'Português',
};

export function DesignPanel({ data, updateData, tr, onResetDesign }: DesignPanelProps) {
  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= data.sectionOrder.length) return;
    updateData((draft) => {
      const [section] = draft.sectionOrder.splice(index, 1);
      draft.sectionOrder.splice(target, 0, section);
    });
  };

  const toggleHidden = (section: SectionId) => {
    updateData((draft) => {
      if (draft.hiddenSections.includes(section)) {
        draft.hiddenSections = draft.hiddenSections.filter((value) => value !== section);
      } else {
        draft.hiddenSections.push(section);
      }
    });
  };

  return (
    <div className="panel-stack">
      <section className="design-block">
        <h2 className="panel-heading">{tr('template')}</h2>
        <div className="template-grid">
          {TEMPLATES.map((template) => {
            const selected = data.design.template === template.id;
            return (
              <button
                key={template.id}
                type="button"
                className={cn('template-card', selected && 'is-selected')}
                aria-pressed={selected}
                onClick={() =>
                  updateData((draft) => {
                    draft.design.template = template.id;
                  })
                }
              >
                <span
                  className={cn('template-mini', `template-mini--${template.id}`)}
                  style={{ '--mini-accent': data.design.accent } as CSSProperties}
                  aria-hidden
                >
                  <span className="template-mini__name" />
                  <span className="template-mini__line template-mini__line--short" />
                  <span className="template-mini__rule" />
                  <span className="template-mini__line" />
                  <span className="template-mini__line" />
                  <span className="template-mini__line template-mini__line--short" />
                </span>
                <span className="template-card__copy">
                  <span className="template-card__name">{tr(template.label)}</span>
                  <span className="template-card__description">{tr(template.description)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="design-block">
        <h2 className="panel-heading">{tr('accent')}</h2>
        <div className="accent-row">
          {ACCENTS.map((accent) => (
            <button
              key={accent}
              type="button"
              className={cn('accent-swatch', data.design.accent.toLowerCase() === accent.toLowerCase() && 'is-selected')}
              style={{ '--swatch': accent } as CSSProperties}
              aria-label={`${tr('accent')} ${accent}`}
              aria-pressed={data.design.accent.toLowerCase() === accent.toLowerCase()}
              onClick={() =>
                updateData((draft) => {
                  draft.design.accent = accent;
                })
              }
            />
          ))}
          <label className="color-picker" title={tr('customColor')}>
            <input
              type="color"
              value={data.design.accent}
              aria-label={tr('customColor')}
              onChange={(event) =>
                updateData((draft) => {
                  draft.design.accent = event.target.value;
                })
              }
            />
            <span>{tr('customColor')}</span>
          </label>
        </div>
      </section>

      <section className="design-block">
        <h2 className="panel-heading">{tr('density')}</h2>
        <Segmented
          value={data.design.density}
          onChange={(value) =>
            updateData((draft) => {
              draft.design.density = value;
            })
          }
          label={tr('density')}
          options={[
            { value: 'compact', label: tr('densityCompact') },
            { value: 'normal', label: tr('densityNormal') },
            { value: 'relaxed', label: tr('densityRelaxed') },
          ]}
        />
        <div className="scale-field">
          <label className="field__label" htmlFor="font-scale">
            {tr('fontScale')} — <span>{Math.round(data.design.fontScale * 100)}%</span>
          </label>
          <input
            id="font-scale"
            type="range"
            min="0.85"
            max="1.2"
            step="0.01"
            value={data.design.fontScale}
            onChange={(event) =>
              updateData((draft) => {
                draft.design.fontScale = Number(event.target.value);
              })
            }
          />
        </div>
      </section>

      <section className="design-block">
        <h2 className="panel-heading">{tr('sectionOrder')}</h2>
        <ul className="order-list">
          {data.sectionOrder.map((section, index) => {
            const hidden = data.hiddenSections.includes(section);
            return (
              <li key={section} className={cn('order-item', hidden && 'is-hidden')}>
                <span className="order-item__label">{tr(SECTION_LABELS[section])}</span>
                <div className="order-item__actions">
                  <IconButton
                    label={hidden ? tr('show') : tr('hide')}
                    onClick={() => toggleHidden(section)}
                    className="order-item__eye"
                  >
                    {hidden ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
                  </IconButton>
                  <IconButton label={tr('moveUp')} onClick={() => moveSection(index, -1)} disabled={index === 0}>
                    <ArrowUp size={15} aria-hidden />
                  </IconButton>
                  <IconButton
                    label={tr('moveDown')}
                    onClick={() => moveSection(index, 1)}
                    disabled={index === data.sectionOrder.length - 1}
                  >
                    <ArrowDown size={15} aria-hidden />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="design-block">
        <SelectField
          label={tr('cvLanguage')}
          value={data.cvLanguage}
          onValueChange={(value) =>
            updateData((draft) => {
              draft.cvLanguage = value as Locale;
            })
          }
          options={LOCALES.map((locale) => ({ value: locale, label: LOCALE_LABELS[locale] }))}
        />
      </section>

      <section className="ats-note">
        <div className="ats-note__icon" aria-hidden>
          <ShieldCheck size={18} />
        </div>
        <div>
          <p className="ats-note__title">
            {tr('atsCheck')} <Badge tone="success">{tr('atsSafe')}</Badge>
          </p>
          <p className="ats-note__text">{tr('atsCheckText')}</p>
        </div>
      </section>

      <Button variant="ghost" onClick={onResetDesign} className="design-reset">
        <RotateCcw size={15} aria-hidden />
        {tr('resetDesign')}
      </Button>
    </div>
  );
}
