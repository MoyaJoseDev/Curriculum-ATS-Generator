// ========================================
// INTERNATIONALIZATION (i18n)
// translations are loaded from i18n.js
// ========================================

let currentLang = 'es';

function t(key) {
  return translations[currentLang][key] || translations['es'][key];
}

// ========================================
// SAMPLE DATA (Multi-language)
// ========================================
const sampleData = {
  es: {
    personalInfo: {
      fullName: "Marcos García López",
      phone: "+34 612 345 678",
      email: "marcos.garcia@email.com",
      linkedin: "linkedin.com/in/marcosgarcia",
      website: "marcosgarcia.dev",
      location: "Madrid, España"
    },
    profile: "Desarrollador fullstack con 5 años de experiencia en diseño y desarrollo de aplicaciones web escalables. Especializado en arquitecturas modernas y metodologías ágiles. Apasionado por el código limpio y la experiencia de usuario.",
    experience: [
      {
        title: "Desarrollador Fullstack Senior",
        company: "Tech Corp Solutions",
        location: "Madrid",
        startDate: "Marzo 2022",
        endDate: "Presente",
        achievements: [
          "Lideré equipo de 5 desarrolladores en migración de monolito a microservicios",
          "Implementé sistema de autenticación OAuth2 reduciendo incidentes de seguridad en 40%",
          "Diseñé API REST que procesa +100K requests/día con 99.9% uptime"
        ]
      },
      {
        title: "Desarrollador Frontend",
        company: "Digital Agency SPA",
        location: "Barcelona",
        startDate: "Septiembre 2019",
        endDate: "Febrero 2022",
        achievements: [
          "Desarrollé componentes reutilizables con React y TypeScript",
          "Optimicé performance logrando Lighthouse score de 95+ en todos los proyectos",
          "Mentoricé a 3 desarrolladores junior en buenas prácticas"
        ]
      }
    ],
    education: [
      {
        degree: "Ingeniería Informática",
        institution: "Universidad Complutense de Madrid",
        year: "2012 - 2018"
      }
    ],
    skills: [
      "JavaScript", "TypeScript", "Python", "React", "Node.js",
      "PostgreSQL", "Docker", "AWS", "Git", "Scrum"
    ],
    languages: [
      { language: "Español", level: "Nativo" },
      { language: "Inglés", level: "Avanzado (C1)" }
    ],
    certifications: [
      "AWS Certified Developer - Associate",
      "Professional Scrum Master I"
    ],
    projects: [
      {
        name: "Open Source Dashboard",
        description: "Dashboard de métricas open source con 500+ stars en GitHub"
      }
    ]
  },
  en: {
    personalInfo: {
      fullName: "Marcos García López",
      phone: "+34 612 345 678",
      email: "marcos.garcia@email.com",
      linkedin: "linkedin.com/in/marcosgarcia",
      website: "marcosgarcia.dev",
      location: "Madrid, Spain"
    },
    profile: "Fullstack developer with 5 years of experience designing and building scalable web applications. Specialized in modern architectures and agile methodologies. Passionate about clean code and user experience.",
    experience: [
      {
        title: "Senior Fullstack Developer",
        company: "Tech Corp Solutions",
        location: "Madrid",
        startDate: "March 2022",
        endDate: "Present",
        achievements: [
          "Led team of 5 developers in monolith to microservices migration",
          "Implemented OAuth2 authentication system reducing security incidents by 40%",
          "Designed REST API processing 100K+ requests/day with 99.9% uptime"
        ]
      },
      {
        title: "Frontend Developer",
        company: "Digital Agency SPA",
        location: "Barcelona",
        startDate: "September 2019",
        endDate: "February 2022",
        achievements: [
          "Built reusable components with React and TypeScript",
          "Optimized performance achieving 95+ Lighthouse score across all projects",
          "Mentored 3 junior developers in best practices"
        ]
      }
    ],
    education: [
      {
        degree: "Computer Science Engineering",
        institution: "Complutense University of Madrid",
        year: "2012 - 2018"
      }
    ],
    skills: [
      "JavaScript", "TypeScript", "Python", "React", "Node.js",
      "PostgreSQL", "Docker", "AWS", "Git", "Scrum"
    ],
    languages: [
      { language: "Spanish", level: "Native" },
      { language: "English", level: "Advanced (C1)" }
    ],
    certifications: [
      "AWS Certified Developer - Associate",
      "Professional Scrum Master I"
    ],
    projects: [
      {
        name: "Open Source Dashboard",
        description: "Open source metrics dashboard with 500+ GitHub stars"
      }
    ]
  },
  pt: {
    personalInfo: {
      fullName: "Marcos García López",
      phone: "+34 612 345 678",
      email: "marcos.garcia@email.com",
      linkedin: "linkedin.com/in/marcosgarcia",
      website: "marcosgarcia.dev",
      location: "Madrid, Espanha"
    },
    profile: "Desenvolvedor fullstack com 5 anos de experiência em design e desenvolvimento de aplicações web escaláveis. Especializado em arquiteturas modernas e metodologias ágeis. Apaixonado por código limpo e experiência do usuário.",
    experience: [
      {
        title: "Desenvolvedor Fullstack Sênior",
        company: "Tech Corp Solutions",
        location: "Madrid",
        startDate: "Março 2022",
        endDate: "Presente",
        achievements: [
          "Liderei equipe de 5 desenvolvedores na migração de monólito para microsserviços",
          "Implementei sistema de autenticação OAuth2 reduzindo incidentes de segurança em 40%",
          "Projetei API REST que processa +100K requests/dia com 99.9% uptime"
        ]
      },
      {
        title: "Desenvolvedor Frontend",
        company: "Digital Agency SPA",
        location: "Barcelona",
        startDate: "Setembro 2019",
        endDate: "Fevereiro 2022",
        achievements: [
          "Desenvolvi componentes reutilizáveis com React e TypeScript",
          "Otimizei performance atingindo Lighthouse score de 95+ em todos os projetos",
          "Mentorei 3 desenvolvedores juniores em boas práticas"
        ]
      }
    ],
    education: [
      {
        degree: "Engenharia Informática",
        institution: "Universidade Complutense de Madrid",
        year: "2012 - 2018"
      }
    ],
    skills: [
      "JavaScript", "TypeScript", "Python", "React", "Node.js",
      "PostgreSQL", "Docker", "AWS", "Git", "Scrum"
    ],
    languages: [
      { language: "Espanhol", level: "Nativo" },
      { language: "Inglês", level: "Avançado (C1)" }
    ],
    certifications: [
      "AWS Certified Developer - Associate",
      "Professional Scrum Master I"
    ],
    projects: [
      {
        name: "Open Source Dashboard",
        description: "Dashboard de métricas open source com 500+ stars no GitHub"
      }
    ]
  }
};

// ========================================
// APP STATE
// ========================================
let currentData = null;
let activeStyle = 'professional';

const config = {
  sections: {
    profile: true,
    experience: true,
    education: true,
    skills: true,
    languages: false,
    certifications: false,
    projects: false
  },
  style: 'professional'
};

// ========================================
// LANGUAGE SELECTOR
// ========================================
const langToggle = document.getElementById('lang-toggle');
const langDropdown = document.getElementById('lang-dropdown');
const langOptions = document.querySelectorAll('.lang-option');

langToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  langDropdown.classList.toggle('active');
});

document.addEventListener('click', () => {
  langDropdown.classList.remove('active');
});

langOptions.forEach(option => {
  option.addEventListener('click', () => {
    const lang = option.dataset.lang;
    setLanguage(lang);
    langDropdown.classList.remove('active');
  });
});

function setLanguage(lang) {
  currentLang = lang;

  const flags = { es: '\u{1F1EA}\u{1F1F8}', en: '\u{1F1FA}\u{1F1F8}', pt: '\u{1F1E7}\u{1F1F7}' };
  const names = { es: 'Español', en: 'English', pt: 'Português' };

  document.getElementById('current-flag').textContent = flags[lang];
  document.getElementById('current-lang-name').textContent = names[lang];

  langOptions.forEach(opt => {
    opt.classList.toggle('active', opt.dataset.lang === lang);
  });

  document.documentElement.lang = lang;
  updateInterfaceTexts();
  renderCVPreview();
}

function updateInterfaceTexts() {
  document.getElementById('app-name').textContent = t('appName');
  document.getElementById('sections-title').textContent = t('sectionsTitle');
  document.getElementById('label-profile').textContent = t('labelProfile');
  document.getElementById('label-experience').textContent = t('labelExperience');
  document.getElementById('label-education').textContent = t('labelEducation');
  document.getElementById('label-skills').textContent = t('labelSkills');
  document.getElementById('label-languages').textContent = t('labelLanguages');
  document.getElementById('label-certifications').textContent = t('labelCertifications');
  document.getElementById('label-projects').textContent = t('labelProjects');
  document.getElementById('style-title').textContent = t('styleTitle');
  document.getElementById('label-professional').textContent = t('labelProfessional');
  document.getElementById('label-modern').textContent = t('labelModern');
  document.getElementById('label-classic').textContent = t('labelClassic');
  document.getElementById('yourcv-title').textContent = t('yourCVTitle');
  document.getElementById('btn-render-text').textContent = t('btnRender');
  document.getElementById('btn-copy-text').textContent = t('btnCopy');
  document.getElementById('btn-download-text').textContent = t('btnDownload');

  // Footer
  document.getElementById('footer-tagline').textContent = t('footerTagline');
  document.getElementById('footer-privacy-title').textContent = t('footerPrivacyTitle');
  document.getElementById('footer-privacy-text').textContent = t('footerPrivacyText');
  document.getElementById('footer-terms-title').textContent = t('footerTermsTitle');
  document.getElementById('footer-terms-text').textContent = t('footerTermsText');
  document.getElementById('footer-terms-acceptable').textContent = t('footerTermsAcceptable');
  document.getElementById('footer-terms-acceptable-text').textContent = t('footerTermsAcceptableText');
  document.getElementById('footer-terms-data').textContent = t('footerTermsData');
  document.getElementById('footer-terms-data-text').textContent = t('footerTermsDataText');
  document.getElementById('footer-terms-liability').textContent = t('footerTermsLiability');
  document.getElementById('footer-terms-liability-text').textContent = t('footerTermsLiabilityText');
  document.getElementById('footer-copyright').textContent = t('footerCopyright');
  document.getElementById('footer-by').textContent = t('footerBy');
  document.getElementById('footer-powered-by').textContent = t('footerPoweredBy');
}

// ========================================
// SECTION CHECKBOXES
// ========================================
const sectionCheckboxes = {
  profile: document.getElementById('section-profile'),
  experience: document.getElementById('section-experience'),
  education: document.getElementById('section-education'),
  skills: document.getElementById('section-skills'),
  languages: document.getElementById('section-languages'),
  certifications: document.getElementById('section-certifications'),
  projects: document.getElementById('section-projects')
};

Object.keys(sectionCheckboxes).forEach(section => {
  sectionCheckboxes[section].addEventListener('change', (e) => {
    config.sections[section] = e.target.checked;
    renderCVPreview();
  });
});

// ========================================
// STYLE RADIO BUTTONS
// ========================================
const styleRadios = document.querySelectorAll('input[name="cv-style"]');

styleRadios.forEach(radio => {
  radio.addEventListener('change', (e) => {
    config.style = e.target.value;
    activeStyle = e.target.value;
    renderCVPreview();
  });
});

// ========================================
// RENDER FROM JSON INPUT
// ========================================
function renderFromJSON() {
  const jsonInput = document.getElementById('json-input');
  const errorEl = document.getElementById('json-error');
  const jsonStr = jsonInput.value.trim();

  errorEl.classList.remove('visible');
  errorEl.textContent = '';

  if (!jsonStr) {
    errorEl.textContent = t('jsonError');
    errorEl.classList.add('visible');
    return;
  }

  try {
    const parsed = JSON.parse(jsonStr);

    if (!parsed.personalInfo) {
      errorEl.textContent = t('jsonError');
      errorEl.classList.add('visible');
      return;
    }

    currentData = normalizeData(parsed);
    renderCVPreview();
    showToast(t('renderSuccess'));
  } catch (err) {
    errorEl.textContent = t('jsonError');
    errorEl.classList.add('visible');
  }
}

function normalizeData(raw) {
  return {
    personalInfo: {
      fullName: raw.personalInfo?.fullName || "",
      phone: raw.personalInfo?.phone || "",
      email: raw.personalInfo?.email || "",
      linkedin: raw.personalInfo?.linkedin || "",
      website: raw.personalInfo?.website || "",
      location: raw.personalInfo?.location || ""
    },
    profile: raw.profile || "",
    experience: Array.isArray(raw.experience) ? raw.experience.map(exp => ({
      title: exp.title || "",
      company: exp.company || "",
      location: exp.location || "",
      startDate: exp.startDate || "",
      endDate: exp.endDate || "",
      achievements: Array.isArray(exp.achievements) ? exp.achievements : []
    })) : [],
    education: Array.isArray(raw.education) ? raw.education.map(edu => ({
      degree: edu.degree || "",
      institution: edu.institution || "",
      year: edu.year || ""
    })) : [],
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    languages: Array.isArray(raw.languages) ? raw.languages : [],
    certifications: Array.isArray(raw.certifications) ? raw.certifications : [],
    projects: Array.isArray(raw.projects) ? raw.projects.map(proj => ({
      name: proj.name || "",
      description: proj.description || ""
    })) : []
  };
}

// ========================================
// CV RENDERING
// ========================================
function renderCVPreview() {
  const data = currentData || sampleData[currentLang];
  const cv = document.getElementById('cv-preview');
  const sections = config.sections;

  cv.className = `cv cv--style-${config.style}`;

  let html = '';

  // Header
  html += `
    <header class="cv-header">
      <h1 contenteditable="true" data-field="personalInfo.fullName">${data.personalInfo.fullName}</h1>
      <div class="cv-contact">
        <span contenteditable="true" data-field="personalInfo.phone">${data.personalInfo.phone}</span>
        <span class="separator">·</span>
        <span contenteditable="true" data-field="personalInfo.email">${data.personalInfo.email}</span>
        <span class="separator">·</span>
        <span contenteditable="true" data-field="personalInfo.linkedin">${data.personalInfo.linkedin}</span>
        ${data.personalInfo.website ? `
          <span class="separator">·</span>
          <span contenteditable="true" data-field="personalInfo.website">${data.personalInfo.website}</span>
        ` : ''}
      </div>
    </header>
  `;

  // Profile
  if (sections.profile && data.profile) {
    html += `
      <section class="cv-section">
        <h2>${t('cvProfile')}</h2>
        <p contenteditable="true" data-field="profile">${data.profile}</p>
      </section>
    `;
  }

  // Experience
  if (sections.experience && data.experience && data.experience.length > 0) {
    html += `
      <section class="cv-section">
        <h2>${t('cvExperience')}</h2>
        ${data.experience.map((exp, i) => `
          <div class="cv-entry">
            <div class="cv-entry-header">
              <h3 contenteditable="true" data-field="experience[${i}].title">${exp.title}</h3>
              <span class="cv-entry-company" contenteditable="true" data-field="experience[${i}].company">${exp.company}</span>
            </div>
            <time class="cv-entry-date">
              <span contenteditable="true" data-field="experience[${i}].startDate">${exp.startDate}</span> - 
              <span contenteditable="true" data-field="experience[${i}].endDate">${exp.endDate}</span>
            </time>
            <span class="cv-entry-location" contenteditable="true" data-field="experience[${i}].location">${exp.location}</span>
            ${exp.achievements && exp.achievements.length > 0 ? `
              <ul class="cv-entry-list">
                ${exp.achievements.map((a, j) => `
                  <li contenteditable="true" data-field="experience[${i}].achievements[${j}]">${a}</li>
                `).join('')}
              </ul>
            ` : ''}
          </div>
        `).join('')}
      </section>
    `;
  }

  // Education
  if (sections.education && data.education && data.education.length > 0) {
    html += `
      <section class="cv-section">
        <h2>${t('cvEducation')}</h2>
        ${data.education.map((edu, i) => `
          <div class="cv-entry">
            <div class="cv-entry-header">
              <h3 contenteditable="true" data-field="education[${i}].degree">${edu.degree}</h3>
              <span class="cv-entry-company" contenteditable="true" data-field="education[${i}].institution">${edu.institution}</span>
            </div>
            <time class="cv-entry-date" contenteditable="true" data-field="education[${i}].year">${edu.year}</time>
          </div>
        `).join('')}
      </section>
    `;
  }

  // Skills
  if (sections.skills && data.skills && data.skills.length > 0) {
    html += `
      <section class="cv-section">
        <h2>${t('cvSkills')}</h2>
        <ul class="cv-skills">
          ${data.skills.map((skill, i) => `
            <li contenteditable="true" data-field="skills[${i}]">${skill}</li>
          `).join('')}
        </ul>
      </section>
    `;
  }

  // Languages
  if (sections.languages && data.languages && data.languages.length > 0) {
    html += `
      <section class="cv-section">
        <h2>${t('cvLanguages')}</h2>
        <ul class="cv-languages">
          ${data.languages.map((lang, i) => `
            <li>
              <span contenteditable="true" data-field="languages[${i}].language">${lang.language}</span> 
              <span class="lang-level" contenteditable="true" data-field="languages[${i}].level">(${lang.level})</span>
            </li>
          `).join('')}
        </ul>
      </section>
    `;
  }

  // Certifications
  if (sections.certifications && data.certifications && data.certifications.length > 0) {
    html += `
      <section class="cv-section">
        <h2>${t('cvCertifications')}</h2>
        <ul class="cv-certifications">
          ${data.certifications.map((cert, i) => `
            <li contenteditable="true" data-field="certifications[${i}]">${cert}</li>
          `).join('')}
        </ul>
      </section>
    `;
  }

  // Projects
  if (sections.projects && data.projects && data.projects.length > 0) {
    html += `
      <section class="cv-section">
        <h2>${t('cvProjects')}</h2>
        <div class="cv-projects">
          ${data.projects.map((proj, i) => `
            <div class="cv-project">
              <span class="cv-project-name" contenteditable="true" data-field="projects[${i}].name">${proj.name}</span>
              <span class="cv-project-desc"> - <span contenteditable="true" data-field="projects[${i}].description">${proj.description}</span></span>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  cv.innerHTML = html;
  attachEditListeners();
}

// ========================================
// CONTENTEDITABLE SYNC
// ========================================
function attachEditListeners() {
  const cv = document.getElementById('cv-preview');
  const editables = cv.querySelectorAll('[contenteditable="true"]');

  editables.forEach(el => {
    el.addEventListener('blur', () => {
      syncFieldToData(el);
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        el.blur();
      }
    });
  });
}

function syncFieldToData(el) {
  const field = el.getAttribute('data-field');
  if (!field || !currentData) return;

  const value = el.textContent.trim();
  setNestedValue(currentData, field, value);
}

function setNestedValue(obj, path, value) {
  const parts = path.replace(/\[(\d+)\]/g, '.$1').split('.');
  let current = obj;

  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    const nextKey = parts[i + 1];
    const nextIsNum = /^\d+$/.test(nextKey);

    if (!current[key]) {
      current[key] = nextIsNum ? [] : {};
    }
    current = current[key];
  }

  const lastKey = parts[parts.length - 1];
  current[lastKey] = value;
}

// ========================================
// COPY JSON FORMAT
// ========================================
function copyJSONFormat() {
  const schema = {
    personalInfo: {
      fullName: "",
      phone: "",
      email: "",
      linkedin: "",
      website: "",
      location: ""
    },
    profile: "",
    experience: [
      {
        title: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        achievements: ["", ""]
      }
    ],
    education: [
      {
        degree: "",
        institution: "",
        year: ""
      }
    ],
    skills: ["", ""],
    languages: [
      {
        language: "",
        level: ""
      }
    ],
    certifications: ["", ""],
    projects: [
      {
        name: "",
        description: ""
      }
    ]
  };

  const jsonString = JSON.stringify(schema, null, 2);

  navigator.clipboard.writeText(jsonString).then(() => {
    showToast(t('copiedSuccess'));

    const btn = document.getElementById('btn-copy');
    const btnText = document.getElementById('btn-copy-text');
    const originalText = btnText.textContent;

    btn.classList.add('copied');
    btnText.textContent = t('copiedSuccess');

    setTimeout(() => {
      btn.classList.remove('copied');
      btnText.textContent = originalText;
    }, 2000);
  }).catch(() => {
    showToast('Error al copiar');
  });
}

// ========================================
// DOWNLOAD PDF
// ========================================
async function downloadPDF() {
  const cvElement = document.getElementById('cv-preview');
  const a4Container = document.querySelector('.a4-container');
  const previewPanel = document.querySelector('.preview-panel');

  const tempEditables = cvElement.querySelectorAll('[contenteditable="true"]');
  tempEditables.forEach(el => el.removeAttribute('contenteditable'));

  const prevContainerStyle = a4Container.style.cssText;
  const prevPreviewStyle = previewPanel.style.cssText;
  const prevCvMinHeight = cvElement.style.minHeight;

  a4Container.style.transform = 'none';
  a4Container.style.boxShadow = 'none';
  a4Container.style.borderRadius = '0';
  a4Container.style.margin = '0';
  a4Container.style.width = '210mm';
  a4Container.style.minHeight = 'auto';
  cvElement.style.minHeight = 'auto';
  previewPanel.style.padding = '0';
  previewPanel.style.overflow = 'visible';
  previewPanel.style.height = 'auto';

  const opt = {
    margin: 0,
    filename: 'cv-ats.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      letterRendering: true,
      logging: false
    },
    jsPDF: {
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait'
    }
  };

  try {
    await html2pdf().set(opt).from(cvElement).save();
  } catch (err) {
    console.error('PDF generation failed:', err);
    window.print();
  } finally {
    a4Container.style.cssText = prevContainerStyle;
    previewPanel.style.cssText = prevPreviewStyle;
    cvElement.style.minHeight = prevCvMinHeight;
    tempEditables.forEach(el => el.setAttribute('contenteditable', 'true'));
  }
}

// ========================================
// TOAST NOTIFICATION
// ========================================
let toastTimeout;

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  currentData = JSON.parse(JSON.stringify(sampleData[currentLang]));
  renderCVPreview();
});
