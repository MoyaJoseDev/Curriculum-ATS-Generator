export type Locale = 'es' | 'en' | 'pt';

export type SectionId =
  | 'profile'
  | 'experience'
  | 'education'
  | 'skills'
  | 'languages'
  | 'certifications'
  | 'projects';

export type TemplateId = 'professional' | 'modern' | 'classic';

export type Density = 'compact' | 'normal' | 'relaxed';

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  phone: string;
  email: string;
  location: string;
  linkedin: string;
  website: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  achievements: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  details: string;
}

export interface LanguageItem {
  language: string;
  level: string;
}

export interface CertificationItem {
  name: string;
  issuer: string;
  date: string;
  url: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  url: string;
  technologies: string[];
}

export interface DesignSettings {
  template: TemplateId;
  accent: string;
  density: Density;
  /** Escala tipográfica del CV. 1 = 100 %. */
  fontScale: number;
}

export interface CvData {
  schemaVersion: 2;
  cvLanguage: Locale;
  personalInfo: PersonalInfo;
  profile: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  languages: LanguageItem[];
  certifications: CertificationItem[];
  projects: ProjectItem[];
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
  design: DesignSettings;
  /** Campos desconocidos que se conservan para que el round-trip no pierda datos. */
  extra: Record<string, unknown>;
}

export type IssueKind = 'coerced' | 'unknown' | 'default';

export interface CvIssue {
  path: string;
  message: string;
  line?: number;
  column?: number;
  kind?: IssueKind;
}

export interface ParseResult {
  ok: boolean;
  data: CvData | null;
  errors: CvIssue[];
  warnings: CvIssue[];
}
