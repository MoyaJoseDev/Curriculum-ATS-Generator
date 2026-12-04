import type { ClipboardEvent, CSSProperties, KeyboardEvent, ReactNode, RefObject } from 'react';
import type { CvData, SectionId } from '@/types';
import { cv } from '@/lib/i18n';
import { sanitizeUrl, visibleSections } from '@/lib/schema';
import { cn } from '@/lib/utils';

type UpdateData = (mutator: (draft: CvData) => void) => void;

interface CvPreviewProps {
  data: CvData;
  editMode: boolean;
  onUpdate: UpdateData;
  cvRef: RefObject<HTMLElement | null>;
}

interface EditableProps {
  value: string;
  onCommit: (value: string) => void;
  editMode: boolean;
  className?: string;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'li';
  placeholder?: string;
  singleLine?: boolean;
}

function Editable({
  value,
  onCommit,
  editMode,
  className,
  as: Tag = 'span',
  placeholder,
  singleLine = true,
}: EditableProps) {
  const handleBlur = (element: HTMLElement) => {
    const next = (element.innerText ?? '').replace(/\u00a0/g, ' ').trim();
    if (next !== value) onCommit(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' && singleLine && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.blur();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.currentTarget.textContent = value;
      event.currentTarget.blur();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLElement>) => {
    event.preventDefault();
    const text = event.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };

  return (
    <Tag
      className={cn(className, editMode && 'is-editable', !value && 'is-empty')}
      contentEditable={editMode}
      suppressContentEditableWarning
      spellCheck={editMode}
      tabIndex={editMode ? 0 : undefined}
      data-placeholder={placeholder}
      aria-label={!value && placeholder ? placeholder : undefined}
      onBlur={(event) => handleBlur(event.currentTarget)}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
    >
      {value}
    </Tag>
  );
}

function hasText(...values: string[]): boolean {
  return values.some((value) => value.trim().length > 0);
}

function displayUrl(value: string): string {
  return value
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}

function contactItems(data: CvData): Array<{ key: string; label: string; href?: string }> {
  const { personalInfo } = data;
  const items: Array<{ key: string; label: string; href?: string }> = [];

  if (personalInfo.phone.trim()) {
    items.push({
      key: 'phone',
      label: personalInfo.phone.trim(),
      href: `tel:${personalInfo.phone.replace(/[^\d+]/g, '')}`,
    });
  }
  if (personalInfo.email.trim()) {
    items.push({ key: 'email', label: personalInfo.email.trim(), href: `mailto:${personalInfo.email.trim()}` });
  }
  if (personalInfo.location.trim()) {
    items.push({ key: 'location', label: personalInfo.location.trim() });
  }
  const linkedin = sanitizeUrl(personalInfo.linkedin);
  if (linkedin) items.push({ key: 'linkedin', label: displayUrl(personalInfo.linkedin.trim()), href: linkedin });
  const website = sanitizeUrl(personalInfo.website);
  if (website) items.push({ key: 'website', label: displayUrl(personalInfo.website.trim()), href: website });

  return items;
}

function ContactList({ data, editMode, onUpdate }: { data: CvData; editMode: boolean; onUpdate: UpdateData }) {
  const items = contactItems(data);
  if (items.length === 0 && !editMode) return null;

  return (
    <ul className="cv-contact">
      {items.map((item) => (
        <li key={item.key} className="cv-contact__item">
          {item.href ? (
            <a href={item.href} target={item.key === 'email' || item.key === 'phone' ? undefined : '_blank'} rel="noreferrer">
              {item.label}
            </a>
          ) : (
            <span>{item.label}</span>
          )}
        </li>
      ))}
      {editMode && items.length === 0 ? (
        <li className="cv-contact__item">
          <Editable
            value=""
            onCommit={(value) => {
              onUpdate((draft) => {
                draft.personalInfo.email = value;
              });
            }}
            editMode={editMode}
            placeholder="email@example.com"
          />
        </li>
      ) : null}
    </ul>
  );
}

function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="cv-section__title">{children}</h2>;
}

function renderSection(section: SectionId, data: CvData, editMode: boolean, onUpdate: UpdateData): ReactNode {
  const lang = data.cvLanguage;

  switch (section) {
    case 'profile': {
      if (!data.profile.trim() && !editMode) return null;
      return (
        <section className="cv-section cv-section--profile" key={section}>
          <SectionHeading>{cv(lang, 'profile')}</SectionHeading>
          <Editable
            as="p"
            className="cv-profile"
            value={data.profile}
            editMode={editMode}
            singleLine={false}
            placeholder={cv(lang, 'profile')}
            onCommit={(value) =>
              onUpdate((draft) => {
                draft.profile = value;
              })
            }
          />
        </section>
      );
    }

    case 'experience': {
      if (data.experience.length === 0) return null;
      return (
        <section className="cv-section" key={section}>
          <SectionHeading>{cv(lang, 'experience')}</SectionHeading>
          {data.experience.map((item, index) => {
            if (!hasText(item.title, item.company, item.location, item.startDate, item.endDate, ...item.achievements) && !editMode) {
              return null;
            }
            return (
              <div className="cv-entry" key={index}>
                <div className="cv-entry__top">
                  <Editable
                    as="h3"
                    className="cv-entry__title"
                    value={item.title}
                    editMode={editMode}
                    placeholder={cv(lang, 'experience')}
                    onCommit={(value) =>
                      onUpdate((draft) => {
                        draft.experience[index].title = value;
                      })
                    }
                  />
                  <Editable
                    className="cv-entry__org"
                    value={item.company}
                    editMode={editMode}
                    placeholder={cv(lang, 'experience')}
                    onCommit={(value) =>
                      onUpdate((draft) => {
                        draft.experience[index].company = value;
                      })
                    }
                  />
                </div>
                <div className="cv-entry__meta">
                  <span className="cv-entry__dates">
                    <Editable
                      value={item.startDate}
                      editMode={editMode}
                      placeholder="—"
                      onCommit={(value) =>
                        onUpdate((draft) => {
                          draft.experience[index].startDate = value;
                        })
                      }
                    />
                    {item.startDate || item.endDate || editMode ? <span className="cv-entry__dash"> – </span> : null}
                    <Editable
                      value={item.endDate}
                      editMode={editMode}
                      placeholder="—"
                      onCommit={(value) =>
                        onUpdate((draft) => {
                          draft.experience[index].endDate = value;
                        })
                      }
                    />
                  </span>
                  {(item.location.trim() || editMode) && (
                    <span className="cv-entry__location">
                      <Editable
                        value={item.location}
                        editMode={editMode}
                        placeholder="—"
                        onCommit={(value) =>
                          onUpdate((draft) => {
                            draft.experience[index].location = value;
                          })
                        }
                      />
                    </span>
                  )}
                </div>
                {item.achievements.length > 0 ? (
                  <ul className="cv-bullets">
                    {item.achievements.map((achievement, achievementIndex) => (
                      <li key={achievementIndex}>
                        <Editable
                          value={achievement}
                          editMode={editMode}
                          singleLine={false}
                          placeholder="—"
                          onCommit={(value) =>
                            onUpdate((draft) => {
                              draft.experience[index].achievements[achievementIndex] = value;
                            })
                          }
                        />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </section>
      );
    }

    case 'education': {
      if (data.education.length === 0) return null;
      return (
        <section className="cv-section" key={section}>
          <SectionHeading>{cv(lang, 'education')}</SectionHeading>
          {data.education.map((item, index) => {
            if (!hasText(item.degree, item.institution, item.location, item.startDate, item.endDate, item.details) && !editMode) {
              return null;
            }
            return (
              <div className="cv-entry" key={index}>
                <div className="cv-entry__top">
                  <Editable
                    as="h3"
                    className="cv-entry__title"
                    value={item.degree}
                    editMode={editMode}
                    placeholder={cv(lang, 'education')}
                    onCommit={(value) =>
                      onUpdate((draft) => {
                        draft.education[index].degree = value;
                      })
                    }
                  />
                  <Editable
                    className="cv-entry__org"
                    value={item.institution}
                    editMode={editMode}
                    placeholder={cv(lang, 'education')}
                    onCommit={(value) =>
                      onUpdate((draft) => {
                        draft.education[index].institution = value;
                      })
                    }
                  />
                </div>
                <div className="cv-entry__meta">
                  <span className="cv-entry__dates">
                    <Editable
                      value={item.startDate}
                      editMode={editMode}
                      placeholder="—"
                      onCommit={(value) =>
                        onUpdate((draft) => {
                          draft.education[index].startDate = value;
                        })
                      }
                    />
                    {item.startDate || item.endDate || editMode ? <span className="cv-entry__dash"> – </span> : null}
                    <Editable
                      value={item.endDate}
                      editMode={editMode}
                      placeholder="—"
                      onCommit={(value) =>
                        onUpdate((draft) => {
                          draft.education[index].endDate = value;
                        })
                      }
                    />
                  </span>
                  {(item.location.trim() || editMode) && (
                    <span className="cv-entry__location">
                      <Editable
                        value={item.location}
                        editMode={editMode}
                        placeholder="—"
                        onCommit={(value) =>
                          onUpdate((draft) => {
                            draft.education[index].location = value;
                          })
                        }
                      />
                    </span>
                  )}
                </div>
                {item.details.trim() ? <p className="cv-entry__details">{item.details}</p> : null}
              </div>
            );
          })}
        </section>
      );
    }

    case 'skills': {
      if (data.skills.length === 0) return null;
      return (
        <section className="cv-section" key={section}>
          <SectionHeading>{cv(lang, 'skills')}</SectionHeading>
          <ul className="cv-skills">
            {data.skills.map((skill, index) => (
              <li key={`${skill}-${index}`}>
                <Editable
                  value={skill}
                  editMode={editMode}
                  placeholder="—"
                  onCommit={(value) =>
                    onUpdate((draft) => {
                      draft.skills[index] = value;
                    })
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      );
    }

    case 'languages': {
      if (data.languages.length === 0) return null;
      return (
        <section className="cv-section" key={section}>
          <SectionHeading>{cv(lang, 'languages')}</SectionHeading>
          <ul className="cv-languages">
            {data.languages.map((item, index) => (
              <li key={index}>
                <Editable
                  value={item.language}
                  editMode={editMode}
                  placeholder="—"
                  onCommit={(value) =>
                    onUpdate((draft) => {
                      draft.languages[index].language = value;
                    })
                  }
                />
                {item.level.trim() ? <span className="cv-languages__level"> ({item.level})</span> : null}
              </li>
            ))}
          </ul>
        </section>
      );
    }

    case 'certifications': {
      if (data.certifications.length === 0) return null;
      return (
        <section className="cv-section" key={section}>
          <SectionHeading>{cv(lang, 'certifications')}</SectionHeading>
          <ul className="cv-certifications">
            {data.certifications.map((item, index) => (
              <li key={index}>
                <Editable
                  value={item.name}
                  editMode={editMode}
                  placeholder="—"
                  onCommit={(value) =>
                    onUpdate((draft) => {
                      draft.certifications[index].name = value;
                    })
                  }
                />
                {item.issuer.trim() ? <span className="cv-muted"> — {item.issuer}</span> : null}
                {item.date.trim() ? <span className="cv-muted"> ({item.date})</span> : null}
              </li>
            ))}
          </ul>
        </section>
      );
    }

    case 'projects': {
      if (data.projects.length === 0) return null;
      return (
        <section className="cv-section" key={section}>
          <SectionHeading>{cv(lang, 'projects')}</SectionHeading>
          {data.projects.map((item, index) => (
            <div className="cv-project" key={index}>
              <Editable
                as="h3"
                className="cv-project__name"
                value={item.name}
                editMode={editMode}
                placeholder={cv(lang, 'projects')}
                onCommit={(value) =>
                  onUpdate((draft) => {
                    draft.projects[index].name = value;
                  })
                }
              />
              {item.description.trim() ? (
                <p className="cv-project__description">
                  <Editable
                    value={item.description}
                    editMode={editMode}
                    singleLine={false}
                    placeholder="—"
                    onCommit={(value) =>
                      onUpdate((draft) => {
                        draft.projects[index].description = value;
                      })
                    }
                  />
                </p>
              ) : null}
              {item.technologies.length > 0 ? (
                <p className="cv-project__tech">{item.technologies.join(' · ')}</p>
              ) : null}
              {sanitizeUrl(item.url) ? (
                <p className="cv-project__link">
                  <a href={sanitizeUrl(item.url)} target="_blank" rel="noreferrer">
                    {displayUrl(item.url)}
                  </a>
                </p>
              ) : null}
            </div>
          ))}
        </section>
      );
    }

    default:
      return null;
  }
}

export function CvPreview({ data, editMode, onUpdate, cvRef }: CvPreviewProps) {
  const style = {
    '--cv-accent': data.design.accent,
    '--cv-scale': String(data.design.fontScale),
  } as CSSProperties;

  const { personalInfo } = data;
  const orderedSections = visibleSections(data);

  return (
    <article
      ref={cvRef}
      className={cn('cv', `cv--${data.design.template}`)}
      data-density={data.design.density}
      style={style}
      lang={data.cvLanguage}
      aria-label={personalInfo.fullName || 'Curriculum Vitae'}
    >
      <header className="cv-head">
        <Editable
          as="h1"
          className="cv-name"
          value={personalInfo.fullName}
          editMode={editMode}
          placeholder={cv(data.cvLanguage, 'namePlaceholder')}
          onCommit={(value) =>
            onUpdate((draft) => {
              draft.personalInfo.fullName = value;
            })
          }
        />
        <Editable
          as="p"
          className="cv-role"
          value={personalInfo.jobTitle}
          editMode={editMode}
          placeholder={cv(data.cvLanguage, 'rolePlaceholder')}
          onCommit={(value) =>
            onUpdate((draft) => {
              draft.personalInfo.jobTitle = value;
            })
          }
        />
        <ContactList data={data} editMode={editMode} onUpdate={onUpdate} />
      </header>

      {orderedSections.map((section) => renderSection(section, data, editMode, onUpdate))}
    </article>
  );
}
