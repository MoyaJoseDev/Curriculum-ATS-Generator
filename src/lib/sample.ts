import type { CvData, Locale } from '../types';
import { createEmptyCv, DEFAULT_DESIGN, SECTION_IDS } from './schema';

/** Persona ficticia usada por el ejemplo. */
export const SAMPLE_NAME = 'Marcos García López';

// Contenido localizado del ejemplo, sin datos de terceros.
type SampleContent = Pick<
  CvData,
  | 'personalInfo'
  | 'profile'
  | 'experience'
  | 'education'
  | 'skills'
  | 'languages'
  | 'certifications'
  | 'projects'
>;

const content: Record<Locale, SampleContent> = {
  es: {
    personalInfo: {
      fullName: SAMPLE_NAME,
      jobTitle: 'Desarrollador Fullstack Senior',
      phone: '+34 612 345 678',
      email: 'marcos.garcia@email.com',
      location: 'Madrid, España',
      linkedin: 'https://linkedin.com/in/marcosgarcia',
      website: 'https://marcosgarcia.dev',
    },
    profile:
      'Desarrollador Fullstack Senior con 5 años de experiencia creando y manteniendo aplicaciones web de alto tráfico. Especializado en arquitecturas modernas, código limpio y experiencias de usuario cuidadas. Disfruto simplificar problemas complejos y dejar el código mejor de lo que lo encontré.',
    experience: [
      {
        title: 'Desarrollador Fullstack Senior',
        company: 'Tech Corp Solutions',
        location: 'Madrid, España',
        startDate: '2022',
        endDate: 'Presente',
        achievements: [
          'Lideré la migración de un monolito a microservicios, reduciendo el tiempo de despliegue un 70 % y las caídas un 45 %.',
          'Optimicé consultas y caché en la API principal, bajando la latencia media de 800 ms a 220 ms.',
          'Impulsé una cultura de pruebas y revisión de código que elevó la cobertura del 35 % al 82 %.',
        ],
      },
      {
        title: 'Desarrollador Fullstack',
        company: 'Digital Agency SPA',
        location: 'Madrid, España',
        startDate: '2019',
        endDate: '2022',
        achievements: [
          'Desarrollé más de 20 sitios y aplicaciones a medida para clientes de retail y turismo, con entregas dentro de plazo en el 95 % de los proyectos.',
          'Implementé un sistema de componentes reutilizables que redujo el tiempo de maquetación un 40 %.',
          'Automaticé el despliegue con integración continua, pasando de publicar una vez al mes a varias veces por semana.',
        ],
      },
    ],
    education: [
      {
        degree: 'Grado en Ingeniería Informática',
        institution: 'Universidad Complutense de Madrid',
        location: 'Madrid, España',
        startDate: '2012',
        endDate: '2018',
        details:
          'Especialidad en Ingeniería del Software. Trabajo de fin de grado sobre optimización de aplicaciones web progresivas.',
      },
      {
        degree: 'Máster en Ingeniería del Software',
        institution: 'Universidad Politécnica de Madrid',
        location: 'Madrid, España',
        startDate: '2018',
        endDate: '2020',
        details: 'Formación en arquitecturas distribuidas y calidad de software.',
      },
    ],
    skills: [
      'TypeScript',
      'JavaScript',
      'React',
      'Node.js',
      'Next.js',
      'PostgreSQL',
      'Docker',
      'AWS',
      'GraphQL',
      'Pruebas (Vitest, Playwright)',
      'CI/CD',
      'Git',
    ],
    languages: [
      { language: 'Español', level: 'Nativo' },
      { language: 'Inglés', level: 'C1' },
    ],
    certifications: [
      {
        name: 'AWS Certified Developer – Associate',
        issuer: 'Amazon Web Services',
        date: '2023',
        url: 'https://www.credly.com/badges/aws-developer-associate',
      },
      {
        name: 'Scrum Professional Certificate',
        issuer: 'Scrum Alliance',
        date: '2021',
        url: 'https://www.scrumalliance.org/certifications/scrum-professional',
      },
    ],
    projects: [
      {
        name: 'Panel de analítica en tiempo real',
        description:
          'Aplicación interna para visualizar métricas de producto en vivo, con filtros por segmento y exportación a CSV.',
        url: 'https://marcosgarcia.dev/proyectos/panel-analitica',
        technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
      },
      {
        name: 'Asistente de presupuestos',
        description:
          'Herramienta que genera presupuestos a partir de una conversación y valida los importes antes de enviarlos al cliente.',
        url: 'https://marcosgarcia.dev/proyectos/asistente-presupuestos',
        technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'Docker'],
      },
    ],
  },

  en: {
    personalInfo: {
      fullName: SAMPLE_NAME,
      jobTitle: 'Senior Fullstack Developer',
      phone: '+34 612 345 678',
      email: 'marcos.garcia@email.com',
      location: 'Madrid, Spain',
      linkedin: 'https://linkedin.com/in/marcosgarcia',
      website: 'https://marcosgarcia.dev',
    },
    profile:
      'Senior Fullstack Developer with 5 years of experience building and maintaining high-traffic web applications. Specialized in modern architectures, clean code and thoughtful user experiences. I enjoy simplifying complex problems and leaving code better than I found it.',
    experience: [
      {
        title: 'Senior Fullstack Developer',
        company: 'Tech Corp Solutions',
        location: 'Madrid, Spain',
        startDate: '2022',
        endDate: 'Present',
        achievements: [
          'Led the migration from a monolith to microservices, cutting deployment time by 70% and outages by 45%.',
          'Optimized queries and caching in the main API, reducing average latency from 800 ms to 220 ms.',
          'Promoted a testing and code review culture that raised coverage from 35% to 82%.',
        ],
      },
      {
        title: 'Fullstack Developer',
        company: 'Digital Agency SPA',
        location: 'Madrid, Spain',
        startDate: '2019',
        endDate: '2022',
        achievements: [
          'Built over 20 custom websites and applications for retail and travel clients, delivering 95% of projects on time.',
          'Implemented a reusable component system that reduced layout time by 40%.',
          'Automated deployments with continuous integration, going from one release a month to several per week.',
        ],
      },
    ],
    education: [
      {
        degree: 'BSc in Computer Science',
        institution: 'Complutense University of Madrid',
        location: 'Madrid, Spain',
        startDate: '2012',
        endDate: '2018',
        details:
          'Specialization in software engineering. Final project on optimizing progressive web applications.',
      },
      {
        degree: "Master's in Software Engineering",
        institution: 'Polytechnic University of Madrid',
        location: 'Madrid, Spain',
        startDate: '2018',
        endDate: '2020',
        details: 'Coursework in distributed architectures and software quality.',
      },
    ],
    skills: [
      'TypeScript',
      'JavaScript',
      'React',
      'Node.js',
      'Next.js',
      'PostgreSQL',
      'Docker',
      'AWS',
      'GraphQL',
      'Testing (Vitest, Playwright)',
      'CI/CD',
      'Git',
    ],
    languages: [
      { language: 'Spanish', level: 'Native' },
      { language: 'English', level: 'C1' },
    ],
    certifications: [
      {
        name: 'AWS Certified Developer – Associate',
        issuer: 'Amazon Web Services',
        date: '2023',
        url: 'https://www.credly.com/badges/aws-developer-associate',
      },
      {
        name: 'Scrum Professional Certificate',
        issuer: 'Scrum Alliance',
        date: '2021',
        url: 'https://www.scrumalliance.org/certifications/scrum-professional',
      },
    ],
    projects: [
      {
        name: 'Real-time analytics dashboard',
        description:
          'Internal application for viewing live product metrics, with segment filters and CSV export.',
        url: 'https://marcosgarcia.dev/projects/analytics-dashboard',
        technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
      },
      {
        name: 'Quote assistant',
        description:
          'Tool that drafts quotes from a conversation and validates the amounts before sending them to the client.',
        url: 'https://marcosgarcia.dev/projects/quote-assistant',
        technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'Docker'],
      },
    ],
  },

  pt: {
    personalInfo: {
      fullName: SAMPLE_NAME,
      jobTitle: 'Desenvolvedor Fullstack Sênior',
      phone: '+34 612 345 678',
      email: 'marcos.garcia@email.com',
      location: 'Madri, Espanha',
      linkedin: 'https://linkedin.com/in/marcosgarcia',
      website: 'https://marcosgarcia.dev',
    },
    profile:
      'Desenvolvedor Fullstack Sênior com 5 anos de experiência criando e mantendo aplicações web de alto tráfego. Especializado em arquiteturas modernas, código limpo e experiências de usuário bem cuidadas. Gosto de simplificar problemas complexos e de deixar o código melhor do que o encontrei.',
    experience: [
      {
        title: 'Desenvolvedor Fullstack Sênior',
        company: 'Tech Corp Solutions',
        location: 'Madri, Espanha',
        startDate: '2022',
        endDate: 'Presente',
        achievements: [
          'Liderei a migração de um monolito para microsserviços, reduzindo o tempo de implantação em 70% e as quedas em 45%.',
          'Otimizei consultas e cache na API principal, baixando a latência média de 800 ms para 220 ms.',
          'Promovi uma cultura de testes e revisão de código que elevou a cobertura de 35% para 82%.',
        ],
      },
      {
        title: 'Desenvolvedor Fullstack',
        company: 'Digital Agency SPA',
        location: 'Madri, Espanha',
        startDate: '2019',
        endDate: '2022',
        achievements: [
          'Desenvolvi mais de 20 sites e aplicações sob medida para clientes de varejo e turismo, com entregas dentro do prazo em 95% dos projetos.',
          'Implementei um sistema de componentes reutilizáveis que reduziu o tempo de montagem de telas em 40%.',
          'Automatizei a implantação com integração contínua, passando de uma publicação por mês para várias por semana.',
        ],
      },
    ],
    education: [
      {
        degree: 'Bacharelado em Ciência da Computação',
        institution: 'Universidade Complutense de Madri',
        location: 'Madri, Espanha',
        startDate: '2012',
        endDate: '2018',
        details:
          'Ênfase em engenharia de software. Trabalho de conclusão sobre otimização de aplicações web progressivas.',
      },
      {
        degree: 'Mestrado em Engenharia de Software',
        institution: 'Universidade Politécnica de Madri',
        location: 'Madri, Espanha',
        startDate: '2018',
        endDate: '2020',
        details: 'Formação em arquiteturas distribuídas e qualidade de software.',
      },
    ],
    skills: [
      'TypeScript',
      'JavaScript',
      'React',
      'Node.js',
      'Next.js',
      'PostgreSQL',
      'Docker',
      'AWS',
      'GraphQL',
      'Testes (Vitest, Playwright)',
      'CI/CD',
      'Git',
    ],
    languages: [
      { language: 'Espanhol', level: 'Nativo' },
      { language: 'Inglês', level: 'C1' },
    ],
    certifications: [
      {
        name: 'AWS Certified Developer – Associate',
        issuer: 'Amazon Web Services',
        date: '2023',
        url: 'https://www.credly.com/badges/aws-developer-associate',
      },
      {
        name: 'Certificado Profissional Scrum',
        issuer: 'Scrum Alliance',
        date: '2021',
        url: 'https://www.scrumalliance.org/certifications/scrum-professional',
      },
    ],
    projects: [
      {
        name: 'Painel de análise em tempo real',
        description:
          'Aplicação interna para visualizar métricas de produto ao vivo, com filtros por segmento e exportação para CSV.',
        url: 'https://marcosgarcia.dev/projetos/painel-analitico',
        technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
      },
      {
        name: 'Assistente de orçamentos',
        description:
          'Ferramenta que gera orçamentos a partir de uma conversa e valida os valores antes de enviá-los ao cliente.',
        url: 'https://marcosgarcia.dev/projetos/assistente-orcamentos',
        technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'Docker'],
      },
    ],
  },
};

/**
 * Devuelve un CV de ejemplo completo y localizado.
 * Clona el contenido para que cada llamada reciba objetos independientes.
 */
export function createSampleCv(locale: Locale): CvData {
  const base = createEmptyCv(locale);
  const sample = content[locale];

  return {
    ...base,
    ...sample,
    personalInfo: { ...sample.personalInfo },
    experience: sample.experience.map((item) => ({
      ...item,
      achievements: [...item.achievements],
    })),
    education: sample.education.map((item) => ({ ...item })),
    skills: [...sample.skills],
    languages: sample.languages.map((item) => ({ ...item })),
    certifications: sample.certifications.map((item) => ({ ...item })),
    projects: sample.projects.map((item) => ({
      ...item,
      technologies: [...item.technologies],
    })),
    sectionOrder: [...SECTION_IDS],
    hiddenSections: [],
    design: { ...DEFAULT_DESIGN },
    cvLanguage: locale,
    schemaVersion: 2,
    extra: {},
  };
}
