const business = {
  email: 'info@paratoolz.com',
  vat: '12733240019',
  phone: '+39 3933318624',
  owner: 'Emanuele Paratore',
};

const translations = {
  it: {
    mission: 'Tecnologia a servizio delle persone.',
    description: 'Costruiamo strumenti software che ti semplificano la vita o che te la fanno godere di più.',
    language: 'Lingua', theme: 'Tema scuro',
    email: 'Email', vat: 'P. IVA', phone: 'Telefono', owner: 'Titolare', missing: 'Da inserire',
  },
  en: {
    mission: 'Technology that serves people.',
    description: 'We build software tools that make life easier or help you enjoy it more.',
    language: 'Language', theme: 'Dark mode',
    email: 'Email', vat: 'VAT number', phone: 'Phone', owner: 'Owner', missing: 'To be added',
  },
  es: {
    mission: 'Tecnología al servicio de las personas.',
    description: 'Creamos herramientas de software que te simplifican la vida o te ayudan a disfrutarla más.',
    language: 'Idioma', theme: 'Modo oscuro',
    email: 'Correo electrónico', vat: 'N.º de IVA', phone: 'Teléfono', owner: 'Titular', missing: 'Por añadir',
  },
  fr: {
    mission: 'La technologie au service des personnes.',
    description: 'Nous créons des outils logiciels qui te simplifient la vie ou t’aident à en profiter davantage.',
    language: 'Langue', theme: 'Mode sombre',
    email: 'E-mail', vat: 'N° de TVA', phone: 'Téléphone', owner: 'Titulaire', missing: 'À renseigner',
  },
  de: {
    mission: 'Technologie im Dienst der Menschen.',
    description: 'Wir entwickeln Software-Tools, die dir das Leben leichter machen oder dir helfen, es mehr zu genießen.',
    language: 'Sprache', theme: 'Dunkler Modus',
    email: 'E-Mail', vat: 'USt-IdNr.', phone: 'Telefon', owner: 'Inhaber', missing: 'Wird ergänzt',
  },
  zh: {
    mission: '科技为人服务。',
    description: '我们打造实用的软件工具，让你的生活更轻松，或让你更享受生活。',
    language: '语言', theme: '深色模式',
    email: '电子邮箱', vat: '增值税号', phone: '电话', owner: '经营者', missing: '待填写',
  },
  ja: {
    mission: '人のためのテクノロジー。',
    description: '暮らしをもっと楽にしたり、もっと楽しくしたりするソフトウェアツールをつくります。',
    language: '言語', theme: 'ダークモード',
    email: 'メール', vat: 'VAT登録番号', phone: '電話番号', owner: '事業主', missing: '未記入',
  },
};

const root = document.documentElement;
const languageSelect = document.querySelector('#language');
const themeButton = document.querySelector('#theme');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

function readPreference(key) {
  try {
    return localStorage.getItem(`paratoolz.${key}`);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(`paratoolz.${key}`, value);
  } catch {
    // The controls still work for this visit when storage is unavailable.
  }
}

function browserLanguage() {
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
  return preferences
    .map(tag => tag?.toLowerCase().split('-')[0])
    .find(code => Object.hasOwn(translations, code)) ?? 'it';
}

function renderLanguage(code) {
  const copy = translations[code];
  root.lang = code === 'zh' ? 'zh-Hans' : code;
  languageSelect.value = code;

  for (const element of document.querySelectorAll('[data-copy]')) {
    element.textContent = copy[element.dataset.copy];
  }

  for (const [field, value] of Object.entries(business)) {
    const element = document.querySelector(`#business-${field}`);
    if (!value) {
      element.setAttribute('aria-label', copy.missing);
    }
  }

  themeButton.setAttribute('aria-label', copy.theme);
  themeButton.title = copy.theme;
  document.querySelector('meta[name="description"]').content = `${copy.mission} ${copy.description}`;
}

for (const [field, value] of Object.entries(business)) {
  if (!value) continue;

  const element = document.querySelector(`#business-${field}`);
  element.removeAttribute('aria-label');
  element.textContent = value;
}

const savedLanguage = readPreference('language');
renderLanguage(Object.hasOwn(translations, savedLanguage) ? savedLanguage : browserLanguage());

const savedTheme = readPreference('theme');
let chosenTheme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null;

function syncTheme() {
  const theme = chosenTheme ?? (systemTheme.matches ? 'dark' : 'light');
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
}
syncTheme();

languageSelect.addEventListener('change', () => {
  renderLanguage(languageSelect.value);
  savePreference('language', languageSelect.value);
});

themeButton.addEventListener('click', () => {
  chosenTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  syncTheme();
  savePreference('theme', chosenTheme);
});

systemTheme.addEventListener('change', syncTheme);
document.querySelector('.preferences').hidden = false;
