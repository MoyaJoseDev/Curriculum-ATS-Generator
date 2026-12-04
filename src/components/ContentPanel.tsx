import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  BriefcaseBusiness,
  ChevronDown,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
  Languages,
  Plus,
  Trash2,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';
import type { CvData, SectionId } from '@/types';
import type { UiKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Badge, Button, IconButton, TextAreaField, TextField } from './ui';

type UpdateData = (mutator: (draft: CvData) => void) => void;
type Translate = (key: UiKey, vars?: Record<string, string | number>) => string;

interface ContentPanelProps {
  data: CvData;
  updateData: UpdateData;
  tr: Translate;
  isExample: boolean;
  onStartBlank: () => void;
}

function moveInArray<T>(items: T[], from: number, to: number): void {
  if (to < 0 || to >= items.length || from === to) return;
  const [item] = items.splice(from, 1);
  items.splice(to, 0, item);
}

function SectionCard({
  icon,
  title,
  count,
  hidden,
  onToggleHidden,
  tr,
  defaultOpen = false,
  children,
}: {
  icon: ReactNode;
  title: string;
  count?: number;
  hidden?: boolean;
  onToggleHidden?: () => void;
  tr: Translate;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className={cn('section-card', hidden && 'is-hidden')}>
      <div className="section-card__head">
        <button
          type="button"
          className="section-card__toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="section-card__icon" aria-hidden>
            {icon}
          </span>
          <span className="section-card__title">{title}</span>
          {typeof count === 'number' && count > 0 ? <Badge>{count}</Badge> : null}
          {hidden ? <Badge tone="warning">{tr('hidden')}</Badge> : null}
          <ChevronDown size={16} className={cn('section-card__chevron', open && 'is-open')} aria-hidden />
        </button>
        {onToggleHidden ? (
          <IconButton
            label={hidden ? tr('show') : tr('hide')}
            onClick={onToggleHidden}
            className="section-card__visibility"
          >
            {hidden ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
          </IconButton>
        ) : null}
      </div>
      {open ? <div className="section-card__body">{children}</div> : null}
    </section>
  );
}

function EntryCard({
  index,
  total,
  label,
  onMove,
  onDelete,
  tr,
  children,
}: {
  index: number;
  total: number;
  label: string;
  onMove: (direction: -1 | 1) => void;
  onDelete: () => void;
  tr: Translate;
  children: ReactNode;
}) {
  return (
    <div className="entry-card">
      <div className="entry-card__head">
        <span className="entry-card__label">
          {label} {index + 1}
        </span>
        <div className="entry-card__actions">
          <IconButton label={tr('moveUp')} onClick={() => onMove(-1)} disabled={index === 0}>
            <ArrowUp size={15} aria-hidden />
          </IconButton>
          <IconButton label={tr('moveDown')} onClick={() => onMove(1)} disabled={index === total - 1}>
            <ArrowDown size={15} aria-hidden />
          </IconButton>
          <IconButton label={tr('delete')} variant="danger" onClick={onDelete}>
            <Trash2 size={15} aria-hidden />
          </IconButton>
        </div>
      </div>
      <div className="entry-card__body">{children}</div>
    </div>
  );
}

function ChipsInput({
  values,
  onChange,
  placeholder,
  addLabel,
  removeLabel,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  addLabel: string;
  removeLabel: string;
}) {
  const [draft, setDraft] = useState('');

  const push = (raw: string) => {
    const candidates = raw
      .split(/[,;\n]/)
      .map((value) => value.trim())
      .filter(Boolean);
    if (candidates.length === 0) return;
    const next = [...values];
    for (const candidate of candidates) {
      if (!next.some((value) => value.toLowerCase() === candidate.toLowerCase())) next.push(candidate);
    }
    onChange(next);
    setDraft('');
  };

  return (
    <div className="chips-input">
      <div className="chips">
        {values.map((value, index) => (
          <span className="chip" key={`${value}-${index}`}>
            {value}
            <button
              type="button"
              className="chip__remove"
              aria-label={`${removeLabel}: ${value}`}
              onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}
            >
              <X size={12} aria-hidden />
            </button>
          </span>
        ))}
      </div>
      <div className="chips-input__row">
        <input
          className="input"
          value={draft}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              event.preventDefault();
              push(draft);
            }
            if (event.key === 'Backspace' && !draft && values.length > 0) {
              onChange(values.slice(0, -1));
            }
          }}
          onPaste={(event) => {
            const text = event.clipboardData.getData('text/plain');
            if (/[,;\n]/.test(text)) {
              event.preventDefault();
              push(text);
            }
          }}
          onBlur={() => push(draft)}
        />
        <Button size="sm" variant="ghost" onClick={() => push(draft)} aria-label={addLabel}>
          <Plus size={15} aria-hidden />
        </Button>
      </div>
    </div>
  );
}

export function ContentPanel({ data, updateData, tr, isExample, onStartBlank }: ContentPanelProps) {
  const toggleHidden = (section: SectionId) => {
    updateData((draft) => {
      if (draft.hiddenSections.includes(section)) {
        draft.hiddenSections = draft.hiddenSections.filter((value) => value !== section);
      } else {
        draft.hiddenSections.push(section);
      }
    });
  };

  const unhide = (draft: CvData, section: SectionId) => {
    draft.hiddenSections = draft.hiddenSections.filter((value) => value !== section);
  };

  return (
    <div className="panel-stack">
      {isExample ? (
        <div className="example-banner">
          <div>
            <p className="example-banner__title">{tr('exampleBanner')}</p>
            <p className="example-banner__text">{tr('exampleBannerCta')}</p>
          </div>
          <div className="example-banner__actions">
            <Button size="sm" variant="primary" onClick={onStartBlank}>
              {tr('startBlank')}
            </Button>
          </div>
        </div>
      ) : null}

      <SectionCard
        icon={<UserRound size={16} />}
        title={tr('personalInfo')}
        tr={tr}
        defaultOpen
      >
        <div className="form-grid">
          <TextField
            label={tr('fullName')}
            value={data.personalInfo.fullName}
            onValueChange={(value) =>
              updateData((draft) => {
                draft.personalInfo.fullName = value;
              })
            }
            autoComplete="name"
            placeholder="Ana Pérez"
          />
          <TextField
            label={tr('jobTitle')}
            value={data.personalInfo.jobTitle}
            onValueChange={(value) =>
              updateData((draft) => {
                draft.personalInfo.jobTitle = value;
              })
            }
            autoComplete="organization-title"
            placeholder="Backend Engineer"
          />
          <TextField
            label={tr('email')}
            value={data.personalInfo.email}
            onValueChange={(value) =>
              updateData((draft) => {
                draft.personalInfo.email = value;
              })
            }
            type="email"
            autoComplete="email"
            placeholder="ana@example.com"
          />
          <TextField
            label={tr('phone')}
            value={data.personalInfo.phone}
            onValueChange={(value) =>
              updateData((draft) => {
                draft.personalInfo.phone = value;
              })
            }
            type="tel"
            autoComplete="tel"
            placeholder="+34 600 000 000"
          />
          <TextField
            label={tr('location')}
            value={data.personalInfo.location}
            onValueChange={(value) =>
              updateData((draft) => {
                draft.personalInfo.location = value;
              })
            }
            autoComplete="address-level2"
            placeholder="Madrid, España"
          />
          <TextField
            label={tr('linkedin')}
            value={data.personalInfo.linkedin}
            onValueChange={(value) =>
              updateData((draft) => {
                draft.personalInfo.linkedin = value;
              })
            }
            placeholder="linkedin.com/in/anaperez"
          />
          <TextField
            label={tr('website')}
            value={data.personalInfo.website}
            onValueChange={(value) =>
              updateData((draft) => {
                draft.personalInfo.website = value;
              })
            }
            placeholder="anaperez.dev"
            fieldClassName="field--wide"
          />
        </div>
      </SectionCard>

      <SectionCard icon={<AlignLeft size={16} />} title={tr('profile')} tr={tr} defaultOpen>
        <TextAreaField
          label={tr('profile')}
          value={data.profile}
          onValueChange={(value) =>
            updateData((draft) => {
              draft.profile = value;
            })
          }
          rows={5}
          hint={tr('profileHint')}
          placeholder={tr('profilePlaceholder')}
        />
      </SectionCard>

      <SectionCard
        icon={<BriefcaseBusiness size={16} />}
        title={tr('experience')}
        count={data.experience.length}
        hidden={data.hiddenSections.includes('experience')}
        onToggleHidden={() => toggleHidden('experience')}
        tr={tr}
        defaultOpen
      >
        <div className="entry-list">
          {data.experience.map((item, index) => (
            <EntryCard
              key={index}
              index={index}
              total={data.experience.length}
              label={tr('experience')}
              tr={tr}
              onMove={(direction) =>
                updateData((draft) => {
                  moveInArray(draft.experience, index, index + direction);
                })
              }
              onDelete={() =>
                updateData((draft) => {
                  draft.experience.splice(index, 1);
                })
              }
            >
              <div className="form-grid">
                <TextField
                  label={tr('jobTitle')}
                  value={item.title}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.experience[index].title = value;
                    })
                  }
                />
                <TextField
                  label={tr('company')}
                  value={item.company}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.experience[index].company = value;
                    })
                  }
                />
                <TextField
                  label={tr('location')}
                  value={item.location}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.experience[index].location = value;
                    })
                  }
                />
                <div className="field-row">
                  <TextField
                    label={tr('startDate')}
                    value={item.startDate}
                    onValueChange={(value) =>
                      updateData((draft) => {
                        draft.experience[index].startDate = value;
                      })
                    }
                    placeholder="2022"
                  />
                  <TextField
                    label={tr('endDate')}
                    value={item.endDate}
                    onValueChange={(value) =>
                      updateData((draft) => {
                        draft.experience[index].endDate = value;
                      })
                    }
                    placeholder={tr('present')}
                  />
                </div>
              </div>

              <div className="subfield">
                <span className="subfield__label">{tr('achievements')}</span>
                <div className="entry-list entry-list--tight">
                  {item.achievements.map((achievement, achievementIndex) => (
                    <div className="achievement-row" key={achievementIndex}>
                      <textarea
                        className="input textarea"
                        rows={2}
                        value={achievement}
                        aria-label={`${tr('achievements')} ${achievementIndex + 1}`}
                        onChange={(event) =>
                          updateData((draft) => {
                            draft.experience[index].achievements[achievementIndex] = event.target.value;
                          })
                        }
                      />
                      <IconButton
                        label={tr('delete')}
                        variant="danger"
                        onClick={() =>
                          updateData((draft) => {
                            draft.experience[index].achievements.splice(achievementIndex, 1);
                          })
                        }
                      >
                        <Trash2 size={15} aria-hidden />
                      </IconButton>
                    </div>
                  ))}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    updateData((draft) => {
                      draft.experience[index].achievements.push('');
                    })
                  }
                >
                  <Plus size={15} aria-hidden />
                  {tr('addAchievement')}
                </Button>
              </div>
            </EntryCard>
          ))}
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            updateData((draft) => {
              unhide(draft, 'experience');
              draft.experience.push({
                title: '',
                company: '',
                location: '',
                startDate: '',
                endDate: '',
                achievements: [''],
              });
            })
          }
        >
          <Plus size={16} aria-hidden />
          {tr('addExperience')}
        </Button>
      </SectionCard>

      <SectionCard
        icon={<GraduationCap size={16} />}
        title={tr('education')}
        count={data.education.length}
        hidden={data.hiddenSections.includes('education')}
        onToggleHidden={() => toggleHidden('education')}
        tr={tr}
      >
        <div className="entry-list">
          {data.education.map((item, index) => (
            <EntryCard
              key={index}
              index={index}
              total={data.education.length}
              label={tr('education')}
              tr={tr}
              onMove={(direction) =>
                updateData((draft) => {
                  moveInArray(draft.education, index, index + direction);
                })
              }
              onDelete={() =>
                updateData((draft) => {
                  draft.education.splice(index, 1);
                })
              }
            >
              <div className="form-grid">
                <TextField
                  label={tr('degree')}
                  value={item.degree}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.education[index].degree = value;
                    })
                  }
                />
                <TextField
                  label={tr('institution')}
                  value={item.institution}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.education[index].institution = value;
                    })
                  }
                />
                <TextField
                  label={tr('location')}
                  value={item.location}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.education[index].location = value;
                    })
                  }
                />
                <div className="field-row">
                  <TextField
                    label={tr('startDate')}
                    value={item.startDate}
                    onValueChange={(value) =>
                      updateData((draft) => {
                        draft.education[index].startDate = value;
                      })
                    }
                  />
                  <TextField
                    label={tr('endDate')}
                    value={item.endDate}
                    onValueChange={(value) =>
                      updateData((draft) => {
                        draft.education[index].endDate = value;
                      })
                    }
                  />
                </div>
              </div>
              <TextField
                label={tr('description')}
                value={item.details}
                onValueChange={(value) =>
                  updateData((draft) => {
                    draft.education[index].details = value;
                  })
                }
                fieldClassName="field--wide"
              />
            </EntryCard>
          ))}
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            updateData((draft) => {
              unhide(draft, 'education');
              draft.education.push({
                degree: '',
                institution: '',
                location: '',
                startDate: '',
                endDate: '',
                details: '',
              });
            })
          }
        >
          <Plus size={16} aria-hidden />
          {tr('addEducation')}
        </Button>
      </SectionCard>

      <SectionCard
        icon={<Wrench size={16} />}
        title={tr('skills')}
        count={data.skills.length}
        hidden={data.hiddenSections.includes('skills')}
        onToggleHidden={() => toggleHidden('skills')}
        tr={tr}
      >
        <ChipsInput
          values={data.skills}
          onChange={(next) =>
            updateData((draft) => {
              draft.skills = next;
              if (next.length > 0) unhide(draft, 'skills');
            })
          }
          placeholder={tr('skillPlaceholder')}
          addLabel={tr('add')}
          removeLabel={tr('remove')}
        />
      </SectionCard>

      <SectionCard
        icon={<Languages size={16} />}
        title={tr('languages')}
        count={data.languages.length}
        hidden={data.hiddenSections.includes('languages')}
        onToggleHidden={() => toggleHidden('languages')}
        tr={tr}
      >
        <div className="entry-list">
          {data.languages.map((item, index) => (
            <div className="inline-row" key={index}>
              <TextField
                label={tr('languages')}
                value={item.language}
                onValueChange={(value) =>
                  updateData((draft) => {
                    draft.languages[index].language = value;
                  })
                }
              />
              <TextField
                label={tr('level')}
                value={item.level}
                onValueChange={(value) =>
                  updateData((draft) => {
                    draft.languages[index].level = value;
                  })
                }
                placeholder="C1"
              />
              <IconButton
                label={tr('delete')}
                variant="danger"
                onClick={() =>
                  updateData((draft) => {
                    draft.languages.splice(index, 1);
                  })
                }
              >
                <Trash2 size={15} aria-hidden />
              </IconButton>
            </div>
          ))}
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            updateData((draft) => {
              unhide(draft, 'languages');
              draft.languages.push({ language: '', level: '' });
            })
          }
        >
          <Plus size={16} aria-hidden />
          {tr('addLanguage')}
        </Button>
      </SectionCard>

      <SectionCard
        icon={<BadgeCheck size={16} />}
        title={tr('certifications')}
        count={data.certifications.length}
        hidden={data.hiddenSections.includes('certifications')}
        onToggleHidden={() => toggleHidden('certifications')}
        tr={tr}
      >
        <div className="entry-list">
          {data.certifications.map((item, index) => (
            <div className="entry-card" key={index}>
              <div className="form-grid">
                <TextField
                  label={tr('certifications')}
                  value={item.name}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.certifications[index].name = value;
                    })
                  }
                />
                <TextField
                  label={tr('issuer')}
                  value={item.issuer}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.certifications[index].issuer = value;
                    })
                  }
                />
                <TextField
                  label={tr('date')}
                  value={item.date}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.certifications[index].date = value;
                    })
                  }
                />
                <TextField
                  label={tr('url')}
                  value={item.url}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.certifications[index].url = value;
                    })
                  }
                />
              </div>
              <div className="entry-card__footer">
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() =>
                    updateData((draft) => {
                      draft.certifications.splice(index, 1);
                    })
                  }
                >
                  <Trash2 size={15} aria-hidden />
                  {tr('delete')}
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            updateData((draft) => {
              unhide(draft, 'certifications');
              draft.certifications.push({ name: '', issuer: '', date: '', url: '' });
            })
          }
        >
          <Plus size={16} aria-hidden />
          {tr('addCertification')}
        </Button>
      </SectionCard>

      <SectionCard
        icon={<FolderGit2 size={16} />}
        title={tr('projects')}
        count={data.projects.length}
        hidden={data.hiddenSections.includes('projects')}
        onToggleHidden={() => toggleHidden('projects')}
        tr={tr}
      >
        <div className="entry-list">
          {data.projects.map((item, index) => (
            <EntryCard
              key={index}
              index={index}
              total={data.projects.length}
              label={tr('projects')}
              tr={tr}
              onMove={(direction) =>
                updateData((draft) => {
                  moveInArray(draft.projects, index, index + direction);
                })
              }
              onDelete={() =>
                updateData((draft) => {
                  draft.projects.splice(index, 1);
                })
              }
            >
              <div className="form-grid">
                <TextField
                  label={tr('projects')}
                  value={item.name}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.projects[index].name = value;
                    })
                  }
                />
                <TextField
                  label={tr('url')}
                  value={item.url}
                  onValueChange={(value) =>
                    updateData((draft) => {
                      draft.projects[index].url = value;
                    })
                  }
                />
              </div>
              <TextAreaField
                label={tr('description')}
                value={item.description}
                onValueChange={(value) =>
                  updateData((draft) => {
                    draft.projects[index].description = value;
                  })
                }
                rows={2}
              />
              <div className="subfield">
                <span className="subfield__label">{tr('technologies')}</span>
                <ChipsInput
                  values={item.technologies}
                  onChange={(next) =>
                    updateData((draft) => {
                      draft.projects[index].technologies = next;
                    })
                  }
                  placeholder={tr('technologies')}
                  addLabel={tr('add')}
                  removeLabel={tr('remove')}
                />
              </div>
            </EntryCard>
          ))}
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            updateData((draft) => {
              unhide(draft, 'projects');
              draft.projects.push({ name: '', description: '', url: '', technologies: [] });
            })
          }
        >
          <Plus size={16} aria-hidden />
          {tr('addProject')}
        </Button>
      </SectionCard>
    </div>
  );
}
