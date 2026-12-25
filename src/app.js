// Set by tools/build.py (<meta name="app-version">); shown in the footer and in the downloaded report.
const APP_VERSION = (document.querySelector('meta[name="app-version"]') || {}).content || '';
const APP_BUILD = (document.querySelector('meta[name="app-build"]') || {}).content || '';

const fertNames = {
    generic:        { ru: 'Удобрение', uk: 'Добриво', en: 'Fertilizer', fr: 'Engrais', de: 'Dünger', es: 'Fertilizante' },
    calciumNitrate: { ru: 'Кальциевая селитра (техническая / YaraLiva)', uk: 'Кальцієва селітра (технічна / YaraLiva)', en: 'Calcium nitrate', fr: 'Nitrate de calcium', de: 'Calciumnitrat', es: 'Nitrato de calcio' },
    yaraCalcinit:   { ru: 'YaraLiva Calcinit (N 15.5%, CaO 26.3%)', uk: 'YaraLiva Calcinit (N 15.5%, CaO 26.3%)', en: 'YaraLiva Calcinit (N 15.5%, CaO 26.3%)', fr: 'YaraLiva Calcinit (N 15.5%, CaO 26.3%)', de: 'YaraLiva Calcinit (N 15.5%, CaO 26.3%)', es: 'YaraLiva Calcinit (N 15.5%, CaO 26.3%)' },
    potassiumNitrate:{ ru: 'Калийная селитра (калиевая селитра / Krista K)', uk: 'Калійна селітра (калієва селітра / Krista K)', en: 'Potassium nitrate', fr: 'Nitrate de potassium', de: 'Kaliumnitrat', es: 'Nitrato de potasio' },
    ammoniumNitrate:{ ru: 'Аммиачная селитра (NH4NO3)', uk: 'Аміачна селітра (NH4NO3)', en: 'Ammonium nitrate', fr: 'Nitrate d\'ammonium', de: 'Ammoniumnitrat', es: 'Nitrato de amonio' },
    magnesiumNitrate:{ ru: 'Магниевая селитра (Mg(NO3)2)', uk: 'Магнієва селітра (Mg(NO3)2)', en: 'Magnesium nitrate', fr: 'Nitrate de magnésium', de: 'Magnesiumnitrat', es: 'Nitrato de magnesio' },
    mkp:            { ru: 'Монокалийфосфат / МКФ (KH2PO4)', uk: 'Монокалійфосфат / МКФ (KH2PO4)', en: 'Monopotassium phosphate (MKP)', fr: 'Phosphate monopotassique', de: 'Monokaliumphosphat (MKP)', es: 'Fosfato monopotásico (MKP)' },
    map:            { ru: 'Моноаммонийфосфат / МАФ (NH4H2PO4)', uk: 'Моноамонійфосфат / МАФ (NH4H2PO4)', en: 'Monoammonium phosphate (MAP)', fr: 'Phosphate monoammonique', de: 'Monoammoniumphosphat (MAP)', es: 'Fosfato monoamónico (MAP)' },
    magnesiumSulf:  { ru: 'Сульфат магния (MgSO4 · 7H2O)', uk: 'Сульфат магнію (MgSO4 · 7H2O)', en: 'Magnesium sulfate (Epsom salt)', fr: 'Sulfate de magnésium', de: 'Magnesiumsulfat (Bittersalz)', es: 'Sulfato de magnesio' },
    potassiumSulf:  { ru: 'Сульфат калия (K2SO4)', uk: 'Сульфат калію (K2SO4)', en: 'Potassium sulfate', fr: 'Sulfate de potassium', de: 'Kaliumsulfat', es: 'Sulfato de potasio' },
    superphosphate: { ru: 'Суперфосфат простой / двойной', uk: 'Суперфосфат простий / подвійний', en: 'Superphosphate', fr: 'Superphosphate', de: 'Superphosphat', es: 'Superfosfato' },
    urea:           { ru: 'Мочевина / Карбамид (CO(NH2)2)', uk: 'Сечовина / Карбамід (CO(NH2)2)', en: 'Urea', fr: 'Urée', de: 'Harnstoff', es: 'Urea' },
    kristalonBrown: { ru: 'Kristalon Коричневый (3-11-38)', uk: 'Kristalon Коричневий (3-11-38)', en: 'Kristalon Brown (3-11-38)', fr: 'Kristalon Marron (3-11-38)', de: 'Kristalon Braun (3-11-38)', es: 'Kristalon Marrón (3-11-38)' },
    kristalonRed:   { ru: 'Kristalon Красный (12-12-36)', uk: 'Kristalon Червоний (12-12-36)', en: 'Kristalon Red (12-12-36)', fr: 'Kristalon Rouge (12-12-36)', de: 'Kristalon Rot (12-12-36)', es: 'Kristalon Rojo (12-12-36)' },
    kristalonYellow:{ ru: 'Kristalon Желтый (13-40-13)', uk: 'Kristalon Жовтий (13-40-13)', en: 'Kristalon Yellow (13-40-13)', fr: 'Kristalon Jaune (13-40-13)', de: 'Kristalon Gelb (13-40-13)', es: 'Kristalon Amarillo (13-40-13)' },
    kristalonWhite: { ru: 'Kristalon Белый (15-5-30)', uk: 'Kristalon Білий (15-5-30)', en: 'Kristalon White (15-5-30)', fr: 'Kristalon Blanc (15-5-30)', de: 'Kristalon Weiß (15-5-30)', es: 'Kristalon Blanco (15-5-30)' },
    kristalonSpecial:{ ru: 'Kristalon Особый (18-18-18)', uk: 'Kristalon Особливий (18-18-18)', en: 'Kristalon Special (18-18-18)', fr: 'Kristalon Spécial (18-18-18)', de: 'Kristalon Special (18-18-18)', es: 'Kristalon Especial (18-18-18)' },
    ironChelate:    { ru: 'Хелат железа (Fe-DTPA / Fe-EDTA / Rexolin)', uk: 'Хелат заліза (Fe-DTPA / Fe-EDTA / Rexolin)', en: 'Iron chelate (Fe-DTPA/EDTA)', fr: 'Chelate de fer', de: 'Eisenchelat', es: 'Quelato de hierro' }
};

// Расширенная база удобрений (% содержание элементов)
const FERTILIZERS_DATABASE = {
    calciumNitrate: { nameKey: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19.0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
    yaraCalcinit: { nameKey: "yaraCalcinit", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 18.8, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
    potassiumNitrate: { nameKey: "potassiumNitrate", n: 13.5, no3: 13.5, nh4: 0, p: 0, k: 38.0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.30 },
    ammoniumNitrate: { nameKey: "ammoniumNitrate", n: 34.4, no3: 17.2, nh4: 17.2, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.60 },
    magnesiumNitrate: { nameKey: "magnesiumNitrate", n: 11.0, no3: 11.0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.5, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.85 },
    mkp: { nameKey: "mkp", n: 0, no3: 0, nh4: 0, p: 22.7, k: 28.2, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.70 },
    map: { nameKey: "map", n: 12.0, no3: 0, nh4: 12.0, p: 26.1, k: 0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.85 },
    magnesiumSulf: { nameKey: "magnesiumSulf", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13.0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
    potassiumSulf: { nameKey: "potassiumSulf", n: 0, no3: 0, nh4: 0, p: 0, k: 42.0, ca: 0, mg: 0, s: 18.0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.40 },
    superphosphate: { nameKey: "superphosphate", n: 0, no3: 0, nh4: 0, p: 8.5, k: 0, ca: 14.0, mg: 0, s: 12.0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.60 },
    urea: { nameKey: "urea", n: 46.2, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0 },
    kristalonBrown: { nameKey: "kristalonBrown", n: 3.0, no3: 3.0, nh4: 0, p: 4.8, k: 31.6, ca: 0, mg: 2.4, s: 11.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.25 },
    kristalonRed: { nameKey: "kristalonRed", n: 12.0, no3: 10.1, nh4: 1.9, p: 5.2, k: 29.9, ca: 0, mg: 0.6, s: 1.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.20 },
    kristalonYellow: { nameKey: "kristalonYellow", n: 13.0, no3: 4.4, nh4: 8.6, p: 17.5, k: 10.8, ca: 0, mg: 0, s: 0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.00 },
    kristalonWhite: { nameKey: "kristalonWhite", n: 15.0, no3: 11.3, nh4: 3.7, p: 2.2, k: 24.9, ca: 0, mg: 1.8, s: 2.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.30 },
    kristalonSpecial: { nameKey: "kristalonSpecial", n: 18.0, no3: 4.9, nh4: 3.3, p: 7.9, k: 14.9, ca: 0, mg: 1.8, s: 2.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 0.90 },
    ironChelate: { nameKey: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6.0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
};

let currentLang = 'uk';
let targetUnitMode = 'percent'; // 'percent' (мг/100 мл) or 'mgl' (мг/л)

function t(key, vars) {
    let str = (i18n[currentLang] && i18n[currentLang][key]) ?? i18n.uk[key] ?? key;
    if (vars) {
        Object.keys(vars).forEach(k => { str = str.split('{' + k + '}').join(vars[k]); });
    }
    return str;
}

function localizeFertName(name) {
    const trimmed = String(name ?? '').trim();
    for (const key in fertNames) {
        if (Object.values(fertNames[key]).includes(trimmed)) {
            return fertNames[key][currentLang] || fertNames[key].uk;
        }
    }
    return name;
}

function applyAttrTranslations(root) {
    root.querySelectorAll('[data-i18n-title]').forEach(el => el.setAttribute('title', t(el.getAttribute('data-i18n-title'))));
    root.querySelectorAll('[data-i18n-placeholder]').forEach(el => el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'))));
    root.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))));
    root.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18n[currentLang] && i18n[currentLang][key]) {
            el.innerHTML = i18n[currentLang][key];
        }
    });
}

const langFlags = {
    uk: '<svg class="flag-icon" viewBox="0 0 3 2"><rect width="3" height="1" fill="#005BBB"/><rect y="1" width="3" height="1" fill="#FFD500"/></svg>',
    ru: '<svg class="flag-icon" viewBox="0 0 3 2"><rect width="3" height="1" fill="#fff"/><rect y="1" width="3" height="0.5" fill="#0039A6"/><rect y="1.5" width="3" height="0.5" fill="#D52B1E"/></svg>',
    en: '<svg class="flag-icon" viewBox="0 0 60 30"><rect width="60" height="30" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="4"/><path d="M30,0 V30 M0,15 H60" stroke="#fff" stroke-width="10"/><path d="M30,0 V30 M0,15 H60" stroke="#C8102E" stroke-width="6"/></svg>',
    fr: '<svg class="flag-icon" viewBox="0 0 3 2"><rect width="1" height="2" fill="#002395"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ED2939"/></svg>',
    de: '<svg class="flag-icon" viewBox="0 0 3 2"><rect width="3" height="0.66" fill="#000"/><rect y="0.66" width="3" height="0.66" fill="#D00"/><rect y="1.33" width="3" height="0.67" fill="#FFCE00"/></svg>',
    es: '<svg class="flag-icon" viewBox="0 0 3 2"><rect width="3" height="0.5" fill="#AA151B"/><rect y="0.5" width="3" height="1" fill="#F1BF00"/><rect y="1.5" width="3" height="0.5" fill="#AA151B"/></svg>'
};

const langNames = {
    uk: 'Українська',
    ru: 'Русский',
    en: 'English',
    fr: 'Français',
    de: 'Deutsch',
    es: 'Español'
};

function toggleLangDropdown(event) {
    event.stopPropagation();
    document.getElementById('langDropdown').classList.toggle('open');
}

function selectLang(lang) {
    document.getElementById('langDropdown').classList.remove('open');
    changeLanguage(lang);
}

document.addEventListener('click', () => {
    const dropdown = document.getElementById('langDropdown');
    if (dropdown) dropdown.classList.remove('open');
});

function changeLanguage(lang) {
    if (!i18n[lang]) lang = 'uk';
    currentLang = lang;
    const dict = i18n[lang];

    document.documentElement.lang = lang;
    document.title = dict.pageTitle;
    updateSeoMeta(dict);

    document.getElementById('currentFlag').innerHTML = langFlags[lang];
    document.getElementById('currentLangName').textContent = langNames[lang];

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
            el.innerHTML = dict[key];
        }
    });
    applyAttrTranslations(document);
    updateTargetUnitModeUI();
    const fitNote = document.getElementById('autoFitNote');
    if (fitNote) fitNote.style.display = 'none';

    document.querySelectorAll('#fertilizersBody tr').forEach(row => {
        const inputName = row.querySelector('.input-name');
        if (inputName.dataset.fertKey && fertNames[inputName.dataset.fertKey]) {
            inputName.value = fertNames[inputName.dataset.fertKey][currentLang] || fertNames[inputName.dataset.fertKey].uk;
        } else {
            inputName.value = localizeFertName(inputName.value);
        }
    });

    try {
        localStorage.setItem('hydro_calc_lang', lang);
    } catch(e) {}

    calculateAll();
    // Rebuild the diary table and charts so their empty-state text and dates follow the new locale.
    if (typeof renderLog === 'function') renderLog();
    else if (typeof renderLogSystems === 'function') renderLogSystems();
    if (typeof refreshUpdateTexts === 'function') refreshUpdateTexts();
}

// Fertilizers of a built-in profile, taken from the database; auto-fit finds the rates.
function fertSet(...keys) { return keys.map(key => ({ ...FERTILIZERS_DATABASE[key], key })); }

const presetProfilesData = {
    start_general: {
        targetElements: { n: 9.0, no3: 7.5, nh4: 1.5, p: 2.5, k: 12.0, ca: 8.0, mg: 2.5, s: 5.0, fe: 0.12, mn: 0.02, b: 0.015, zn: 0.015, cu: 0.004, mo: 0.0015 },
        fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonBrown", n: 3, no3: 3, nh4: 0, p: 4.80, k: 31.55, ca: 0, mg: 2.4, s: 11, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.25 },
            { key: "magnesiumSulf",  n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ]
    },
    cucumber_start: {
        targetElements: { n: 11.0, no3: 9.0, nh4: 2.0, p: 3.0, k: 15.0, ca: 9.5, mg: 3.0, s: 6.5, fe: 0.15, mn: 0.025, b: 0.02, zn: 0.015, cu: 0.005, mo: 0.002 },
        fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonBrown", n: 3, no3: 3, nh4: 0, p: 4.80, k: 31.55, ca: 0, mg: 2.4, s: 11, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.25 },
            { key: "magnesiumSulf",  n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ]
    },
    cucumber_fruit: {
        targetElements: { n: 12.4, no3: 11.4, nh4: 1.0, p: 2.9, k: 18.0, ca: 11.4, mg: 3.4, s: 7.0, fe: 0.15, mn: 0.025, b: 0.02, zn: 0.015, cu: 0.005, mo: 0.002 },
        fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonBrown", n: 3, no3: 3, nh4: 0, p: 4.80, k: 31.55, ca: 0, mg: 2.4, s: 11, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.25 },
            { key: "magnesiumNitrate", n: 11, no3: 11, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.5, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.85 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ]
    },
    tomato_start: { targetElements: { n: 10.5, no3: 8.5, nh4: 2.0, p: 3.2, k: 14.0, ca: 9.0, mg: 3.0, s: 6.5, fe: 0.15, mn: 0.025, b: 0.02, zn: 0.015, cu: 0.005, mo: 0.002 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'kristalonRed', 'magnesiumSulf', 'map', 'ironChelate') },
    tomato_fruit: { targetElements: { n: 14.0, no3: 12.5, nh4: 1.5, p: 3.2, k: 23.0, ca: 12.0, mg: 4.0, s: 9.0, fe: 0.20, mn: 0.03, b: 0.025, zn: 0.02, cu: 0.005, mo: 0.002 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'kristalonRed', 'magnesiumSulf', 'potassiumSulf', 'ironChelate') },
    pepper_start: { targetElements: { n: 10.0, no3: 8.5, nh4: 1.5, p: 2.8, k: 13.5, ca: 9.0, mg: 3.0, s: 6.0, fe: 0.15, mn: 0.02, b: 0.018, zn: 0.015, cu: 0.004, mo: 0.0018 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'kristalonRed', 'magnesiumSulf', 'map', 'ironChelate') },
    pepper_fruit: { targetElements: { n: 13.0, no3: 11.5, nh4: 1.5, p: 3.5, k: 20.0, ca: 12.0, mg: 4.0, s: 8.0, fe: 0.18, mn: 0.025, b: 0.02, zn: 0.018, cu: 0.005, mo: 0.002 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'kristalonRed', 'mkp', 'magnesiumSulf', 'ironChelate') },
    strawberry_start: { targetElements: { n: 8.5, no3: 7.5, nh4: 1.0, p: 2.2, k: 11.0, ca: 7.5, mg: 2.2, s: 5.0, fe: 0.12, mn: 0.018, b: 0.012, zn: 0.012, cu: 0.004, mo: 0.0015 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'kristalonRed', 'magnesiumSulf', 'map', 'ironChelate') },
    strawberry_fruit: { targetElements: { n: 11.0, no3: 10.0, nh4: 1.0, p: 2.5, k: 17.0, ca: 9.5, mg: 3.0, s: 7.0, fe: 0.15, mn: 0.02, b: 0.015, zn: 0.015, cu: 0.005, mo: 0.002 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'kristalonRed', 'magnesiumSulf', 'potassiumSulf', 'ironChelate') },
    salad: { targetElements: { n: 9.0, no3: 8.0, nh4: 1.0, p: 2.0, k: 13.0, ca: 8.0, mg: 2.5, s: 5.5, fe: 0.10, mn: 0.015, b: 0.01, zn: 0.01, cu: 0.004, mo: 0.0015 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'kristalonRed', 'magnesiumSulf', 'ironChelate') },
    // greens:start
    herb_basil: { targetElements: { n: 11.7, no3: 10.9, nh4: 0.8, p: 2.4, k: 16.4, ca: 7.0, mg: 1.9, s: 2.9, fe: 0.1, mn: 0.025, b: 0.016, zn: 0.013, cu: 0.005, mo: 0.0024 }, range: { ec: [1.0, 1.6], ph: [5.5, 6.0] }, fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonRed", n: 12.0, no3: 10.1, nh4: 1.9, p: 5.2, k: 29.9, ca: 0, mg: 0.6, s: 1.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.20 },
            { key: "potassiumNitrate", n: 13.5, no3: 13.5, nh4: 0, p: 0, k: 38.0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.30 },
            { key: "mkp", n: 0, no3: 0, nh4: 0, p: 22.7, k: 28.2, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.70 },
            { key: "magnesiumSulf",  n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ] },
    herb_arugula: { targetElements: { n: 15.3, no3: 14.3, nh4: 1.0, p: 3.2, k: 21.4, ca: 9.2, mg: 2.4, s: 3.8, fe: 0.1, mn: 0.025, b: 0.016, zn: 0.013, cu: 0.005, mo: 0.0024 }, range: { ec: [1.4, 1.8], ph: [5.5, 6.5] }, fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonRed", n: 12.0, no3: 10.1, nh4: 1.9, p: 5.2, k: 29.9, ca: 0, mg: 0.6, s: 1.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.20 },
            { key: "potassiumNitrate", n: 13.5, no3: 13.5, nh4: 0, p: 0, k: 38.0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.30 },
            { key: "mkp", n: 0, no3: 0, nh4: 0, p: 22.7, k: 28.2, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.70 },
            { key: "magnesiumSulf",  n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ] },
    herb_spinach: { targetElements: { n: 20.6, no3: 19.2, nh4: 1.4, p: 4.2, k: 28.8, ca: 12.3, mg: 3.3, s: 5.1, fe: 0.1, mn: 0.025, b: 0.016, zn: 0.013, cu: 0.005, mo: 0.0024 }, range: { ec: [1.8, 2.3], ph: [6.0, 7.0] }, fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonRed", n: 12.0, no3: 10.1, nh4: 1.9, p: 5.2, k: 29.9, ca: 0, mg: 0.6, s: 1.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.20 },
            { key: "potassiumNitrate", n: 13.5, no3: 13.5, nh4: 0, p: 0, k: 38.0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.30 },
            { key: "mkp", n: 0, no3: 0, nh4: 0, p: 22.7, k: 28.2, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.70 },
            { key: "magnesiumSulf",  n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ] },
    herb_parsley: { targetElements: { n: 20.0, no3: 18.6, nh4: 1.3, p: 4.1, k: 27.9, ca: 12.0, mg: 3.2, s: 4.9, fe: 0.1, mn: 0.025, b: 0.016, zn: 0.013, cu: 0.005, mo: 0.0024 }, range: { ec: [1.8, 2.2], ph: [6.0, 6.5] }, fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonRed", n: 12.0, no3: 10.1, nh4: 1.9, p: 5.2, k: 29.9, ca: 0, mg: 0.6, s: 1.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.20 },
            { key: "potassiumNitrate", n: 13.5, no3: 13.5, nh4: 0, p: 0, k: 38.0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.30 },
            { key: "mkp", n: 0, no3: 0, nh4: 0, p: 22.7, k: 28.2, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.70 },
            { key: "magnesiumSulf",  n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ] },
    herb_dill: { targetElements: { n: 15.3, no3: 14.3, nh4: 1.0, p: 3.2, k: 21.4, ca: 9.2, mg: 2.4, s: 3.8, fe: 0.1, mn: 0.025, b: 0.016, zn: 0.013, cu: 0.005, mo: 0.0024 }, range: { ec: [1.4, 1.8], ph: [5.5, 6.5] }, fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonRed", n: 12.0, no3: 10.1, nh4: 1.9, p: 5.2, k: 29.9, ca: 0, mg: 0.6, s: 1.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.20 },
            { key: "potassiumNitrate", n: 13.5, no3: 13.5, nh4: 0, p: 0, k: 38.0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.30 },
            { key: "mkp", n: 0, no3: 0, nh4: 0, p: 22.7, k: 28.2, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.70 },
            { key: "magnesiumSulf",  n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ] },
    herb_cilantro: { targetElements: { n: 15.3, no3: 14.3, nh4: 1.0, p: 3.2, k: 21.4, ca: 9.2, mg: 2.4, s: 3.8, fe: 0.1, mn: 0.025, b: 0.016, zn: 0.013, cu: 0.005, mo: 0.0024 }, range: { ec: [1.4, 1.8], ph: [6.0, 6.5] }, fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonRed", n: 12.0, no3: 10.1, nh4: 1.9, p: 5.2, k: 29.9, ca: 0, mg: 0.6, s: 1.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.20 },
            { key: "potassiumNitrate", n: 13.5, no3: 13.5, nh4: 0, p: 0, k: 38.0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.30 },
            { key: "mkp", n: 0, no3: 0, nh4: 0, p: 22.7, k: 28.2, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.70 },
            { key: "magnesiumSulf",  n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ] },
    herb_mint: { targetElements: { n: 22.2, no3: 20.7, nh4: 1.5, p: 4.6, k: 31.1, ca: 13.3, mg: 3.6, s: 5.5, fe: 0.1, mn: 0.025, b: 0.016, zn: 0.013, cu: 0.005, mo: 0.0024 }, range: { ec: [2.0, 2.4], ph: [5.5, 6.5] }, fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonRed", n: 12.0, no3: 10.1, nh4: 1.9, p: 5.2, k: 29.9, ca: 0, mg: 0.6, s: 1.0, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.20 },
            { key: "potassiumNitrate", n: 13.5, no3: 13.5, nh4: 0, p: 0, k: 38.0, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.30 },
            { key: "mkp", n: 0, no3: 0, nh4: 0, p: 22.7, k: 28.2, ca: 0, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.70 },
            { key: "magnesiumSulf",  n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.6, s: 13, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.75 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ] },
    // greens:end
    lemon: { targetElements: { n: 11.0, no3: 9.5, nh4: 1.5, p: 2.5, k: 16.0, ca: 10.0, mg: 3.0, s: 7.0, fe: 0.20, mn: 0.02, b: 0.015, zn: 0.015, cu: 0.005, mo: 0.002 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'magnesiumSulf', 'magnesiumNitrate', 'ironChelate') },
    lemon_sub: { targetElements: { n: 9.0, no3: 8.5, nh4: 0.5, p: 2.0, k: 11.0, ca: 8.0, mg: 2.5, s: 4.0, fe: 0.15, mn: 0.02, b: 0.012, zn: 0.012, cu: 0.004, mo: 0.0015 }, fertilizers: [
            { key: "calciumNitrate", n: 15.5, no3: 14.4, nh4: 1.1, p: 0, k: 0, ca: 19, mg: 0, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 1.15 },
            { key: "kristalonBrown", n: 3, no3: 3, nh4: 0, p: 4.80, k: 31.55, ca: 0, mg: 2.4, s: 11, fe: 0.07, mn: 0.04, b: 0.025, zn: 0.025, cu: 0.01, mo: 0.004, ecFactor: 1.25 },
            { key: "magnesiumNitrate", n: 11, no3: 11, nh4: 0, p: 0, k: 0, ca: 0, mg: 9.5, s: 0, fe: 0, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.85 },
            { key: "ironChelate", n: 0, no3: 0, nh4: 0, p: 0, k: 0, ca: 0, mg: 0, s: 0, fe: 6, mn: 0, b: 0, zn: 0, cu: 0, mo: 0, ecFactor: 0.30 }
        ] },
    lime_work: { targetElements: { n: 19.6, no3: 17.58, nh4: 2.02, p: 3.14, k: 17.93, ca: 15.2, mg: 3.94, s: 5.2, fe: 0.20, mn: 0.02, b: 0.015, zn: 0.015, cu: 0.005, mo: 0.002 }, fertilizers: fertSet('calciumNitrate', 'kristalonRed', 'potassiumNitrate', 'mkp', 'magnesiumSulf', 'magnesiumNitrate', 'ironChelate') },
    watermelon: { targetElements: { n: 13.5, no3: 12.0, nh4: 1.5, p: 3.5, k: 21.0, ca: 12.0, mg: 4.0, s: 8.5, fe: 0.15, mn: 0.025, b: 0.02, zn: 0.02, cu: 0.006, mo: 0.002 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'kristalonRed', 'mkp', 'magnesiumSulf', 'ironChelate') },
    banana: { targetElements: { n: 13.0, no3: 11.5, nh4: 1.5, p: 3.0, k: 22.0, ca: 11.0, mg: 3.5, s: 8.0, fe: 0.15, mn: 0.025, b: 0.02, zn: 0.015, cu: 0.006, mo: 0.002 }, fertilizers: fertSet('calciumNitrate', 'kristalonBrown', 'magnesiumNitrate', 'potassiumSulf', 'ironChelate') }
};

const TARGET_FIELDS = [
    { id: 'targetN', key: 'n', dec: 1, tier: 'macro' },
    { id: 'targetNo3', key: 'no3', dec: 1, tier: 'macro' },
    { id: 'targetNh4', key: 'nh4', dec: 1, tier: 'macro' },
    { id: 'targetP', key: 'p', dec: 1, tier: 'macro' },
    { id: 'targetK', key: 'k', dec: 1, tier: 'macro' },
    { id: 'targetCa', key: 'ca', dec: 1, tier: 'macro' },
    { id: 'targetMg', key: 'mg', dec: 1, tier: 'macro' },
    { id: 'targetS', key: 's', dec: 1, tier: 'macro' },
    { id: 'targetFe', key: 'fe', dec: 2, tier: 'fe' },
    { id: 'targetMn', key: 'mn', dec: 3, tier: 'micro' },
    { id: 'targetB', key: 'b', dec: 3, tier: 'micro' },
    { id: 'targetZn', key: 'zn', dec: 3, tier: 'micro' },
    { id: 'targetCu', key: 'cu', dec: 3, tier: 'micro' },
    { id: 'targetMo', key: 'mo', dec: 4, tier: 'mo' }
];

let isInitializing = true;

// ---------- EC units: the app stores and computes everything in mS/cm ----------
let ecUnitKey = 'ms';
const EC_INPUT_IDS = ['bgEc', 'curEc', 'targetEc', 'waterCurEc', 'waterTargetEc', 'calibEc', 'logEc'];
const EC_SHORT = { ms: 'mS', us: 'µS', ppm500: 'ppm', ppm700: 'ppm' };
const $ = id => document.getElementById(id);
function readEc(id) { return Calc.ecFromUnit(parseVal($(id).value), ecUnitKey); }
function writeEc(id, ms) {
    const el = $(id);
    if (!el) return;
    el.value = ms > 0 ? +Calc.ecToUnit(ms, ecUnitKey).toFixed(ecUnitKey === 'ms' ? 3 : 0) : 0;
}
function fmtEc(ms) { return Calc.ecToUnit(ms, ecUnitKey).toFixed(Calc.ecUnit(ecUnitKey).dec); }
function ecShort() { return EC_SHORT[ecUnitKey] || 'mS'; }
function ecLabel() { return Calc.ecUnit(ecUnitKey).label; }   // always the full unit name, e.g. "mS/cm"
function updateEcUnitUi() {
    const u = Calc.ecUnit(ecUnitKey);
    document.querySelectorAll('.ec-unit-label').forEach(el => { el.textContent = ecLabel(); });
    document.documentElement.style.setProperty('--ec-unit-pad', (ecUnitKey.indexOf('ppm') === 0 ? 98 : 68) + 'px');   // room for the unit name inside the field
    document.querySelectorAll('.ec-unit-head').forEach(el => { el.textContent = 'EC, ' + u.label; });
    EC_INPUT_IDS.forEach(id => { const el = $(id); if (el) el.step = u.step; });
    const sel = $('ecUnit');
    if (sel) sel.value = ecUnitKey;
}
function changeEcUnit() {
    const next = $('ecUnit').value;
    const prev = ecUnitKey;
    if (next === prev) return;
    EC_INPUT_IDS.forEach(id => {
        const el = $(id);
        if (!el || el.value === '') return;
        const ms = Calc.ecFromUnit(parseVal(el.value), prev);
        el.value = ms > 0 ? +Calc.ecToUnit(ms, next).toFixed(next === 'ms' ? 3 : 0) : 0;
    });
    ecUnitKey = next;
    try { localStorage.setItem('hydro_ec_unit', next); } catch (e) {}
    updateEcUnitUi();
    calculateAll();
    try { renderLog(); } catch (e) {}
}

function toast(msg, action) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    if (action) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = action.label;
        btn.addEventListener('click', () => { el.classList.remove('show'); action.run(); });
        el.appendChild(btn);
    }
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), action ? 12000 : 3200);
}

// The recipe is saved on every keystroke, so a full or blocked storage is reported once, not every time.
let storageFailShown = false;
function reportStorageFail() {
    if (storageFailShown) return;
    storageFailShown = true;
    toast(t('alertSaveFail'));
}

function parseVal(val) {
    return Calc.nonNegativeFinite(val);
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

let lastTankVolume = null;

function syncVolumes() {
    const newVol = document.getElementById('tankVolume').value;
    ['boostTankVol', 'waterTargetVol'].forEach(id => {
        const el = document.getElementById(id);
        if (el && lastTankVolume !== null && parseVal(el.value) === parseVal(lastTankVolume)) {
            el.value = newVol;
        }
    });
    lastTankVolume = newVol;
}

function markCustomProfile() {
    if (isInitializing) return;
    const sel = document.getElementById('presetProfile');
    sel.value = 'custom';
    sel.dataset.prev = 'custom';
}

function getTargetElementsBase() {
    const divisor = targetUnitMode === 'mgl' ? 10 : 1;
    const result = {};
    TARGET_FIELDS.forEach(f => {
        result[f.key] = parseVal(document.getElementById(f.id).value) / divisor;
    });
    return result;
}

function setTargetElementsFromBase(te) {
    const mult = targetUnitMode === 'mgl' ? 10 : 1;
    TARGET_FIELDS.forEach(f => {
        const val = (te[f.key] ?? 0) * mult;
        const decimals = targetUnitMode === 'mgl' ? Math.max(0, f.dec - 1) : f.dec;
        document.getElementById(f.id).value = val > 0 ? +val.toFixed(decimals) : 0;
    });
}

function setTargetUnitMode(mode) {
    if (targetUnitMode === mode) return;
    const factor = mode === 'mgl' ? 10 : 0.1;

    TARGET_FIELDS.forEach(f => {
        const input = document.getElementById(f.id);
        const val = parseVal(input.value);
        const decimals = mode === 'mgl' ? Math.max(0, f.dec - 1) : f.dec;
        if (val > 0) {
            input.value = +(val * factor).toFixed(decimals);
        }
    });

    targetUnitMode = mode;
    updateTargetUnitModeUI();
    try {
        localStorage.setItem('hydro_target_unit_mode', mode);
    } catch(e) {}
    calculateAll();
}

function updateTargetUnitModeUI() {
    const isMgL = (targetUnitMode === 'mgl');
    document.getElementById('modeBtnPercent').classList.toggle('active', !isMgL);
    document.getElementById('modeBtnMgL').classList.toggle('active', isMgL);
    
    const subEl = document.getElementById('targetUnitsSubText');
    if (subEl) subEl.textContent = t(isMgL ? 'targetUnitsMgL' : 'targetUnitsPercent');
    
    const compTitleEl = document.getElementById('actualCompTitle');
    if (compTitleEl) compTitleEl.textContent = t(isMgL ? 'actualCompTitleMgL' : 'actualCompTitlePercent');
}

function loadCustomProfilesToSelect() {
    const select = document.getElementById('presetProfile');
    Array.from(select.options).forEach(opt => {
        if (opt.dataset.custom === 'true') opt.remove();
    });

    try {
        const customProfiles = JSON.parse(localStorage.getItem('hydro_custom_profiles') || '{}');
        for (const key in customProfiles) {
            const opt = document.createElement('option');
            opt.value = 'custom_' + key;
            opt.textContent = (customProfiles[key].icon || '⭐') + ' ' + key;
            opt.dataset.custom = 'true';
            select.appendChild(opt);
        }
    } catch(e) {}
}

function openSaveModal() {
    const modal = document.getElementById('saveModalOverlay');
    const input = document.getElementById('modalProfileNameInput');
    input.value = '';
    ['modalCropName', 'modalEcMin', 'modalEcMax', 'modalPhMin', 'modalPhMax'].forEach(id => { $(id).value = ''; });
    $('modalCropIcon').value = '🌱';
    const saved = readCustomProfiles();
    $('modalCropList').replaceChildren(...[...new Set(Object.values(saved).map(p => p.crop).filter(Boolean))].map(c => new Option(c)));
    modal.classList.add('active');
    setTimeout(() => $('modalCropName').focus(), 50);
}

function closeSaveModal() {
    document.getElementById('saveModalOverlay').classList.remove('active');
}

function readCustomProfiles() {
    try { return JSON.parse(localStorage.getItem('hydro_custom_profiles') || '{}') || {}; } catch (e) { return {}; }
}

function getProfile(value) {                        // built-in or user-saved profile by the value of the list
    if (!value) return null;
    if (value.startsWith('custom_')) return readCustomProfiles()[value.slice(7)] || null;
    return presetProfilesData[value] || null;
}

function confirmSaveProfile() {
    const stage = $('modalProfileNameInput').value.trim();
    const crop = $('modalCropName').value.trim().replace(/:/g, ' ');
    if (!stage) {
        alert(t('alertEnterName'));
        return;
    }
    const name = crop ? `${crop}: ${stage}` : stage;

    const profileData = {
        targetElements: getTargetElementsBase(),
        fertilizers: getFertilizersFromTable()
    };
    if (crop) { profileData.crop = crop; profileData.icon = $('modalCropIcon').value; }

    // the guide range is optional, but half a range cannot be checked
    const ids = ['modalEcMin', 'modalEcMax', 'modalPhMin', 'modalPhMax'];
    if (ids.some(id => $(id).value.trim() !== '')) {
        const ec = [readEc('modalEcMin'), readEc('modalEcMax')];
        const ph = [parseVal($('modalPhMin').value), parseVal($('modalPhMax').value)];
        if (!(ec[0] > 0 && ec[1] >= ec[0] && ph[0] > 0 && ph[1] >= ph[0] && ph[1] <= 14)) { alert(t('alertRange')); return; }
        profileData.range = { ec, ph };
    }

    try {
        const customProfiles = readCustomProfiles();
        if (customProfiles[name] && !confirm(t('confirmOverwrite', { name }))) return;
        customProfiles[name] = profileData;
        localStorage.setItem('hydro_custom_profiles', JSON.stringify(customProfiles));

        loadCustomProfilesToSelect();
        const select = document.getElementById('presetProfile');
        select.value = 'custom_' + name;
        select.dataset.prev = 'custom_' + name;
        if (profileData.range) $('targetPh').value = +((profileData.range.ph[0] + profileData.range.ph[1]) / 2).toFixed(1);
        closeSaveModal();
        calculateAll();
        dashPickerSig = '';
        scheduleDashboard();
    } catch(e) { alert(t('alertSaveFail')); }
}

function openDeleteModal() {
    const select = document.getElementById('modalDeleteSelect');
    select.innerHTML = '';
    
    try {
        const customProfiles = JSON.parse(localStorage.getItem('hydro_custom_profiles') || '{}');
        const keys = Object.keys(customProfiles);
        if (keys.length === 0) {
            alert(t('alertNoProfiles'));
            return;
        }
        keys.forEach(key => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.textContent = key;
            select.appendChild(opt);
        });
        document.getElementById('deleteModalOverlay').classList.add('active');
    } catch(e) {}
}

function closeDeleteModal() {
    document.getElementById('deleteModalOverlay').classList.remove('active');
}

function confirmDeleteProfile() {
    const select = document.getElementById('modalDeleteSelect');
    const profileName = select.value;
    if (!profileName) return;

    try {
        let customProfiles = JSON.parse(localStorage.getItem('hydro_custom_profiles') || '{}');
        delete customProfiles[profileName];
        localStorage.setItem('hydro_custom_profiles', JSON.stringify(customProfiles));

        loadCustomProfilesToSelect();
        const mainSelect = document.getElementById('presetProfile');
        if (mainSelect.value === 'custom_' + profileName) {
            mainSelect.value = 'custom';
            applyPresetProfile();
        }
        closeDeleteModal();
        dashPickerSig = '';
        scheduleDashboard();
    } catch(e) {}
}

// Seedlings and young plants: the crop's early profile diluted to a gentle EC.
presetProfilesData.cucumber_seedling = { targetElements: { n: 7.1, no3: 5.8, nh4: 1.3, p: 1.9, k: 9.6, ca: 6.1, mg: 1.9, s: 4.2, fe: 0.1, mn: 0.016, b: 0.013, zn: 0.01, cu: 0.003, mo: 0.0013 }, range: { ec: [0.7, 1.1], ph: [5.5, 6.0] }, fertilizers: presetProfilesData.cucumber_start.fertilizers };
presetProfilesData.tomato_seedling = { targetElements: { n: 7.3, no3: 5.9, nh4: 1.4, p: 2.2, k: 9.7, ca: 6.2, mg: 2.1, s: 4.5, fe: 0.104, mn: 0.017, b: 0.014, zn: 0.01, cu: 0.003, mo: 0.0014 }, range: { ec: [0.7, 1.1], ph: [5.5, 6.0] }, fertilizers: presetProfilesData.tomato_start.fertilizers };
presetProfilesData.pepper_seedling = { targetElements: { n: 7.1, no3: 6, nh4: 1.1, p: 2, k: 9.6, ca: 6.4, mg: 2.1, s: 4.3, fe: 0.107, mn: 0.014, b: 0.013, zn: 0.011, cu: 0.003, mo: 0.0013 }, range: { ec: [0.7, 1.1], ph: [5.5, 6.0] }, fertilizers: presetProfilesData.pepper_start.fertilizers };
presetProfilesData.strawberry_seedling = { targetElements: { n: 6.6, no3: 5.8, nh4: 0.8, p: 1.7, k: 8.5, ca: 5.8, mg: 1.7, s: 3.9, fe: 0.1, mn: 0.014, b: 0.009, zn: 0.009, cu: 0.003, mo: 0.0012 }, range: { ec: [0.6, 1.0], ph: [5.5, 6.0] }, fertilizers: presetProfilesData.strawberry_start.fertilizers };
presetProfilesData.salad_seedling = { targetElements: { n: 5.4, no3: 4.8, nh4: 0.6, p: 1.2, k: 7.8, ca: 4.8, mg: 1.5, s: 3.3, fe: 0.1, mn: 0.009, b: 0.006, zn: 0.006, cu: 0.002, mo: 0.0009 }, range: { ec: [0.5, 0.9], ph: [5.5, 6.0] }, fertilizers: presetProfilesData.salad.fertilizers };
presetProfilesData.greens_seedling = { targetElements: { n: 7, no3: 6.5, nh4: 0.5, p: 1.4, k: 9.8, ca: 4.2, mg: 1.1, s: 1.7, fe: 0.1, mn: 0.015, b: 0.01, zn: 0.008, cu: 0.003, mo: 0.0014 }, range: { ec: [0.5, 0.9], ph: [5.5, 6.0] }, fertilizers: presetProfilesData.herb_basil.fertilizers };
presetProfilesData.citrus_seedling = { targetElements: { n: 5.4, no3: 4.7, nh4: 0.7, p: 1.2, k: 7.9, ca: 4.9, mg: 1.5, s: 3.5, fe: 0.1, mn: 0.01, b: 0.007, zn: 0.007, cu: 0.002, mo: 0.001 }, range: { ec: [0.5, 0.9], ph: [5.5, 6.0] }, fertilizers: presetProfilesData.lemon.fertilizers };
presetProfilesData.melon_seedling = { targetElements: { n: 6.9, no3: 6.2, nh4: 0.8, p: 1.8, k: 10.8, ca: 6.2, mg: 2.1, s: 4.4, fe: 0.1, mn: 0.013, b: 0.01, zn: 0.01, cu: 0.003, mo: 0.001 }, range: { ec: [0.7, 1.1], ph: [5.5, 6.0] }, fertilizers: presetProfilesData.watermelon.fertilizers };
presetProfilesData.banana_seedling = { targetElements: { n: 6.9, no3: 6.1, nh4: 0.8, p: 1.6, k: 11.6, ca: 5.8, mg: 1.9, s: 4.2, fe: 0.1, mn: 0.013, b: 0.011, zn: 0.008, cu: 0.003, mo: 0.0011 }, range: { ec: [0.7, 1.1], ph: [5.5, 6.0] }, fertilizers: presetProfilesData.banana.fertilizers };

function applyPresetProfile() {
    const presetSelect = document.getElementById('presetProfile');
    const profileKey = presetSelect.value;
    
    if (profileKey === 'custom') {
        const hasData = document.querySelectorAll('#fertilizersBody tr').length > 0
            || TARGET_FIELDS.some(f => parseVal(document.getElementById(f.id).value) > 0);
        if (hasData && !confirm(t('confirmReset'))) {
            presetSelect.value = presetSelect.dataset.prev || 'custom';
            return;
        }
        presetSelect.dataset.prev = 'custom';
        TARGET_FIELDS.forEach(f => {
            const el = document.getElementById(f.id);
            if (el) el.value = 0;
        });
        document.getElementById('tankVolume').value = 0;
        document.getElementById('bgEc').value = 0;
        document.getElementById('curPh').value = 0;
        document.getElementById('targetPh').value = 5.8;
        document.getElementById('boostTankVol').value = 0;
        document.getElementById('curEc').value = 0;
        document.getElementById('targetEc').value = 0;
        document.getElementById('waterCurVol').value = 0;
        document.getElementById('waterTargetVol').value = 0;
        document.getElementById('waterCurEc').value = 0;
        document.getElementById('waterTargetEc').value = 0;
        $('waterCa').value = 0;
        $('waterMg').value = 0;

        document.getElementById('fertilizersBody').innerHTML = '';
        calculateAll();
        return;
    }

    let profileObj = null;
    if (profileKey.startsWith('custom_')) {
        try {
            const customProfiles = JSON.parse(localStorage.getItem('hydro_custom_profiles') || '{}');
            const name = profileKey.replace('custom_', '');
            if (customProfiles[name]) profileObj = customProfiles[name];
        } catch(e) {}
    } else if (presetProfilesData[profileKey]) {
        profileObj = presetProfilesData[profileKey];
    }

    if (!profileObj) return;

    // The new profile replaces the table: keep the rates the user may have typed, so one click cannot lose them.
    const before = getFertilizersFromTable().some(f => f.norm > 0) ? {
        profile: presetSelect.dataset.prev || 'custom', targets: getTargetElementsBase(),
        ferts: getFertilizersFromTable(), targetPh: $('targetPh').value
    } : null;

    setTargetElementsFromBase(profileObj.targetElements || {});
    if (profileObj.range) document.getElementById('targetPh').value = +((profileObj.range.ph[0] + profileObj.range.ph[1]) / 2).toFixed(1);

    presetSelect.dataset.prev = profileKey;
    // Built-in profiles keep their fertilizer composition but never impose
    // preset g/L doses. The user can enter their own rates or run auto-fit.
    // User-saved profiles restore the exact fertilizer data they saved.
    const isCustomProfile = profileKey.startsWith('custom_');
    const ferts = profileObj.fertilizers || [];
    if (ferts.length) {
        document.getElementById('fertilizersBody').innerHTML = '';
        ferts.forEach(f => addFertilizerRow(isCustomProfile ? f : { ...f, norm: 0 }));
        clearAutoFitUndo();     // it belongs to the rows that were just replaced
        if (before) toast(t('profileReplaced'), { label: t('profileUndo'), run: () => restoreRecipe(before) });
    }

    calculateAll();
}

// A profile picked by the user: built-in ones carry no doses, so fit them straight away.
// Saved profiles keep their own doses. Nothing is fitted if the switch was cancelled.
function pickProfile() {
    const sel = $('presetProfile');
    const key = sel.value;
    applyPresetProfile();
    if (sel.value === key && Object.prototype.hasOwnProperty.call(presetProfilesData, key)) autoFitNorms();
}

function restoreRecipe(saved) {
    const sel = $('presetProfile');
    sel.value = [...sel.options].some(o => o.value === saved.profile) ? saved.profile : 'custom';
    sel.dataset.prev = sel.value;
    setTargetElementsFromBase(saved.targets);
    $('targetPh').value = saved.targetPh;
    $('fertilizersBody').innerHTML = '';
    saved.ferts.forEach(f => addFertilizerRow(f));
    clearAutoFitUndo();
    calculateAll();
}

function initTable() {
    isInitializing = true;
    loadAcid();
    loadCustomProfilesToSelect();
    
    let hasSavedLang = false;
    try {
        const savedLang = localStorage.getItem('hydro_calc_lang');
        if (savedLang && i18n[savedLang]) {
            currentLang = savedLang;
            hasSavedLang = true;
        }
        const savedEcUnit = localStorage.getItem('hydro_ec_unit');
        if (savedEcUnit && Calc.EC_UNITS[savedEcUnit]) ecUnitKey = savedEcUnit;
        const savedTargetMode = localStorage.getItem('hydro_target_unit_mode');
        if (savedTargetMode === 'mgl') {
            targetUnitMode = 'mgl';
        }
    } catch(e) {}
    // A generated language page is authoritative: its URL and static HTML must stay in sync.
    // Saved language is used only by the self-contained single-file build (which has no __LANG__).
    if (window.__LANG__ && i18n[window.__LANG__]) currentLang = window.__LANG__;
    updateEcUnitUi();
    loadAb();
    changeLanguage(currentLang);
    updateTargetUnitModeUI();

    let loadedData = null;
    try {
        const rawData = localStorage.getItem('hydro_calc_data');
        if (rawData) loadedData = JSON.parse(rawData);
    } catch(e) {}

    if (loadedData) {
        document.getElementById('tankVolume').value = loadedData.tankVolume ?? 0;
        writeEc('bgEc', loadedData.bgEc ?? 0);
        document.getElementById('curPh').value = loadedData.curPh ?? 0;
        document.getElementById('targetPh').value = loadedData.targetPh ?? 5.8;
        writeEc('curEc', loadedData.curEc ?? 0);
        writeEc('targetEc', loadedData.targetEc ?? 0);
        $('waterCa').value = loadedData.waterCa ?? 0;
        $('waterMg').value = loadedData.waterMg ?? 0;
        if (document.getElementById('boostTankVol')) document.getElementById('boostTankVol').value = loadedData.boostTankVol ?? loadedData.tankVolume ?? 0;
        document.getElementById('waterCurVol').value = loadedData.waterCurVol ?? 0;
        document.getElementById('waterTargetVol').value = loadedData.waterTargetVol ?? 0;
        writeEc('waterCurEc', loadedData.waterCurEc ?? 0);
        writeEc('waterTargetEc', loadedData.waterTargetEc ?? 0);

        setTargetElementsFromBase(loadedData.targetElements || {});

        const tbody = document.getElementById('fertilizersBody');
        tbody.innerHTML = '';
        const ferts = loadedData.fertilizers || [];
        ferts.forEach(f => addFertilizerRow(f));

        const profileSelect = document.getElementById('presetProfile');
        const savedProfile = loadedData.selectedProfile || 'custom';
        profileSelect.value = Array.from(profileSelect.options).some(opt => opt.value === savedProfile) ? savedProfile : 'custom';
        profileSelect.dataset.prev = profileSelect.value;
    } else {
        document.getElementById('presetProfile').value = 'custom';
        ['targetN', 'targetNo3', 'targetNh4', 'targetP', 'targetK', 'targetCa', 'targetMg', 'targetS', 'targetFe', 'targetMn', 'targetB', 'targetZn', 'targetCu', 'targetMo', 'tankVolume', 'bgEc', 'curPh', 'targetPh', 'boostTankVol', 'curEc', 'targetEc', 'waterCurVol', 'waterTargetVol', 'waterCurEc', 'waterTargetEc'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                if (id === 'targetPh') el.value = 5.8;
                else el.value = 0;
            }
        });
        document.getElementById('fertilizersBody').innerHTML = '';
    }

    enhanceSteppers(document, '.target-profile-item input[id^="target"]');
    useDecimalKeypads(document);

    isInitializing = false;
    calculateAll();
}

const CUSTOM_FERTS_STORAGE_KEY = 'hydro_custom_fertilizers_v1';

// EC factors shipped before 2.2.0 (mostly too low). Saved recipes and shared links that still carry
// such a default get the corrected one; a value the user has calibrated differs from it and is kept.
const LEGACY_EC = { calciumNitrate: 0.95, yaraCalcinit: 0.95, potassiumNitrate: 1.05, ammoniumNitrate: 1.1, magnesiumNitrate: 0.9, mkp: 0.85, map: 0.9, magnesiumSulf: 0.85, potassiumSulf: 0.95, urea: 0.2, kristalonBrown: 0.9, kristalonRed: 0.9, kristalonYellow: 0.85, kristalonWhite: 0.9 };

function currentEcFactor(data) {
    const ec = Number(data.ecFactor) || 0;
    if (data.key && LEGACY_EC[data.key] === ec) return FERTILIZERS_DATABASE[data.key].ecFactor;
    if (!(ec > 0) && data.name) {
        const own = getCustomFertilizersDB()[data.name];
        if (own) return customEcFactor(own);
    }
    return ec;
}

// EC per 1 g/L of a user fertilizer: the entered value, otherwise an estimate from the composition.
function customEcFactor(d) { return d.ecFactor > 0 ? Number(d.ecFactor) : Calc.ecEstimate(d); }


function getCustomFertilizersDB() {
    try {
        return JSON.parse(localStorage.getItem(CUSTOM_FERTS_STORAGE_KEY) || '{}');
    } catch (e) {
        return {};
    }
}

function setCustomFertilizersDB(db) {
    try {
        localStorage.setItem(CUSTOM_FERTS_STORAGE_KEY, JSON.stringify(db));
        return true;
    } catch (e) { return false; }
}

function readFertilizerFromRow(row) {
    return {
        name: row.querySelector('.input-name').value.trim(),
        ecFactor: parseVal(row.querySelector('.ec-factor-input').value),
        n: parseVal(row.querySelector('.val-n').value),
        no3: parseVal(row.querySelector('.val-no3').value),
        nh4: parseVal(row.querySelector('.val-nh4').value),
        p: parseVal(row.querySelector('.val-p').value),
        k: parseVal(row.querySelector('.val-k').value),
        ca: parseVal(row.querySelector('.val-ca').value),
        mg: parseVal(row.querySelector('.val-mg').value),
        s: parseVal(row.querySelector('.val-s').value),
        fe: parseVal(row.querySelector('.val-fe').value),
        mn: parseVal(row.querySelector('.val-mn').value),
        b: parseVal(row.querySelector('.val-b').value),
        zn: parseVal(row.querySelector('.val-zn').value),
        cu: parseVal(row.querySelector('.val-cu').value),
        mo: parseVal(row.querySelector('.val-mo').value)
    };
}

function deleteCustomFertilizerFromDB(name, event) {
    if (event) event.stopPropagation();
    if (!confirm(t('deleteCustomFertConfirm', { name }))) return;
    const db = getCustomFertilizersDB();
    delete db[name];
    setCustomFertilizersDB(db);
    openFertCatalogModal(window._activeFertRow || null);
}

// ---------- user fertilizer database: add / edit with a plain form ----------
const FERT_FORM_FIELDS = {
    macro: [['n', 'N'], ['no3', 'N-NO₃'], ['nh4', 'N-NH₄'], ['p', 'P'], ['k', 'K'], ['ca', 'Ca'], ['mg', 'Mg'], ['s', 'S']],
    micro: [['fe', 'Fe'], ['mn', 'Mn'], ['b', 'B'], ['zn', 'Zn'], ['cu', 'Cu'], ['mo', 'Mo']]
};
const FERT_SUMMARY_KEYS = [['n', 'N'], ['p', 'P'], ['k', 'K'], ['ca', 'Ca'], ['mg', 'Mg'], ['s', 'S'],
                           ['fe', 'Fe'], ['mn', 'Mn'], ['b', 'B'], ['zn', 'Zn'], ['cu', 'Cu'], ['mo', 'Mo']];
const OXIDE_FACTORS = { p: 0.436, k: 0.830, ca: 0.715, mg: 0.603 };   // P2O5, K2O, CaO, MgO -> element

// "N 15.5 · Ca 19" - what a fertilizer contains, shown under its name in the list.
function fertSummary(d) {
    const parts = [];
    FERT_SUMMARY_KEYS.forEach(([k, label]) => {
        const v = Number(d[k]);
        if (v > 0) parts.push(label + ' ' + +v.toFixed(3));
    });
    return parts.join(' · ');
}

// A row the person adds by hand: on phones it goes to the top of the list, next to the buttons.
function addNewFertilizerRow() {
    addFertilizerRow();
    const body = document.getElementById('fertilizersBody');
    const row = body.lastElementChild;
    if (window.matchMedia && window.matchMedia('(max-width: 760px)').matches) {
        body.prepend(row);
        calculateAll();   // saves the new order
    }
    return row;
}

// The row a picked fertilizer goes into: the row the catalog was opened from,
// or a fresh row when it was opened from the "Fertilizer database" button.
function ensureTargetRow() {
    let row = window._activeFertRow;
    if (!row || !row.isConnected) {
        row = addNewFertilizerRow();
        window._activeFertRow = row;
    }
    return row;
}

function editCustomFert(encodedName, event) {
    if (event) event.stopPropagation();
    openFertFormModal(decodeURIComponent(encodedName));
}

function openFertFormModal(editName) {
    const overlay = document.getElementById('fertCatalogModalOverlay');
    if (!overlay) return;
    const card = overlay.querySelector('.modal-card');
    const db = getCustomFertilizersDB();
    const cur = (editName && db[editName]) ? db[editName] : {};
    const val = k => (cur[k] > 0 ? +Number(cur[k]).toFixed(4) : '');
    const field = ([k, label]) => `<div><label for="cf_${k}">${label} <span class="cf-unit">%</span></label>` +
        `<input type="text" inputmode="decimal" autocomplete="off" id="cf_${k}" placeholder="0" value="${val(k)}"></div>`;
    card.style.maxWidth = '560px';
    card.innerHTML = `
        <div class="cf-modal-head" style="display:flex!important; align-items:center!important; justify-content:space-between!important; gap:12px!important; width:100%!important; min-height:48px!important; margin:0 0 14px!important; padding:0!important;">
            <h3 class="modal-title" style="flex:1 1 auto!important; min-width:0!important; margin:0!important; line-height:1.35!important;">${editName ? t('editOwnFertTitle') : t('addOwnFertTitle')}</h3>
            <button type="button" class="catalog-modal-close" aria-label="${t('btnCancel')}" title="${t('btnCancel')}" onclick="document.getElementById('fertCatalogModalOverlay').remove()" style="all:unset!important; box-sizing:border-box!important; display:flex!important; flex:0 0 30px!important; align-items:center!important; justify-content:center!important; width:30px!important; height:30px!important; min-width:30px!important; padding:0!important; margin:0!important; border:0!important; outline:0!important; box-shadow:none!important; appearance:none!important; border-radius:0!important; background:transparent!important; color:#789083!important; cursor:pointer!important; opacity:1!important; visibility:visible!important;"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg></button>
        </div>
        <div class="cf-name">
            <label for="cfName">${t('cfName')}</label>
            <input type="text" id="cfName" maxlength="60" autocomplete="off" placeholder="${t('cfNamePh')}" value="${escapeHtml(editName || '')}">
        </div>
        <div class="cf-section">${t('cfMacro')}</div>
        <div class="cf-grid">${FERT_FORM_FIELDS.macro.map(field).join('')}</div>
        <div class="cf-section">${t('cfMicro')}</div>
        <div class="cf-grid">${FERT_FORM_FIELDS.micro.map(field).join('')}</div>
        <div class="cf-name cf-ec">
            <label for="cfEc">${t('cfEc')}</label>
            <input type="text" inputmode="decimal" autocomplete="off" id="cfEc" placeholder="${cur.name ? '≈ ' + Calc.ecEstimate(cur) : ''}" value="${val('ecFactor')}">
            <small>${t('cfEcHint')}</small>
        </div>
        <label class="cf-check"><input type="checkbox" id="cfOxide"><span>${t('cfOxide')}</span></label>
        <p class="cf-error" id="cfMsg" role="alert"></p>
        <div class="modal-buttons cf-actions">
            <button type="button" class="btn-copy" onclick="openFertCatalogModal(window._activeFertRow)">${t('cfBack')}</button>
            <button type="button" class="btn-action" onclick="saveFertForm('${editName ? encodeURIComponent(editName) : ''}')">${t('cfSave')}</button>
        </div>`;
    card.scrollTop = 0;
    setTimeout(() => { const n = document.getElementById('cfName'); if (n && !editName) n.focus(); }, 60);
}

// Strict: "15,5" and "15.5" are fine; "-3" or "abc" are rejected instead of silently becoming 0.
function parseFormNumber(raw) {
    const s = String(raw).trim();
    if (s === '') return 0;
    if (!/^(\d+[.,]?\d*|[.,]\d+)$/.test(s)) return NaN;
    return parseFloat(s.replace(',', '.'));
}

function saveFertForm(encodedEditName) {
    const editName = encodedEditName ? decodeURIComponent(encodedEditName) : '';
    const msg = document.getElementById('cfMsg');
    const fail = text => { msg.textContent = text; return false; };
    const name = document.getElementById('cfName').value.trim();
    if (!name) return fail(t('cfErrName'));

    const d = {};
    const all = FERT_FORM_FIELDS.macro.concat(FERT_FORM_FIELDS.micro);
    for (const [k, label] of all) {
        const v = parseFormNumber(document.getElementById('cf_' + k).value);
        if (!isFinite(v) || v < 0 || v > 100) return fail(t('cfErrRange', { f: label }));
        d[k] = v;
    }
    if (document.getElementById('cfOxide').checked) {
        Object.keys(OXIDE_FACTORS).forEach(k => { d[k] = +(d[k] * OXIDE_FACTORS[k]).toFixed(3); });
    }
    if (!(d.n > 0) && (d.no3 + d.nh4) > 0) d.n = +(d.no3 + d.nh4).toFixed(3);
    if (d.n > 0 && (d.no3 + d.nh4) > d.n + 0.05) return fail(t('cfErrN', { sum: +(d.no3 + d.nh4).toFixed(2), n: d.n }));
    const macroSum = d.n + d.p + d.k + d.ca + d.mg + d.s;
    if (macroSum > 100.5) return fail(t('cfErrSum', { sum: +macroSum.toFixed(1) }));
    if (!all.some(([k]) => d[k] > 0)) return fail(t('cfErrEmpty'));

    // Left empty: not stored, customEcFactor() estimates it from the composition.
    const ec = parseFormNumber(document.getElementById('cfEc').value);
    if (!isFinite(ec) || ec > 10) return fail(t('cfErrEc'));
    if (ec > 0) d.ecFactor = ec;

    d.name = name;

    const db = getCustomFertilizersDB();
    if (db[name] && name !== editName && !confirm(t('overwriteCustomFert', { name }))) return;
    if (editName && editName !== name) delete db[editName];
    db[name] = d;
    if (!setCustomFertilizersDB(db)) return fail(t('alertSaveFail'));
    toast(t('savedCustomFertAlert', { name }));
    openFertCatalogModal(window._activeFertRow);
}

function openFertCatalogModal(rowTr) {
    // Rebuilt on every open so the names and texts follow the current language.
    const old = document.getElementById('fertCatalogModalOverlay');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'fertCatalogModalOverlay';
    overlay.className = 'modal-overlay';

    const customDB = getCustomFertilizersDB();
    const customKeys = Object.keys(customDB);
    let customHtml = '';

    if (customKeys.length > 0) {
        customHtml += `<div style="padding: 8px 12px; font-size: 12px; font-weight: 700; color: var(--accent); background: var(--accent-soft); border-bottom: 1px solid var(--line);">${t('myFertsHeading')}</div>`;
        customKeys.forEach(name => {
            const encodedName = encodeURIComponent(name);
            customHtml += `
                <div class="dropdown-item" style="color:var(--ink); background:#fff; border-bottom:1px solid var(--line); justify-content: space-between;" onclick="selectCustomCatalogFertilizer(decodeURIComponent('${encodedName}'))">
                    <span class="fert-name">⭐ ${escapeHtml(name)}<small class="fert-sum">${escapeHtml(fertSummary(customDB[name]))}</small></span>
                    <span class="fert-actions">
                        <button type="button" class="btn-copy fert-edit" title="${t('cfEditTitle')}" aria-label="${t('cfEditTitle')}" onclick="editCustomFert('${encodedName}', event)">✏️</button>
                        <button type="button" class="btn-danger" style="width:26px; height:26px; font-size:15px;" title="${t('titleDelRow')}" onclick="deleteCustomFertilizerFromDB(decodeURIComponent('${encodedName}'), event)">×</button>
                    </span>
                </div>
            `;
        });
    }

    let listHtml = `<div style="padding: 8px 12px; font-size: 12px; font-weight: 700; color: var(--ink-2); background: var(--panel-2); border-bottom: 1px solid var(--line);">${t('baseFertsHeading')}</div>`;
    for (const k in FERTILIZERS_DATABASE) {
        const item = FERTILIZERS_DATABASE[k];
        const titleName = fertNames[item.nameKey] ? (fertNames[item.nameKey][currentLang] || fertNames[item.nameKey].uk) : k;
        listHtml += `<div class="dropdown-item" style="color:var(--ink); background:#fff; border-bottom:1px solid var(--line);" onclick="selectCatalogFertilizer('${k}')"><span class="fert-name">${escapeHtml(titleName)}<small class="fert-sum">${escapeHtml(fertSummary(item))}</small></span></div>`;
    }

    overlay.innerHTML = `
        <div class="modal-card" style="max-width: 540px; max-height: 85vh; overflow-y: auto;">
            <div class="cf-modal-head" style="display:flex!important; align-items:center!important; justify-content:space-between!important; gap:12px!important; width:100%!important; margin:0 0 8px!important;">
                <h3 class="modal-title" style="flex:1 1 auto!important; min-width:0!important; margin:0!important;">${t('btnSelectFert')}</h3>
            </div>
            <p class="modal-desc">${t('catalogDesc')}</p>

            <div class="fert-addbar">
                <span>${t('addOwnFertHint')}</span>
                <button type="button" class="btn-action" onclick="openFertFormModal()">${t('addOwnFertBtn')}</button>
            </div>

            <div style="display: flex; flex-direction: column; margin-bottom: 20px; max-height: 46vh; overflow-y: auto; border: 1px solid var(--line); border-radius: var(--radius-sm);">
                ${customHtml}
                ${listHtml}
            </div>

            <div class="modal-buttons">
                <button class="btn-copy" onclick="document.getElementById('fertCatalogModalOverlay').classList.remove('active')">${t('btnCancel')}</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    const catalogHead = overlay.querySelector('.cf-modal-head');
    if (catalogHead) {
        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'catalog-modal-close';
        closeButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>';
        closeButton.setAttribute('aria-label', t('btnCancel'));
        closeButton.title = t('btnCancel');
        closeButton.addEventListener('click', () => overlay.remove());
        closeButton.style.cssText = 'all:unset!important; box-sizing:border-box!important; display:flex!important; flex:0 0 30px!important; align-items:center!important; justify-content:center!important; width:30px!important; height:30px!important; min-width:30px!important; padding:0!important; margin:0!important; border:0!important; border-radius:6px!important; background:transparent!important; color:#789083!important; cursor:pointer!important; opacity:1!important; visibility:visible!important;';
        catalogHead.appendChild(closeButton);
    }
    window._activeFertRow = rowTr;
    void overlay.offsetWidth;
    overlay.classList.add('active');
}

function applyFertilizerDataToRow(row, data, displayName, fertKey = '') {
    const nameInput = row.querySelector('.input-name');
    nameInput.value = displayName;
    if (fertKey) {
        nameInput.dataset.fertKey = fertKey;
    } else {
        nameInput.removeAttribute('data-fert-key');
    }

    row.querySelector('.norm-input').value = 0;
    row.querySelector('.ec-factor-input').value = data.ecFactor ?? 0;
    row.querySelector('.val-n').value = data.n ?? 0;
    row.querySelector('.val-no3').value = data.no3 ?? 0;
    row.querySelector('.val-nh4').value = data.nh4 ?? 0;
    row.querySelector('.val-p').value = data.p ?? 0;
    row.querySelector('.val-k').value = data.k ?? 0;
    row.querySelector('.val-ca').value = data.ca ?? 0;
    row.querySelector('.val-mg').value = data.mg ?? 0;
    row.querySelector('.val-s').value = data.s ?? 0;
    row.querySelector('.val-fe').value = data.fe ?? 0;
    row.querySelector('.val-mn').value = data.mn ?? 0;
    row.querySelector('.val-b').value = data.b ?? 0;
    row.querySelector('.val-zn').value = data.zn ?? 0;
    row.querySelector('.val-cu').value = data.cu ?? 0;
    row.querySelector('.val-mo').value = data.mo ?? 0;

    const overlay = document.getElementById('fertCatalogModalOverlay');
    if (overlay) overlay.classList.remove('active');
    calculateAll();
}

function selectCatalogFertilizer(key) {
    const data = FERTILIZERS_DATABASE[key];
    if (!data) return;
    const row = ensureTargetRow();
    const titleName = fertNames[data.nameKey] ? (fertNames[data.nameKey][currentLang] || fertNames[data.nameKey].uk) : key;
    applyFertilizerDataToRow(row, data, titleName, data.nameKey);
}

function selectCustomCatalogFertilizer(name) {
    const db = getCustomFertilizersDB();
    const data = db[name];
    if (!data) return;
    const row = ensureTargetRow();
    applyFertilizerDataToRow(row, { ...data, ecFactor: customEcFactor(data) }, name, '');
}

// A uk/ru decimal keypad sends "," and <input type="number"> discards any value it
// cannot parse, so "1,5" comes back as "" and the recipe silently computes with 0.
// On touch devices the fields become text with a decimal keypad; parseVal already
// accepts both separators. Desktop keeps native number inputs and their steppers.
function useDecimalKeypads(root) {
    if (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches) return;
    const scope = root || document;

    scope.querySelectorAll('input[type="number"]').forEach(input => {
        input.type = 'text';
        input.setAttribute('inputmode', 'decimal');
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('autocapitalize', 'off');
    });

    // The stylesheet sets several field sizes with !important at a specificity this
    // cannot out-rank from a stylesheet rule, so the size goes on the element itself.
    // Under 16px iOS Safari zooms the page in on focus and never zooms back out.
    scope.querySelectorAll('input, select, textarea').forEach(field => {
        if (parseFloat(getComputedStyle(field).fontSize) < 16) {
            field.style.setProperty('font-size', '16px', 'important');
        }
    });
}

const STEPPER_UP = '<svg viewBox="0 0 8 6" fill="currentColor"><path d="M4 0.5 7.5 5.5H0.5z"/></svg>';
const STEPPER_DOWN = '<svg viewBox="0 0 8 6" fill="currentColor"><path d="M4 5.5 0.5 0.5h7z"/></svg>';

function stepInput(input, dir) {
    let step = parseFloat(input.dataset.step) || 0.1;
    if (input.closest('.target-profile-item') && targetUnitMode === 'mgl') step = +(step * 10).toFixed(6);
    const decimals = (String(step).split('.')[1] || '').length;
    const cur = parseVal(input.value);
    const next = Math.max(0, +(cur + dir * step).toFixed(decimals));
    input.value = next;
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

// Custom up/down arrows for the composition cells: native spinners are tiny, hover-only
// in Chrome, and disappear entirely once touch devices switch the field to type="text".
function enhanceSteppers(root, selector) {
    root.querySelectorAll(selector || 'input[class^="val-"]').forEach(input => {
        if (input.parentElement.classList.contains('stepper')) return;
        input.dataset.step = input.getAttribute('step') || '0.1';
        const wrap = document.createElement('div');
        wrap.className = 'stepper';
        input.parentNode.insertBefore(wrap, input);
        wrap.appendChild(input);

        const btns = document.createElement('div');
        btns.className = 'stepper-btns';
        [['up', 1, STEPPER_UP], ['down', -1, STEPPER_DOWN]].forEach(([name, dir, icon]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.tabIndex = -1;
            b.className = 'stepper-btn';
            b.setAttribute('aria-label', name === 'up' ? '+' : '−');
            b.innerHTML = icon;
            let delay = null, repeat = null;
            const stop = () => { clearTimeout(delay); clearInterval(repeat); };
            b.addEventListener('pointerdown', e => {
                e.preventDefault();
                stepInput(input, dir);
                stop();
                delay = setTimeout(() => { repeat = setInterval(() => stepInput(input, dir), 70); }, 400);
            });
            ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
            btns.appendChild(b);
        });
        wrap.appendChild(btns);
    });
}

function addFertilizerRow(data = null) {
    if (data) data = { ...data, ecFactor: currentEcFactor(data) };
    const tbody = document.getElementById('fertilizersBody');
    const tr = document.createElement('tr');
    
    let resolvedName = "";
    let fertKeyAttr = "";
    if (data && data.key && fertNames[data.key]) {
        resolvedName = fertNames[data.key][currentLang] || fertNames[data.key].uk;
        fertKeyAttr = data.key;
    } else if (data && data.name) {
        resolvedName = localizeFertName(data.name);
        for (const k in fertNames) {
            if (Object.values(fertNames[k]).includes(data.name.trim())) {
                fertKeyAttr = k;
                break;
            }
        }
    } else {
        resolvedName = fertNames.generic[currentLang] || fertNames.generic.uk;
        fertKeyAttr = "generic";
    }

    const d = data || { n:0, no3:0, nh4:0, p:0, k:0, ca:0, mg:0, s:0, fe:0, mn:0, b:0, zn:0, cu:0, mo:0, norm: 0, ecFactor: 0 };
    const safeName = escapeHtml(resolvedName);
    const v = x => (x === undefined || x === null || x === '' || isNaN(x)) ? 0 : x;

    tr.innerHTML = `
        <td>
            <div class="name-cell">
                <button class="btn-danger" data-i18n-title="titleDelRow" data-i18n-aria="titleDelRow" onclick="this.closest('tr').remove(); calculateAll();">×</button>
                <button type="button" class="fert-select-btn" onclick="openFertCatalogModal(this.closest('tr'))" data-i18n-title="btnSelectFert" data-i18n-aria="btnSelectFert" aria-label="База добрив" title="База добрив">📚</button>
                <div class="tooltip-wrapper">
                    <input type="text" class="input-name" data-fert-key="${fertKeyAttr}" value="${safeName}" data-i18n-aria="ariaFertName" oninput="this.removeAttribute('data-fert-key'); calculateAll()">
                </div>
            </div>
        </td>
        <td><input type="number" class="norm-input" value="${d.norm !== undefined ? v(d.norm) : 0}" min="0" step="0.001" data-i18n-aria="ariaNorm" oninput="calculateAll()"></td>
        <td><input type="number" class="ec-factor-input" value="${d.ecFactor !== undefined ? v(d.ecFactor) : 0}" min="0" step="0.01" data-i18n-aria="ariaEc" data-i18n-title="ariaEc" oninput="calculateAll()"></td>
        <td><input type="number" class="val-n" value="${v(d.n)}" aria-label="N" min="0" step="0.1" oninput="calculateAll()"></td>
        <td><input type="number" class="val-no3" value="${v(d.no3)}" aria-label="N-NO₃" min="0" step="0.1" oninput="calculateAll()"></td>
        <td><input type="number" class="val-nh4" value="${v(d.nh4)}" aria-label="N-NH₄" min="0" step="0.1" oninput="calculateAll()"></td>
        <td><input type="number" class="val-p" value="${v(d.p)}" aria-label="P" min="0" step="0.1" oninput="calculateAll()"></td>
        <td><input type="number" class="val-k" value="${v(d.k)}" aria-label="K" min="0" step="0.1" oninput="calculateAll()"></td>
        <td><input type="number" class="val-ca" value="${v(d.ca)}" aria-label="Ca" min="0" step="0.1" oninput="calculateAll()"></td>
        <td><input type="number" class="val-mg" value="${v(d.mg)}" aria-label="Mg" min="0" step="0.1" oninput="calculateAll()"></td>
        <td><input type="number" class="val-s" value="${v(d.s)}" aria-label="S" min="0" step="0.1" oninput="calculateAll()"></td>
        <td><input type="number" class="val-fe" value="${v(d.fe)}" aria-label="Fe" min="0" step="0.001" oninput="calculateAll()"></td>
        <td><input type="number" class="val-mn" value="${v(d.mn)}" aria-label="Mn" min="0" step="0.001" oninput="calculateAll()"></td>
        <td><input type="number" class="val-b" value="${v(d.b)}" aria-label="B" min="0" step="0.001" oninput="calculateAll()"></td>
        <td><input type="number" class="val-zn" value="${v(d.zn)}" aria-label="Zn" min="0" step="0.001" oninput="calculateAll()"></td>
        <td><input type="number" class="val-cu" value="${v(d.cu)}" aria-label="Cu" min="0" step="0.001" oninput="calculateAll()"></td>
        <td><input type="number" class="val-mo" value="${v(d.mo)}" aria-label="Mo" min="0" step="0.0001" oninput="calculateAll()"></td>
    `;
    applyAttrTranslations(tr);
    enhanceSteppers(tr);
    tbody.appendChild(tr);
    useDecimalKeypads(tr);
    if (!isInitializing) {
        calculateAll();
    }
}

function getFertilizersFromTable() {
    let fertilizers = [];
    document.querySelectorAll('#fertilizersBody tr').forEach(row => {
        const inputNameEl = row.querySelector('.input-name');
        const nameInput = inputNameEl.value;
        let matchedKey = inputNameEl.dataset.fertKey || "";
        if (!matchedKey) {
            for (const k in fertNames) {
                if (Object.values(fertNames[k]).includes(nameInput.trim())) {
                    matchedKey = k;
                    break;
                }
            }
        }
        fertilizers.push({
            key: matchedKey,
            name: nameInput,
            n: parseVal(row.querySelector('.val-n').value),
            no3: parseVal(row.querySelector('.val-no3').value),
            nh4: parseVal(row.querySelector('.val-nh4').value),
            p: parseVal(row.querySelector('.val-p').value),
            k: parseVal(row.querySelector('.val-k').value),
            ca: parseVal(row.querySelector('.val-ca').value),
            mg: parseVal(row.querySelector('.val-mg').value),
            s: parseVal(row.querySelector('.val-s').value),
            fe: parseVal(row.querySelector('.val-fe').value),
            mn: parseVal(row.querySelector('.val-mn').value),
            b: parseVal(row.querySelector('.val-b').value),
            zn: parseVal(row.querySelector('.val-zn').value),
            cu: parseVal(row.querySelector('.val-cu').value),
            mo: parseVal(row.querySelector('.val-mo').value),
            norm: parseVal(row.querySelector('.norm-input').value),
            ecFactor: parseVal(row.querySelector('.ec-factor-input').value)
        });
    });
    return fertilizers;
}

function saveToStorage() {
    if (isInitializing) return;

    const volume = parseVal(document.getElementById('tankVolume').value);
    const boostTankVol = parseVal(document.getElementById('boostTankVol') ? document.getElementById('boostTankVol').value : volume) || volume;
    const bgEc = readEc('bgEc');
    const curPh = parseVal(document.getElementById('curPh').value);
    const targetPh = parseVal(document.getElementById('targetPh').value);
    const curEc = readEc('curEc');
    const targetEc = readEc('targetEc');
    const waterCurEc = readEc('waterCurEc');
    const waterTargetEc = readEc('waterTargetEc');
    const waterCa = parseVal($('waterCa').value);
    const waterMg = parseVal($('waterMg').value);
    const waterCurVol = parseVal(document.getElementById('waterCurVol').value);
    const waterTargetVol = parseVal(document.getElementById('waterTargetVol').value);

    const targetElements = getTargetElementsBase();
    const fertilizers = getFertilizersFromTable();

    const selectedProfile = document.getElementById('presetProfile').value || 'custom';
    const data = { tankVolume: volume, boostTankVol, bgEc, curPh, targetPh, curEc, targetEc, waterCurEc, waterTargetEc, waterCurVol, waterTargetVol, waterCa, waterMg, targetElements, fertilizers, selectedProfile };
    try {
        localStorage.setItem('hydro_calc_data', JSON.stringify(data));
    } catch (e) { reportStorageFail(); }
}


// Auto-fit: choose non-negative rates (g/L) so that the recipe matches the target profile as
// closely as possible in relative terms (weighted least squares, solved by coordinate descent).
// Composition and EC factors of the fertilizers are never changed, only the rates.
const FIT_ELEMENTS = [
    { key: 'n', label: 'N', w: 1 }, { key: 'no3', label: 'N-NO₃', w: 1 }, { key: 'nh4', label: 'N-NH₄', w: 0.4 },
    { key: 'p', label: 'P', w: 1 }, { key: 'k', label: 'K', w: 1 }, { key: 'ca', label: 'Ca', w: 1 },
    { key: 'mg', label: 'Mg', w: 1 }, { key: 's', label: 'S', w: 0.6 }, { key: 'fe', label: 'Fe', w: 0.5 },
    { key: 'mn', label: 'Mn', w: 0.3 }, { key: 'b', label: 'B', w: 0.3 }, { key: 'zn', label: 'Zn', w: 0.3 },
    { key: 'cu', label: 'Cu', w: 0.3 }, { key: 'mo', label: 'Mo', w: 0.3 }
];

function autoFitNorms() {
    const note = document.getElementById('autoFitNote');
    const show = text => { note.textContent = text; note.style.display = 'block'; };
    const te = getTargetElementsBase();
    const ferts = getFertilizersFromTable();
    const rowsEl = document.querySelectorAll('#fertilizersBody tr');
    // What the tap water already supplies is subtracted from the targets (mg/L -> mg/100 ml).
    const water = { ca: parseVal($('waterCa').value) / 10, mg: parseVal($('waterMg').value) / 10 };
    if (!ferts.length) return show(t('autoFitNoFerts'));
    const fit = Calc.fitRates(te, ferts, FIT_ELEMENTS, water);
    if (!fit.elements.length) {
        const excess = FIT_ELEMENTS.filter(e => te[e.key] > 0 && (water[e.key] || 0) > te[e.key] * 1.05)
            .map(e => fitPair(e, water[e.key] || 0, te[e.key]));
        return show(excess.length ? t('autoFitExcess', { list: excess.join('; ') }) : t('autoFitNoTargets'));
    }

    // Save the original rates as plain values, not DOM row references.
    // This remains usable even if the table rows are rebuilt before Undo is clicked.
    window.__autoFitUndo = [...rowsEl].map(row => row.querySelector('.norm-input').value);
    const undoButton = document.getElementById('undoAutoFitBtn');
    if (undoButton) {
        const labels = {
            uk: '↶ Скасувати автопідбір',
            ru: '↶ Отменить автоподбор',
            en: '↶ Undo auto-fit',
            fr: '↶ Annuler l’ajustement',
            de: '↶ Auto-Anpassung rückgängig',
            es: '↶ Deshacer ajuste'
        };
        undoButton.textContent = labels[currentLang] || labels.en;
        undoButton.hidden = false;
        undoButton.style.setProperty('display', 'inline-flex', 'important');
    }

    // Fertilizers that supply none of the targeted elements keep their current rate.
    window.__autoFitWriting = true;
    rowsEl.forEach((row, j) => {
        if (fit.covered[j]) row.querySelector('.norm-input').value = +fit.rates[j].toFixed(3);
    });
    window.__autoFitWriting = false;
    calculateAll();

    const fresh = getFertilizersFromTable();
    let devSum = 0;
    fit.elements.forEach(e => {
        const actual = fresh.reduce((acc, f) => acc + f.norm * (f[e.key] || 0), 0) + (water[e.key] || 0);
        const dev = Math.abs(actual - te[e.key]) / te[e.key] * 100;
        devSum += dev;
    });
    const avg = (devSum / fit.elements.length).toFixed(1);
    // Check every target after fitting, including elements excluded from optimization
    // because the source water already exceeds their target.
    const high = [], low = [];
    FIT_ELEMENTS.filter(e => te[e.key] > 0).forEach(e => {
        const actual = fresh.reduce((acc, f) => acc + f.norm * (f[e.key] || 0), 0) + (water[e.key] || 0);
        const dev = (actual - te[e.key]) / te[e.key] * 100;
        // A few percent of a trace element is rounding, not an overdose.
        if (dev > (MICRO_KEYS.includes(e.key) ? 25 : 5)) high.push(fitPair(e, actual, te[e.key]));
        if (dev < -25) low.push(fitPair(e, actual, te[e.key]));
    });
    show([t('autoFitDone', { avg }),
        high.length ? t('autoFitExcess', { list: high.join('; ') }) : '',
        low.length ? t('autoFitLow', { list: low.join('; ') }) : ''].filter(Boolean).join(' '));
}

const MICRO_KEYS = ['fe', 'mn', 'b', 'zn', 'cu', 'mo'];
function fitPair(e, actual, target) {
    const dec = e.key === 'mo' ? 4 : (e.key !== 'fe' && MICRO_KEYS.includes(e.key) ? 3 : 2);
    return `${e.label}: ${actual.toFixed(dec)} / ${target.toFixed(dec)}`;
}

function undoAutoFitNorms() {
    const snapshot = window.__autoFitUndo;
    if (!Array.isArray(snapshot) || !snapshot.length) return;
    const currentRows = document.querySelectorAll('#fertilizersBody tr');
    window.__autoFitWriting = true;
    currentRows.forEach((row, index) => {
        const input = row.querySelector('.norm-input');
        if (input && index < snapshot.length) input.value = snapshot[index];
    });
    window.__autoFitWriting = false;
    clearAutoFitUndo();
    calculateAll();
}

function clearAutoFitUndo() {
    window.__autoFitUndo = null;
    const button = document.getElementById('undoAutoFitBtn');
    if (button) {
        button.hidden = true;
        button.style.setProperty('display', 'none', 'important');
    }
}

document.addEventListener('input', event => {
    if (window.__autoFitWriting) return;
    if (event.target && event.target.matches('#fertilizersBody .norm-input')) {
        clearAutoFitUndo();
    }
});

function copyResults(listId, titleKey) {
    const listEl = document.getElementById(listId);
    let textToCopy = t(titleKey) + "\n";
    const items = listEl.querySelectorAll('.recipe-item-row, li');
    items.forEach(item => {
        let line;
        if (item.classList.contains('recipe-item-row') && item.children.length >= 3) {
            const [nm, tank, perL] = [...item.children].map(c => c.textContent.replace(/\s+/g, ' ').trim());
            line = `${nm.replace(/:$/, '')}: ${t('copyTank')} ${tank} | ${t('copyPerL')} ${perL}`;
        } else {
            line = item.textContent.replace(/\s+/g, ' ').trim();
        }
        textToCopy += "• " + line + "\n";
    });

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(() => {
            alert(t('alertCopied'));
        }).catch(() => {
            fallbackCopy(textToCopy);
        });
    } else {
        fallbackCopy(textToCopy);
    }
}

function fallbackCopy(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    let ok = false;
    try {
        ok = document.execCommand('copy');
    } catch (err) {
        ok = false;
    }
    document.body.removeChild(textArea);
    alert(ok ? t('alertCopied') : t('alertCopyFail'));
}

function exportReport() {
    const unitL = t('unitLiter');
    const unitG = t('unitG');
    const unitGL = t('unitGL');
    const volume = parseVal(document.getElementById('tankVolume').value);

    let report = `=== ${t('repTitle')} ===\n\n`;
    if (APP_VERSION) report += `${t('versionLabel')}: ${APP_VERSION}\n\n`;
    report += `${t('repTank')}: ${document.getElementById('tankVolume').value} ${unitL}\n`;
    report += `${t('repBgEc')}: ${document.getElementById('bgEc').value} ${ecLabel()}\n`;
    report += `pH: ${document.getElementById('curPh').value} (${t('targetWord')}: ${document.getElementById('targetPh').value})\n`;
    report += `${t('acidType')}: ${document.getElementById('acidType').selectedOptions[0].textContent} (${document.getElementById('acidPct').value}%), ${t('acidAlk')}: ${document.getElementById('acidAlk').value} ${alkUnitText()}\n`;
    report += `${t('repTotalEc')}: ${document.getElementById('resTotalEc').textContent} ${ecLabel()}\n\n`;

    report += `--- ${t('repDoses')} ---\n`;
    document.querySelectorAll('#fertilizersBody tr').forEach(row => {
        const name = row.querySelector('.input-name').value;
        const norm = parseVal(row.querySelector('.norm-input').value);
        const total = (norm * volume).toFixed(2);
        report += `• ${name}: ${t('copyTank')}: ${total} ${unitG} | ${t('copyPerL')}: ${norm} ${unitGL}\n`;
    });

    const phResultBox = document.getElementById('phCorrectionResult');
    if (phResultBox && phResultBox.style.display !== 'none') {
        report += `\n--- ${t('phHeaderTitle').replace(/:$/, '')} ---\n`;
        const adviceHtml = document.getElementById('phAdviceText').innerHTML.replace(/<br\s*\/?>/gi, '\n');
        const adviceText = new DOMParser().parseFromString(adviceHtml, 'text/html').body.textContent;
        report += adviceText.split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n') + '\n';
    }

    report += `\n--- ${t('repBlock2')} ---\n`;
    report += t('repCurTarget', { cur: document.getElementById('curEc').value + ' ' + ecLabel(), target: document.getElementById('targetEc').value + ' ' + ecLabel() }) + '\n';
    document.querySelectorAll('#boostSaltsList li').forEach(li => {
        report += `${li.textContent.replace(/\s+/g, ' ').trim()}\n`;
    });

    report += `\n--- ${t('repBlock3')} ---\n`;
    report += t('repWater', { cur: document.getElementById('waterCurVol').value, target: document.getElementById('waterTargetVol').value, u: unitL }) + '\n';
    document.querySelectorAll('#waterSaltsList li').forEach(li => {
        report += `${li.textContent.replace(/\s+/g, ' ').trim()}\n`;
    });

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    a.download = `Hydroponics_Report_${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.txt`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatComparison(actual, target, decimals = 1) {
    if (target <= 0) return `<span class="val-diff-none">${actual.toFixed(decimals)}</span>`;
    const diffPercent = ((actual - target) / target) * 100;
    const absDiff = Math.abs(diffPercent);

    let cssClass = "val-diff-ok";
    if (absDiff > 25) {
        cssClass = "val-diff-danger";
    } else if (absDiff > 15) {
        cssClass = "val-diff-warn";
    }
    return `<span class="${cssClass}">${actual.toFixed(decimals)}</span>`;
}

const ACID_PRESETS = {
    phos:   { pct: 85, rho: 1.685, m: 98.0,   n: 1, mass: 30.974, noteKey: 'acidAddsP' },
    nitric: { pct: 60, rho: 1.37,  m: 63.01,  n: 1, mass: 14.007, noteKey: 'acidAddsN' },
    sulf:   { pct: 96, rho: 1.84,  m: 98.08,  n: 2, mass: 32.06,  noteKey: 'acidAddsS' }
};

// A pH-down acid also feeds the solution: H3PO4 brings P, HNO3 brings N, H2SO4 brings S.
// One mole of acid carries one atom of its element, so moles = equivalents / basicity.
function acidNutrientNote(ml, volume) {
    const preset = ACID_PRESETS[document.getElementById('acidType').value];
    const a = acidState();
    if (!preset || !(ml > 0) || !(volume > 0) || !(a.eqMl > 0) || !(preset.n > 0)) return '';
    const mgL = (ml * a.eqMl / preset.n) * preset.mass * 1000 / volume;
    return mgL >= 0.5 ? '<br>' + t(preset.noteKey, { mg: mgL.toFixed(1) }) : '';
}
const ACID_IDS = ['acidType', 'acidPct', 'acidDensity', 'acidMolar', 'acidBasic', 'acidAlkUnit', 'acidAlk', 'acidDose', 'baseType', 'basePct', 'baseDensity', 'phSample']
    .filter(id => document.getElementById(id));     // a page of the previous release may lack the newest field
const PKA1 = 6.35;

function applyAcidPreset() {
    const p = ACID_PRESETS[document.getElementById('acidType').value];
    if (!p) return;
    document.getElementById('acidPct').value = p.pct;
    document.getElementById('acidDensity').value = p.rho;
    document.getElementById('acidMolar').value = p.m;
    document.getElementById('acidBasic').value = p.n;
}

// Typing another strength must change the density too, otherwise the dose comes out too small.
function syncDensity(kind) {
    const base = kind === 'base';
    const rho = Calc.solutionDensity(base ? 'koh' : $('acidType').value, parseVal($(base ? 'basePct' : 'acidPct').value));
    if (rho !== null) $(base ? 'baseDensity' : 'acidDensity').value = rho;
}

function saveAcid() {
    if (isInitializing) return;
    try {
        const o = {};
        ACID_IDS.forEach(id => o[id] = document.getElementById(id).value);
        localStorage.setItem('hydro_acid', JSON.stringify(o));
    } catch (e) {}
}

function loadAcid() {
    try {
        const o = JSON.parse(localStorage.getItem('hydro_acid') || 'null');
        if (o) ACID_IDS.forEach(id => { if (o[id] !== undefined) document.getElementById(id).value = o[id]; });
        const sel = document.getElementById('acidType');
        if (!ACID_PRESETS[sel.value]) { sel.value = 'phos'; applyAcidPreset(); }
        // Saved by an older version: another strength, but still the density of the preset.
        const p = ACID_PRESETS[sel.value];
        if (parseVal($('acidPct').value) !== p.pct && parseVal($('acidDensity').value) === p.rho) syncDensity('acid');
        if (parseVal($('basePct').value) !== 45 && parseVal($('baseDensity').value) === 1.456) syncDensity('base');
    } catch (e) {}
}

let NUT = { pMmol: 0, nh4Mmol: 0, no3Mmol: 0 };

function nutrientLoad() {
    let p = 0, nh4 = 0, no3 = 0;
    document.querySelectorAll('#fertilizersBody tr').forEach(row => {
        const norm = parseVal(row.querySelector('.norm-input').value);
        p += norm * parseVal(row.querySelector('.val-p').value);
        nh4 += norm * parseVal(row.querySelector('.val-nh4').value);
        no3 += norm * parseVal(row.querySelector('.val-no3').value);
    });
    return { pMmol: p * 10 / 30.974, nh4Mmol: nh4 * 10 / 14.007, no3Mmol: no3 * 10 / 14.007 };
}

// What the user measured: source water (default) or the finished solution. See buffers() in calc.js.
function phSample() {
    return ($('phSample') || {}).value === 'solution' ? 'solution' : 'water';
}

function phAfterDose(dose, curPh, volume) {
    const a = acidState();
    return Calc.phAfterDose({ dose, curPh, volume, eqMl: a.eqMl, alkEq: a.alkEq, pMmol: NUT.pMmol, sample: phSample() });
}

function updateFertInfo(curPh, targetPh, volume) {
    const box = document.getElementById('phFertInfo');
    const n = NUT.nh4Mmol + NUT.no3Mmol;
    let html = '';
    let key = 'none';
    if (n <= 0 && NUT.pMmol <= 0) {
        html += t('phFertNone');
    } else {
        if (n > 0) {
            const share = NUT.nh4Mmol / n * 100;
            key = share < 8 ? 'trendBase' : (share <= 25 ? 'trendOk' : (share <= 35 ? 'trendAcid' : 'trendHigh'));
            html += (html ? '<br>' : '') + t('phFertN', { share: share.toFixed(0), trend: t(key) });
        }
        // Real effect of the phosphate on the dose shown: with it minus without it.
        if (NUT.pMmol > 0 && targetPh > 0 && curPh > targetPh) {
            const withP = acidNeededMl(curPh, targetPh, volume);
            const diff = withP === null ? 0 : withP - acidNeededMl(curPh, targetPh, volume, 0);
            if (Math.abs(diff) >= 0.05) {
                html += (html ? '<br>' : '') + t(diff < 0 ? 'phFertP' : 'phFertPMore', { ml: Math.abs(diff).toFixed(2) });
            }
        }
    }
    box.dataset.trend = key;
    box.innerHTML = html;
}

function acidState() {
    const pct = parseVal(document.getElementById('acidPct').value);
    const rho = parseVal(document.getElementById('acidDensity').value);
    const m = parseVal(document.getElementById('acidMolar').value);
    const n = parseVal(document.getElementById('acidBasic').value);
    const alk = alkToMgL(parseVal(document.getElementById('acidAlk').value), document.getElementById('acidAlkUnit').value);
    return { eqMl: m > 0 ? (pct / 100) * rho / m * n : 0, alkEq: alk / 50000 };
}

const ALK_TO_MGL = { mgl: 1, dh: 17.848, meq: 50 };

function alkToMgL(v, unit) { return v * (ALK_TO_MGL[unit] || 1); }

function alkUnitText() {
    const u = document.getElementById('acidAlkUnit').value;
    return u === 'dh' ? '°dH' : (u === 'meq' ? t('unitMeq') : t('unitMgL'));
}

function changeAlkUnit() {
    const sel = document.getElementById('acidAlkUnit');
    const input = document.getElementById('acidAlk');
    const prev = sel.dataset.prev || 'mgl';
    const mgL = alkToMgL(parseVal(input.value), prev);
    input.value = +(mgL / ALK_TO_MGL[sel.value]).toFixed(2);
    sel.dataset.prev = sel.value;
    calculateAll();
}

function acidNeededMl(curPh, targetPh, volume, pMmol = NUT.pMmol) {
    const a = acidState();
    return Calc.acidNeededMl({ curPh, targetPh, volume, eqMl: a.eqMl, alkEq: a.alkEq, pMmol, sample: phSample() });
}

// Base (to raise pH): KOH solution is dosed in ml, KHCO3 powder in g.
function baseState() {
    const type = $('baseType').value === 'khco3' ? 'khco3' : 'koh';
    const pct = parseVal($('basePct').value);
    const rho = parseVal($('baseDensity').value);
    const eqPerUnit = type === 'khco3' ? 1 / Calc.KHCO3_EQ_WEIGHT : (pct > 0 && rho > 0 ? (pct / 100) * rho / Calc.KOH_EQ_WEIGHT : 0);
    return { type, eqPerUnit };
}

function baseDose(curPh, targetPh, volume) {
    const b = baseState();
    const a = acidState();
    return Calc.baseNeeded({ curPh, targetPh, volume, eqPerUnit: b.eqPerUnit, alkEq: a.alkEq, pMmol: NUT.pMmol, sample: phSample() });
}

function chooseBase(v) {
    $('baseType').value = v;
    calculateAll();
}

function acidResultHtml(curPh, volume) {
    const dose = parseVal(document.getElementById('acidDose').value);
    if (dose <= 0 || volume <= 0) return '';
    const r = phAfterDose(dose, curPh, volume);
    if (!r) return '<br>' + t('acidNoAlk');
    if (r.exhausted) return '<br>' + t('acidExhausted');
    return '<br>' + t('acidResult', { dose: dose, ph: r.ph.toFixed(2) });
}

function finalPhValue(curPh, targetPh, volume) {
    const dose = parseVal(document.getElementById('acidDose').value);
    if (dose > 0 && volume > 0) {
        const r = phAfterDose(dose, curPh, volume);
        return r ? r.ph : curPh;
    }
    // With no dose entered this is a projection: "the pH you reach if you follow the advice".
    // That only holds when the advice itself is computable, so fall back to the measured pH
    // whenever the carbonate model cannot run (no alkalinity, no acid spec, no volume).
    if (curPh > targetPh && volume > 0 && acidNeededMl(curPh, targetPh, volume) !== null) {
        return targetPh;
    }
    if (curPh < targetPh && volume > 0) {
        const bd = baseDose(curPh, targetPh, volume);
        if (bd && !bd.unreachable) return targetPh;
    }
    return curPh;
}

function updateHeaderPh(curPh, targetPh, volume) {
    const box = document.getElementById('headerPhBox');
    const out = document.getElementById('headerTotalPh');
    if (!(curPh > 0)) { out.textContent = '—'; box.dataset.state = 'none'; return; }
    const ph = finalPhValue(curPh, targetPh, volume);
    out.textContent = ph.toFixed(2);
    const dose = parseVal(document.getElementById('acidDose').value);
    const over = dose > 0 ? phAfterDose(dose, curPh, volume) : null;
    if (over && over.exhausted) { out.textContent = '< 4.5'; box.dataset.state = 'bad'; return; }
    const d = targetPh > 0 ? Math.abs(ph - targetPh) : null;
    box.dataset.state = d === null ? 'none' : (d <= 0.2 ? 'ok' : (d <= 0.5 ? 'warn' : 'bad'));
}

function phVisual(status, ml, unitText) {
    const box = document.getElementById('phCorrectionResult');
    box.dataset.status = status;
    const pos = v => Math.min(100, Math.max(0, (v - 3) / 6 * 100)) + '%';
    document.getElementById('phPinNow').style.left = pos(parseVal(document.getElementById('curPh').value));
    document.getElementById('phPinGoal').style.left = pos(parseVal(document.getElementById('targetPh').value));
    const label = document.getElementById('phBigLabel');
    const num = document.getElementById('phBigNum');
    const unit = document.getElementById('phBigUnit');
    if (status === 'ok') {
        label.textContent = t('phAllGood'); num.textContent = '✓'; unit.textContent = '';
    } else if (parseVal(document.getElementById('tankVolume').value) <= 0) {
        label.textContent = t('phNeedVolume'); num.textContent = '—'; unit.textContent = '';
        document.getElementById('phAdviceText').textContent = t('phNeedVolume');
    } else {
        const noDose = (ml === null || ml === undefined);
        label.textContent = t(noDose ? 'phCantCalc' : (status === 'down' ? 'phDoseAdd' : 'phDoseAddUp'));
        if (noDose) { num.textContent = '—'; unit.textContent = ''; }
        else { num.textContent = ml; unit.textContent = unitText || t('unitMl'); }
    }
}

// calculateAll used to be one ~250-line function. A single bad identifier in the middle
// (dMg) threw and silently killed every section after it, including the whole EC tab and
// the table build in initTable. The work is now split per panel and each panel is guarded,
// so one broken section can no longer blank the rest of the app.
function runSection(name, fn) {
    try {
        return fn();
    } catch (err) {
        console.error('[hydro] section "' + name + '" failed:', err);
        return null;
    }
}

function readCalcContext() {

    const volume = parseVal(document.getElementById('tankVolume').value);
    const boostVolume = parseVal(document.getElementById('boostTankVol') ? document.getElementById('boostTankVol').value : volume) || volume;
    const bgEc = readEc('bgEc');
    const targetEcVal = readEc('targetEc');

    return { volume, boostVolume, bgEc, targetEcVal };
}

function renderPhPanel(ctx) {
    const volume = ctx.volume;
    const curPh = parseVal(document.getElementById('curPh').value);
    const targetPh = parseVal(document.getElementById('targetPh').value);
    const phBox = document.getElementById('phCorrectionResult');
    const phAdvice = document.getElementById('phAdviceText');

    if (curPh > 0 && targetPh > 0) {
        const phDiff = curPh - targetPh;
        phBox.style.display = 'block';
        
        if (Math.abs(phDiff) < 0.05) {
            phAdvice.textContent = t('phNorm');
            phVisual('ok');
        } else if (phDiff > 0) {
            const need = acidNeededMl(curPh, targetPh, volume);
            if (need === null) {
                // Without alkalinity, acid spec or volume the carbonate model cannot run.
                // A guessed millilitre figure here would be dangerous, so name what is missing.
                phAdvice.innerHTML = t('phNeedAlk');
                phVisual('down', null);
            } else {
                const acidMl = need.toFixed(2);
                phAdvice.innerHTML = t('phAcid', { diff: phDiff.toFixed(1), ml: acidMl, vol: volume, from: curPh.toFixed(1), to: targetPh.toFixed(1) })
                    + acidNutrientNote(need, volume);
                phVisual('down', acidMl);
            }
        } else {
            const bd = baseDose(curPh, targetPh, volume);
            const bs = baseState();
            if (bd === null) {
                phAdvice.innerHTML = t('phBaseNeedAlk');
                phVisual('up', null);
            } else if (bd.unreachable) {
                phAdvice.innerHTML = t('phBaseUnreach', { to: targetPh.toFixed(1) });
                phVisual('up', null);
            } else {
                const isG = bs.type === 'khco3';
                const amt = bd.amount.toFixed(isG ? 1 : 2);
                const unit = t(isG ? 'unitG' : 'unitMl');
                phAdvice.innerHTML = t('phBaseDose', { from: curPh.toFixed(1), to: targetPh.toFixed(1), vol: volume, amt, unit, name: t(isG ? 'baseNameKhco3' : 'baseNameKoh') })
                    + (bd.kMgL >= 1 ? '<br>' + t('phBaseK', { mg: Math.round(bd.kMgL) }) : '')
                    + '<br><i>' + t('phBaseAlkNote') + '</i>';
                phVisual('up', amt, unit);
            }
        }
        const doseBox = document.getElementById('phDoseResult');
        if (doseBox) doseBox.innerHTML = acidResultHtml(curPh, volume).replace(/^<br>/, '');
        updateHeaderPh(curPh, targetPh, volume);
    } else {
        phBox.style.display = 'none';
        const doseBox2 = document.getElementById('phDoseResult');
        if (doseBox2) doseBox2.innerHTML = '';
        updateHeaderPh(curPh, 0, volume);
    }

    updateFertInfo(curPh, targetPh, volume);
}

function renderRecipeAndNutrients(ctx) {
    const volume = ctx.volume;
    const bgEc = ctx.bgEc;
    const boostVolume = ctx.boostVolume;
    const targetEcVal = ctx.targetEcVal;
    const targetEcLabel = document.getElementById('displayTargetEcLabel');
    if (targetEcLabel) targetEcLabel.textContent = fmtEc(targetEcVal);

    document.getElementById('recipeHeaderTitle').textContent = `${t('recipeTitle')} (${volume} ${t('unitLiter')}) ${t('recipeAndPerL')}`;

    const rows = document.querySelectorAll('#fertilizersBody tr');
    let totalEcGain = 0;
    
    let sumN = 0, sumNo3 = 0, sumNh4 = 0, sumP = 0, sumK = 0, sumCa = 0, sumMg = 0, sumS = 0;
    let sumFe = 0, sumMn = 0, sumB = 0, sumZn = 0, sumCu = 0, sumMo = 0;

    let fertilizerDataList = [];
    const noEcNames = [];
    let mainTankHtml = '';

    rows.forEach(row => {
        const name = row.querySelector('.input-name').value;
        const norm = parseVal(row.querySelector('.norm-input').value);
        const ecFactor = parseVal(row.querySelector('.ec-factor-input').value);
        const totalWeight = norm * volume;

        const nVal = parseVal(row.querySelector('.val-n').value);
        const no3Val = parseVal(row.querySelector('.val-no3').value);
        const nh4Val = parseVal(row.querySelector('.val-nh4').value);
        const pVal = parseVal(row.querySelector('.val-p').value);
        const kVal = parseVal(row.querySelector('.val-k').value);
        const caVal = parseVal(row.querySelector('.val-ca').value);
        const mgVal = parseVal(row.querySelector('.val-mg').value);
        const sVal = parseVal(row.querySelector('.val-s').value);
        
        const feVal = parseVal(row.querySelector('.val-fe').value);
        const mnVal = parseVal(row.querySelector('.val-mn').value);
        const bVal = parseVal(row.querySelector('.val-b').value);
        const znVal = parseVal(row.querySelector('.val-zn').value);
        const cuVal = parseVal(row.querySelector('.val-cu').value);
        const moVal = parseVal(row.querySelector('.val-mo').value);

        sumN += norm * nVal;
        sumNo3 += norm * no3Val;
        sumNh4 += norm * nh4Val;
        sumP += norm * pVal;
        sumK += norm * kVal;
        sumCa += norm * caVal;
        sumMg += norm * mgVal;
        sumS += norm * sVal;

        sumFe += norm * feVal;
        sumMn += norm * mnVal;
        sumB += norm * bVal;
        sumZn += norm * znVal;
        sumCu += norm * cuVal;
        sumMo += norm * moVal;

        totalEcGain += norm * ecFactor;

        if (norm > 0 && !(ecFactor > 0) && Calc.ecEstimate({ no3: no3Val, nh4: nh4Val, p: pVal, k: kVal, ca: caVal, mg: mgVal, s: sVal }) > 0.05) noEcNames.push(name);

        fertilizerDataList.push({ name: name, norm: norm, totalWeight: totalWeight, boostTotalWeight: norm * boostVolume });
        
        const unitG = t('unitG');
        const unitGL = t('unitGL');

        mainTankHtml += `
            <div class="recipe-item-row">
                <div class="recipe-name-col">${escapeHtml(name)}</div>
                <div class="qty">${totalWeight.toFixed(2)} ${unitG}</div>
                <div class="qty-sub">${norm} ${unitGL}</div>
            </div>
        `;
    });

    document.getElementById('mainTankSaltsList').innerHTML = mainTankHtml;

    const ecGainRaw = totalEcGain;
    totalEcGain = Math.round(totalEcGain * 100) / 100;
    const totalEc = Math.round((bgEc + totalEcGain) * 100) / 100;

    document.getElementById('resEcGain').textContent = fmtEc(totalEcGain);
    document.getElementById('resTotalEc').textContent = fmtEc(totalEc);
    document.getElementById('headerTotalEc').textContent = fmtEc(totalEc);

    const uMult = targetUnitMode === 'mgl' ? 10 : 1;
    const DEC_BY_TIER = targetUnitMode === 'mgl'
        ? { macro: 0, fe: 1, micro: 2, mo: 3 }
        : { macro: 1, fe: 2, micro: 3, mo: 4 };
    const dMacro = DEC_BY_TIER.macro;

    // Tap water already carries Ca and Mg (mg/L -> mg/100 ml, the base unit of the targets).
    const waterCaBase = parseVal($('waterCa').value) / 10;
    const waterMgBase = parseVal($('waterMg').value) / 10;
    sumCa += waterCaBase;
    sumMg += waterMgBase;
    const tapNote = $('waterTapNote');
    if (tapNote) {
        tapNote.style.display = (waterCaBase > 0 || waterMgBase > 0) ? 'block' : 'none';
        tapNote.textContent = t('waterTapNote', { ca: (waterCaBase * (targetUnitMode === 'mgl' ? 10 : 1)).toFixed(targetUnitMode === 'mgl' ? 0 : 1), mg: (waterMgBase * (targetUnitMode === 'mgl' ? 10 : 1)).toFixed(targetUnitMode === 'mgl' ? 0 : 1) });
    }

    const sums = {
        n: sumN, no3: sumNo3, nh4: sumNh4, p: sumP, k: sumK, ca: sumCa, mg: sumMg, s: sumS,
        fe: sumFe, mn: sumMn, b: sumB, zn: sumZn, cu: sumCu, mo: sumMo
    };

    TARGET_FIELDS.forEach(f => {
        const suffix = f.id.slice('target'.length);
        const dec = DEC_BY_TIER[f.tier];
        const target = parseVal(document.getElementById(f.id).value);
        const actualEl = document.getElementById('f' + suffix);
        const targetEl = document.getElementById('t' + suffix);
        if (actualEl) actualEl.innerHTML = formatComparison((sums[f.key] || 0) * uMult, target, dec);
        if (targetEl) targetEl.textContent = target.toFixed(dec);
    });

    const nitrogenSum = sumNo3 + sumNh4;
    const validationBox = document.getElementById('validationWarning');
    const absDiffN = Math.abs(nitrogenSum - sumN);
    const relDiffN = sumN > 0 ? (absDiffN / sumN) * 100 : 0;
    
    const msgs = [];
    if (noEcNames.length) msgs.push(t('ecMissing', { list: escapeHtml(noEcNames.join(', ')) }));
    if (sumN - nitrogenSum > 1.5 && relDiffN > 5) {
        msgs.push(t('nitrogenAmide', { amide: ((sumN - nitrogenSum) * uMult).toFixed(dMacro), n: (sumN * uMult).toFixed(dMacro) }));
    } else if (absDiffN > 1.5 && relDiffN > 5) {
        msgs.push(t('nitrogenImbalance', {
            no3: (sumNo3 * uMult).toFixed(dMacro),
            nh4: (sumNh4 * uMult).toFixed(dMacro),
            sum: (nitrogenSum * uMult).toFixed(dMacro),
            n: (sumN * uMult).toFixed(dMacro)
        }));
    }
    const tN = parseVal(document.getElementById('targetN').value);
    const tForms = parseVal(document.getElementById('targetNo3').value) + parseVal(document.getElementById('targetNh4').value);
    if (tN > 0 && tForms > 0 && Math.abs(tN - tForms) > tN * 0.05) {
        msgs.push(t('targetNMismatch', { n: tN.toFixed(dMacro), sum: tForms.toFixed(dMacro) }));
    }
    validationBox.style.display = msgs.length ? 'block' : 'none';
    validationBox.innerHTML = msgs.join('<br>');

    if (sumNh4 === 0 && sumNo3 === 0) {
        document.getElementById('resRatio').textContent = t('noNitrogen');
    } else if (sumNh4 === 0) {
        document.getElementById('resRatio').textContent = t('nitrateOnly');
    } else {
        let ratioVal = (sumNo3 / sumNh4).toFixed(1);
        document.getElementById('resRatio').textContent = `1:${ratioVal}`;
    }

    // Dose ratios downstream use the unrounded gain: a small recipe gain must not round to 0.
    return { totalEcGain: ecGainRaw, fertilizerDataList, uMult, dMacro };
}

function renderEcBoost(ctx, recipe) {
    const totalEcGain = recipe.totalEcGain;
    const fertilizerDataList = recipe.fertilizerDataList;
    const curEc = readEc('curEc');
    const targetEc = readEc('targetEc');
    document.getElementById('boostCurrentEcDisplay').textContent = fmtEc(curEc);
    document.getElementById('boostTargetEcDisplay').textContent = fmtEc(targetEc);
    
    const ecDiff = targetEc - curEc;
    const banner = document.getElementById('boostStatusBanner');
    
    if (ecDiff <= 0) {
        document.getElementById('boostEcNeeded').textContent = t('boostNormal');
        banner.classList.add('is-ok');
    } else {
        document.getElementById('boostEcNeeded').textContent = fmtEc(ecDiff);
        banner.classList.remove('is-ok');
    }

    const boostRatio = (totalEcGain > 0 && ecDiff > 0) ? (ecDiff / totalEcGain) : 0;
    let boostHtml = '';
    const unitG = t('unitG');
    if (ecDiff <= 0) {
        boostHtml = `<li><b>${t('boostOk')}</b></li>`;
    } else if (totalEcGain <= 0) {
        boostHtml = `<li>${t('noRecipeEc')}</li>`;
    } else {
        fertilizerDataList.forEach(item => {
            let boostWeight = (item.boostTotalWeight * boostRatio).toFixed(2);
            boostHtml += `<li>${escapeHtml(item.name)}: <b class="g">${boostWeight} ${unitG}</b></li>`;
        });
    }
    document.getElementById('boostSaltsList').innerHTML = boostHtml;
}

function renderWaterTopUp(ctx, recipe) {
    const bgEc = ctx.bgEc;
    const totalEcGain = recipe.totalEcGain;
    const fertilizerDataList = recipe.fertilizerDataList;
    const waterCurVol = parseVal(document.getElementById('waterCurVol').value);
    const waterTargetVolInput = parseVal(document.getElementById('waterTargetVol').value);
    const waterTargetVol = Math.max(waterCurVol, waterTargetVolInput);

    const waterCurEC = readEc('waterCurEc');
    const waterTargetEc = readEc('waterTargetEc');
    
    const waterToAdd = waterTargetVol - waterCurVol;
    const unitL = t('unitLiter');
    const unitG = t('unitG');
    document.getElementById('waterAddNeededDisplay').textContent = (waterToAdd >= 0 ? waterToAdd.toFixed(1) : "0.0") + ` ${unitL}`;
    document.getElementById('waterNewVolDisplay').textContent = waterTargetVol.toFixed(1);
    document.getElementById('displayTargetEcLabel').textContent = fmtEc(waterTargetEc);

    let waterListHtml = '';
    if (waterToAdd > 0) {
        waterListHtml += `<li>${t('waterAddClean')} <b>${waterToAdd.toFixed(2)} ${unitL}</b></li>`;
    } else {
        waterListHtml += `<li>${t('waterNotNeeded')}</li>`;
    }

    const currentSalts = waterCurVol * waterCurEC;
    const addedWaterSalts = (waterToAdd > 0 ? waterToAdd : 0) * bgEc;
    const totalSaltsAfterWater = currentSalts + addedWaterSalts;
    const ecAfterWater = waterTargetVol > 0 ? (totalSaltsAfterWater / waterTargetVol) : waterCurEC;

    let ecNeededDiff = waterTargetEc - ecAfterWater;

    if (ecNeededDiff <= 0) {
        if (waterTargetEc > 0) {
            waterListHtml += (-ecNeededDiff > 0.05)
                ? `<li>${t('waterTooHigh', { ec: fmtEc(ecAfterWater) + ' ' + ecLabel() })}</li>`
                : `<li>${t('waterReach')}</li>`;
        }
    } else {
        waterListHtml += (totalEcGain > 0) ? `<li>${t('waterAddFerts')}</li>` : `<li>${t('noRecipeEc')}</li>`;
        
        const saltBoostRatio = (totalEcGain > 0) ? (ecNeededDiff / totalEcGain) : 0;
        fertilizerDataList.forEach(item => {
            let addWeight = (item.norm * waterTargetVol * saltBoostRatio).toFixed(2);
            waterListHtml += `<li class="sub">${escapeHtml(item.name)}: <b class="g">${addWeight} ${unitG}</b></li>`;
        });
    }

    document.getElementById('waterSaltsList').innerHTML = waterListHtml;
}

// ---- pH tab: presentation only (no calculation lives here) ----
function chooseAcid(v) {
    document.getElementById('acidType').value = v;
    applyAcidPreset();
    calculateAll();
}

function setTargetPhQuick(v) {
    document.getElementById('targetPh').value = v;
    calculateAll();
}

function renderPhUx(ctx) {
    const curPh = parseVal(document.getElementById('curPh').value);
    const targetPh = parseVal(document.getElementById('targetPh').value);
    const alk = parseVal(document.getElementById('acidAlk').value);
    const unit = document.getElementById('acidAlkUnit').value;

    document.getElementById('needPh').classList.toggle('done', curPh > 0);
    document.getElementById('needAlk').classList.toggle('done', alk > 0);
    document.getElementById('needVol').classList.toggle('done', ctx.volume > 0);

    document.querySelectorAll('#phChips .ph-chip').forEach(c =>
        c.classList.toggle('active', Math.abs(parseFloat(c.dataset.ph) - targetPh) < 0.001));

    const acid = document.getElementById('acidType').value;
    document.querySelectorAll('.acid-card').forEach(c => {
        const on = c.dataset.acid === acid;
        c.classList.toggle('active', on);
        c.setAttribute('aria-checked', on ? 'true' : 'false');
    });

    const baseSel = $('baseType').value;
    document.querySelectorAll('[data-base]').forEach(c => {
        const on = c.dataset.base === baseSel;
        c.classList.toggle('active', on);
        c.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    const baseSpec = $('baseSpecLine');
    if (baseSpec) baseSpec.textContent = t('baseSpecLine', { pct: parseVal($('basePct').value) });

    const badge = document.getElementById('phAlkBadge');
    const mg = alkToMgL(alk, unit);
    let cat = 'alkNone';
    if (mg > 0) cat = mg < 50 ? 'alkSoft' : (mg < 150 ? 'alkMid' : (mg < 250 ? 'alkHard' : 'alkVHard'));
    badge.textContent = (mg > 0 && unit !== 'mgl' ? '\u2248 ' + Math.round(mg) + ' ' + t('unitMgL') + ' \u00b7 ' : '') + t(cat);
    badge.classList.toggle('warn', cat === 'alkNone');
    badge.style.display = 'inline-block';

    const specEl = document.getElementById('acidSpecLine');
    if (specEl) specEl.textContent = t('acidSpecLine', { pct: parseVal(document.getElementById('acidPct').value) });

    const missing = [];
    if (!(curPh > 0)) missing.push(t('needPh'));
    if (!(targetPh > 0)) missing.push(t('labelTargetPh'));
    if (!(alk > 0)) missing.push(t('needAlk'));
    if (!(ctx.volume > 0)) missing.push(t('needVol'));
    const missEl = document.getElementById('phMissing');
    if (missEl) missEl.textContent = missing.length ? t('phMissing', { items: missing.join(', ') }) : '';

    const resultBox = document.getElementById('phCorrectionResult');
    document.getElementById('phEmpty').style.display = resultBox.style.display === 'none' ? 'flex' : 'none';

    const steps = document.getElementById('phSteps');
    const dose = parseFloat(document.getElementById('phBigNum').textContent);
    if (resultBox.dataset.status === 'down' && dose > 0) {
        const u = ' ' + t('unitMl');
        const part = (dose / 3).toFixed(2) + u;
        steps.innerHTML = '<div class="ph-howto-title">' + t('phHowTitle') + '</div><ol><li>' + t('phHow1', { part: part }) +
            '</li><li>' + t('phHow2') + '</li><li>' + t('phHow3', { dose: dose.toFixed(2) + u }) + '</li></ol><div class="ph-safety">' + t('phSafety') + '</div>';
        steps.style.display = 'block';
    } else if (resultBox.dataset.status === 'up' && dose > 0) {
        const isG = baseState().type === 'khco3';
        const u = ' ' + t(isG ? 'unitG' : 'unitMl');
        const part = (dose / 3).toFixed(isG ? 1 : 2) + u;
        steps.innerHTML = '<div class="ph-howto-title">' + t('phHowTitle') + '</div><ol><li>' + t('phHowB1', { part: part }) +
            '</li><li>' + t('phHow2') + '</li><li>' + t('phHow3', { dose: dose.toFixed(isG ? 1 : 2) + u }) + '</li></ol><div class="ph-safety">' + t('phSafetyBase') + '</div>';
        steps.style.display = 'block';
    } else {
        steps.style.display = 'none';
    }

    // A dose typed earlier (or restored from storage) must never sit in a collapsed panel.
    if (parseVal(document.getElementById('acidDose').value) > 0) document.getElementById('phDoseCheck').open = true;
}

function calculateAll() {
    document.getElementById('acidAlkUnit').dataset.prev = document.getElementById('acidAlkUnit').value;
    document.getElementById('acidAlkUnitText').textContent = alkUnitText();
    saveToStorage();
    saveAcid();
    NUT = nutrientLoad();

    const ctx = readCalcContext();
    runSection('ph', () => renderPhPanel(ctx));
    runSection('ph-ux', () => renderPhUx(ctx));
    const recipe = runSection('recipe', () => renderRecipeAndNutrients(ctx))
        || { totalEcGain: 0, fertilizerDataList: [], uMult: 1, dMacro: 1 };
    runSection('ec-boost', () => renderEcBoost(ctx, recipe));
    runSection('water', () => renderWaterTopUp(ctx, recipe));
    runSection('calib', refreshCalibSelect);
    runSection('ab', () => renderAb(ctx));
}

function switchTab(name) {
    if (!['recipe', 'ph', 'ec', 'ab', 'log'].includes(name)) name = 'recipe';
    document.querySelectorAll('[data-tab]').forEach(el => el.classList.toggle('tab-hidden', el.dataset.tab !== name));
    document.querySelectorAll('[data-tabbtn]').forEach(b => b.classList.toggle('active', b.dataset.tabbtn === name));
    try { localStorage.setItem('hydro_tab', name); } catch (e) {}
    if (name === 'log') renderLog();
}

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
});
document.addEventListener('mousedown', e => {
    if (e.target.classList && e.target.classList.contains('modal-overlay')) e.target.classList.remove('active');
});

window.onload = function () {
    if (window.__LANG__ && i18n[window.__LANG__]) currentLang = window.__LANG__;
    // Opened straight from disk, a folder link has no index.html to fall back to.
    if (location.protocol === 'file:') {
        document.querySelectorAll('.lang-links a').forEach(a => {
            const h = a.getAttribute('href');
            if (h && /\/$/.test(h)) a.setAttribute('href', h + 'index.html');
        });
    }
    importSharedHash();
    initTable();
    $('logWhen').value = nowLocalInput();
    registerServiceWorker();
    lastTankVolume = document.getElementById('tankVolume').value;
    let tab = 'recipe';
    try { tab = localStorage.getItem('hydro_tab') || 'recipe'; } catch (e) {}
    switchTab(tab);
};


// =====================================================================
// EC calibration
// =====================================================================
function refreshCalibSelect() {
    const sel = $('calibFert');
    if (!sel) return;
    const rows = [...document.querySelectorAll('#fertilizersBody tr')];
    const names = rows.map(r => r.querySelector('.input-name').value);
    const sig = names.join('|');
    if (sel.dataset.sig === sig) return;
    sel.dataset.sig = sig;
    const prev = sel.value;
    sel.innerHTML = names.map((n, i) => `<option value="${i}">${escapeHtml(n || ('#' + (i + 1)))}</option>`).join('');
    if (prev !== '' && sel.querySelector(`option[value="${prev}"]`)) sel.value = prev;
}

function applyEcCalibration() {
    const note = $('calibNote');
    const show = text => { note.textContent = text; note.style.display = 'block'; };
    const rows = [...document.querySelectorAll('#fertilizersBody tr')];
    const row = rows[parseInt($('calibFert').value, 10)];
    if (!row) return;
    const measured = readEc('calibEc');
    const bg = readEc('bgEc');
    if (!(measured > bg)) return show(t('calibBad'));
    // 1 g in 1 L: the EC gain of the fertilizer equals the measured EC minus the water's own EC.
    const factor = +(measured - bg).toFixed(3);
    row.querySelector('.ec-factor-input').value = factor;
    show(t('calibDone', { name: row.querySelector('.input-name').value, val: factor }));
    calculateAll();
}

// =====================================================================
// A/B stock solutions
// =====================================================================
let abState = { over: {}, factor: 100, vol: 10 };

function loadAb() {
    try {
        const o = JSON.parse(localStorage.getItem('hydro_ab') || 'null');
        if (o && typeof o === 'object') abState = { over: o.over || {}, factor: o.factor || 100, vol: o.vol || 10 };
    } catch (e) {}
    $('abFactor').value = abState.factor;
    $('abStockVol').value = abState.vol;
}

function saveAb() {
    try { localStorage.setItem('hydro_ab', JSON.stringify(abState)); } catch (e) {}
}

function setAbTank(sel) {
    abState.over[sel.dataset.ab] = sel.value === 'A' ? 'A' : 'B';
    saveAb();
    calculateAll();
}

function renderAb(ctx) {
    const body = $('abBody');
    const warnBox = $('abWarnings');
    const resBox = $('abResult');
    $('abTankVol').value = ctx.volume;
    const factor = parseVal($('abFactor').value);
    const stockVol = parseVal($('abStockVol').value);
    if (!isInitializing) { abState.factor = factor || 100; abState.vol = stockVol; saveAb(); }

    const used = {};
    const items = getFertilizersFromTable().filter(f => f.norm > 0).map(f => {
        // Two rows of the same fertilizer are moved between the tanks separately.
        const base = f.key || f.name;
        used[base] = (used[base] || 0) + 1;
        const id = used[base] > 1 ? base + '#' + used[base] : base;
        return { id, name: f.name, norm: f.norm, ca: f.ca, p: f.p, s: f.s, tank: abState.over[id] || Calc.defaultTank(f) };
    });
    if (!items.length) {
        body.innerHTML = `<tr><td colspan="4" style="color:var(--ink-3)">${escapeHtml(t('abEmpty'))}</td></tr>`;
        warnBox.innerHTML = '';
        resBox.innerHTML = '';
        return;
    }
    const plan = Calc.stockPlan({ items, factor, stockVol, tankVol: ctx.volume });
    const unitG = t('unitG');
    body.innerHTML = items.map(it => {
        const grams = it.norm * (factor > 0 ? factor : 100) * stockVol;
        return `<tr><td>${escapeHtml(it.name)}</td><td>${it.norm}</td>
            <td><select data-ab="${escapeHtml(it.id)}" onchange="setAbTank(this)">
                <option value="A"${it.tank === 'A' ? ' selected' : ''}>A</option>
                <option value="B"${it.tank === 'B' ? ' selected' : ''}>B</option></select></td>
            <td><b>${grams.toFixed(1)} ${unitG}</b></td></tr>`;
    }).join('');

    const tankName = k => t(k === 'A' ? 'abTankA' : 'abTankB');
    const warns = plan.warnings.map(w => w.code === 'self' ? t('abWarnSelf', { name: w.name }) : w.code === 'conflict'
        ? t('abWarnConflict', { tank: tankName(w.tank) })
        : t('abWarnConc', { tank: tankName(w.tank), gl: plan.gPerL[w.tank].toFixed(0) }));
    warnBox.innerHTML = warns.length
        ? warns.map(w => `<div class="ab-warn">${escapeHtml(w)}</div>`).join('')
        : `<div class="ab-ok">${escapeHtml(t('abOk'))}</div>`;

    let html = '';
    ['A', 'B'].forEach(k => {
        if (!plan[k].length) return;
        html += `<div class="ab-tank"><h3>${escapeHtml(t('abTankLine', { tank: tankName(k), vol: stockVol, items: '' }).replace(/:\s*$/, ''))}</h3>`
            + plan[k].map(r => `<div class="row"><span>${escapeHtml(r.name)}</span><b>${r.grams.toFixed(1)} ${unitG}</b></div>`).join('') + '</div>';
    });
    if (ctx.volume > 0) {
        html += `<div class="ab-dose">${t('abDoseLine', { vol: ctx.volume, ml: plan.mlPerTank.toFixed(0), perL: plan.mlPerL.toFixed(1) })}</div>`;
    }
    resBox.innerHTML = '<h3 style="grid-column:1/-1;margin:0">' + escapeHtml(t('abResultTitle')) + '</h3>' + html;
}

// =====================================================================
// Measurement log + charts (two single-axis charts, never a dual axis)
// =====================================================================
const LOG_KEY = 'hydro_log_v1';
const LOG_SYSTEMS_KEY = 'hydro_log_systems_v1';
const LOG_ACTIVE_KEY = 'hydro_log_active_v1';
const LOG_DEFAULT_NAME = { uk: 'Моя система', ru: 'Моя система', en: 'My system', fr: 'Mon système', de: 'Mein System', es: 'Mi sistema' };

function readLogSystems() {
    try {
        const value = JSON.parse(localStorage.getItem(LOG_SYSTEMS_KEY) || 'null');
        if (Array.isArray(value) && value.length) { const valid = value.filter(s => s && typeof s.id === 'string' && Array.isArray(s.entries)); if (valid.length) return valid; }
    } catch (e) {}
    // One-time migration: preserve the existing journal in the first system.
    let legacy = [];
    try { const value = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); if (Array.isArray(value)) legacy = value; } catch (e) {}
    const initial = [{ id: 'system-default', name: LOG_DEFAULT_NAME[currentLang] || LOG_DEFAULT_NAME.en, entries: legacy }];
    try { localStorage.setItem(LOG_SYSTEMS_KEY, JSON.stringify(initial)); localStorage.setItem(LOG_ACTIVE_KEY, initial[0].id); } catch (e) {}
    return initial;
}
let logSystems = readLogSystems();
let activeLogSystemId = ''; try { activeLogSystemId = localStorage.getItem(LOG_ACTIVE_KEY) || ''; } catch (e) {} activeLogSystemId = activeLogSystemId || logSystems[0].id;
if (!logSystems.some(s => s.id === activeLogSystemId)) activeLogSystemId = logSystems[0].id;

function saveLogSystems() {
    try {
        localStorage.setItem(LOG_SYSTEMS_KEY, JSON.stringify(logSystems));
        localStorage.setItem(LOG_ACTIVE_KEY, activeLogSystemId);
    } catch (e) { toast(t('alertSaveFail')); }
}
function activeLogSystem() { return logSystems.find(s => s.id === activeLogSystemId) || logSystems[0]; }
function getLog() { const system = activeLogSystem(); return system ? system.entries : []; }
function setLog(entries) { const system = activeLogSystem(); if (system) { system.entries = entries; saveLogSystems(); } }
function logSystemDisplayName(system) {
    const defaultNames = Object.values(LOG_DEFAULT_NAME);
    return system && system.id === 'system-default' && defaultNames.includes(system.name)
        ? (LOG_DEFAULT_NAME[currentLang] || LOG_DEFAULT_NAME.en)
        : (system ? system.name : '');
}

function renderLogSystems() {
    const select = $('logSystemSelect');
    if (!select) return;
    select.innerHTML = logSystems.map(s => '<option value="' + escapeHtml(s.id) + '">' + escapeHtml(logSystemDisplayName(s)) + '</option>').join('');
    select.value = activeLogSystemId;
    const ui = LOG_UI_TEXT[currentLang] || LOG_UI_TEXT.en;
    $('logSystemAdd').textContent = '＋ ' + ui.add;
    $('logSystemRename').textContent = '✎ ' + ui.rename;
    $('logSystemDelete').textContent = '× ' + ui.remove;
    $('logSystemLabel').textContent = ui.system;
    const chartTitle = $('logChartTitle'); if (chartTitle) chartTitle.textContent = ui.chartTitle;
    const litersHead = $('logLitersHead'); if (litersHead) litersHead.textContent = ui.liters;
    const fertHead = $('logFertilizerHead'); if (fertHead) fertHead.textContent = ui.fertilizers;
    $('logTempLabel').textContent = ui.temp;
    $('logVolumeLabel').textContent = ui.volume;
    $('logFertilizerLabel').textContent = ui.fertilizer;
    $('logFertilizer').placeholder = ui.fertilizerHint;
}
function changeLogSystem(id) {
    if (!logSystems.some(s => s.id === id)) return;
    activeLogSystemId = id; saveLogSystems(); renderLogSystems(); renderLog();
}
function addLogSystem() {
    const name = prompt(logUiText('newSystemPrompt'), '');
    if (name === null) return;
    const clean = name.trim().slice(0, 60);
    if (!clean) return;
    const system = { id: 'system-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name: clean, entries: [] };
    logSystems.push(system); activeLogSystemId = system.id; saveLogSystems(); renderLogSystems(); renderLog();
}
function renameLogSystem() {
    const system = activeLogSystem(); if (!system) return;
    const name = prompt(logUiText('renameSystemPrompt'), logSystemDisplayName(system));
    if (name === null) return;
    const clean = name.trim().slice(0, 60); if (!clean) return;
    system.name = clean; saveLogSystems(); renderLogSystems();
}
function deleteLogSystem() {
    if (logSystems.length < 2) { alert(logUiText('keepOneSystem')); return; }
    const system = activeLogSystem(); if (!system || !confirm(logUiText('deleteSystemConfirm') + ' "' + system.name + '"?')) return;
    logSystems = logSystems.filter(s => s.id !== system.id); activeLogSystemId = logSystems[0].id;
    saveLogSystems(); renderLogSystems(); renderLog();
}
const LOG_UI_TEXT = {
    uk: { add:'Додати систему', rename:'Перейменувати', remove:'Видалити', system:'Система / резервуар', temp:'Температура, °C', volume:'Об’єм у баку, л', fertilizer:'Внесені добрива', fertilizerHint:'Назва та кількість', newSystemPrompt:'Назва нової системи:', renameSystemPrompt:'Нова назва системи:', keepOneSystem:'Потрібна щонайменше одна система.', deleteSystemConfirm:'Видалити систему разом з усіма її записами?', invalidEc:'EC має бути невід’ємним числом.', invalidPh:'pH має бути в межах від 0 до 14.', invalidTemp:'Температура має бути від 0 до 60 °C.', invalidVolume:'Об’єм не може бути від’ємним.', chartTitle:'Динаміка EC та pH', liters:'Літри', fertilizers:'Добрива', chartNeed:'Для графіка потрібно щонайменше 2 записи.' },
    ru: { add:'Добавить систему', rename:'Переименовать', remove:'Удалить', system:'Система / резервуар', temp:'Температура, °C', volume:'Объём в баке, л', fertilizer:'Внесённые удобрения', fertilizerHint:'Название и количество', newSystemPrompt:'Название новой системы:', renameSystemPrompt:'Новое название системы:', keepOneSystem:'Нужна как минимум одна система.', deleteSystemConfirm:'Удалить систему вместе со всеми её записями?', invalidEc:'EC должно быть неотрицательным числом.', invalidPh:'pH должен быть в диапазоне от 0 до 14.', invalidTemp:'Температура должна быть от 0 до 60 °C.', invalidVolume:'Объём не может быть отрицательным.', chartTitle:'Динамика EC и pH', liters:'Литры', fertilizers:'Удобрения', chartNeed:'Для графика нужно минимум 2 записи.' },
    en: { add:'Add system', rename:'Rename', remove:'Delete', system:'System / reservoir', temp:'Temperature, °C', volume:'Reservoir volume, L', fertilizer:'Fertilizers added', fertilizerHint:'Name and amount', newSystemPrompt:'New system name:', renameSystemPrompt:'System name:', keepOneSystem:'At least one system is required.', deleteSystemConfirm:'Delete this system and all its entries?', invalidEc:'EC must be a non-negative number.', invalidPh:'pH must be between 0 and 14.', invalidTemp:'Temperature must be between 0 and 60 °C.', invalidVolume:'Volume cannot be negative.', chartTitle:'EC and pH over time', liters:'Litres', fertilizers:'Fertilizers', chartNeed:'At least 2 entries are needed for the chart.' },
    fr: { add:'Ajouter un système', rename:'Renommer', remove:'Supprimer', system:'Système / réservoir', temp:'Température, °C', volume:'Volume du réservoir, L', fertilizer:'Engrais ajoutés', fertilizerHint:'Nom et quantité', newSystemPrompt:'Nom du nouveau système :', renameSystemPrompt:'Nom du système :', keepOneSystem:'Au moins un système est requis.', deleteSystemConfirm:'Supprimer ce système et toutes ses mesures ?', invalidEc:'L’EC doit être un nombre non négatif.', invalidPh:'Le pH doit être compris entre 0 et 14.', invalidTemp:'La température doit être comprise entre 0 et 60 °C.', invalidVolume:'Le volume ne peut pas être négatif.', chartTitle:'Évolution de l’EC et du pH', liters:'Litres', fertilizers:'Engrais', chartNeed:'Il faut au moins 2 entrées pour le graphique.' },
    de: { add:'System hinzufügen', rename:'Umbenennen', remove:'Löschen', system:'System / Reservoir', temp:'Temperatur, °C', volume:'Tankvolumen, L', fertilizer:'Zugegebene Dünger', fertilizerHint:'Name und Menge', newSystemPrompt:'Name des neuen Systems:', renameSystemPrompt:'Systemname:', keepOneSystem:'Mindestens ein System ist erforderlich.', deleteSystemConfirm:'Dieses System mit allen Einträgen löschen?', invalidEc:'Der EC-Wert muss eine nichtnegative Zahl sein.', invalidPh:'Der pH-Wert muss zwischen 0 und 14 liegen.', invalidTemp:'Die Temperatur muss zwischen 0 und 60 °C liegen.', invalidVolume:'Das Volumen darf nicht negativ sein.', chartTitle:'Verlauf von EC und pH', liters:'Liter', fertilizers:'Dünger', chartNeed:'Für das Diagramm sind mindestens 2 Einträge nötig.' },
    es: { add:'Añadir sistema', rename:'Renombrar', remove:'Eliminar', system:'Sistema / depósito', temp:'Temperatura, °C', volume:'Volumen del depósito, L', fertilizer:'Fertilizantes añadidos', fertilizerHint:'Nombre y cantidad', newSystemPrompt:'Nombre del nuevo sistema:', renameSystemPrompt:'Nombre del sistema:', keepOneSystem:'Se requiere al menos un sistema.', deleteSystemConfirm:'¿Eliminar este sistema y todas sus mediciones?', invalidEc:'La EC debe ser un número no negativo.', invalidPh:'El pH debe estar entre 0 y 14.', invalidTemp:'La temperatura debe estar entre 0 y 60 °C.', invalidVolume:'El volumen no puede ser negativo.', chartTitle:'Evolución de EC y pH', liters:'Litros', fertilizers:'Fertilizantes', chartNeed:'Se necesitan al menos 2 registros para el gráfico.' }
};
function logUiText(key) { return (LOG_UI_TEXT[currentLang] || LOG_UI_TEXT.en)[key]; }

function nowLocalInput() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
}

function addLogEntry() {
    const msg = $('logMsg');
    const ecInput = $('logEc').value.trim();
    const phInput = $('logPh').value.trim();
    const ecRaw = ecInput !== '' ? parseFormNumber(ecInput) : null;
    const phRaw = phInput !== '' ? parseFormNumber(phInput) : null;
    if (ecRaw !== null && (!Number.isFinite(ecRaw) || ecRaw < 0)) { msg.textContent = logUiText('invalidEc'); return; }
    if (phRaw !== null && (!Number.isFinite(phRaw) || phRaw < 0 || phRaw > 14)) { msg.textContent = logUiText('invalidPh'); return; }
    const ec = ecInput !== '' ? readEc('logEc') : 0;
    const ph = phRaw !== null ? phRaw : 0;
    if (!(ec > 0) && !(ph > 0) && $('logTemp').value === '' && $('logVolume').value === '' && !$('logFertilizer').value.trim() && !$('logNote').value.trim()) { msg.textContent = t('logNeed'); return; }
    msg.textContent = '';
    const log = getLog();
    const tempInput = $('logTemp').value.trim();
    const volumeInput = $('logVolume').value.trim();
    const temp = tempInput !== '' ? parseFormNumber(tempInput) : null;
    const volume = volumeInput !== '' ? parseFormNumber(volumeInput) : null;
    if (temp !== null && (!Number.isFinite(temp) || temp < 0 || temp > 60)) { msg.textContent = logUiText('invalidTemp'); return; }
    if (volume !== null && (!Number.isFinite(volume) || volume < 0)) { msg.textContent = logUiText('invalidVolume'); return; }
    log.push({ t: $('logWhen').value || nowLocalInput(), ec: ec > 0 ? +ec.toFixed(4) : null, ph: ph > 0 ? ph : null, temp, volume, fertilizer: $('logFertilizer').value.trim().slice(0, 120), note: $('logNote').value.trim().slice(0, 120) });
    log.sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
    setLog(log.slice(-500));
    $('logEc').value = '';
    $('logPh').value = '';
    $('logNote').value = '';
    $('logTemp').value = '';
    $('logVolume').value = '';
    $('logFertilizer').value = '';
    $('logWhen').value = nowLocalInput();
    renderLog();
}

function deleteLogEntry(i) {
    const log = getLog();
    log.splice(i, 1);
    setLog(log);
    renderLog();
}

function clearLog() {
    if (!getLog().length) return;
    if (confirm(t('logClearConfirm'))) { setLog([]); renderLog(); }
}

function fmtLogDate(str, withTime) {
    const d = new Date(str);
    if (isNaN(d)) return str;
    return withTime
        ? d.toLocaleString(currentLang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        : d.toLocaleDateString(currentLang, { day: 'numeric', month: 'short' });
}

function renderLog() {
    const body = $('logBody');
    if (!body) return;
    const log = getLog();
    updateEcUnitUi();
    renderLogSystems();
    body.innerHTML = log.length
        ? log.map((e, i) => `<tr><td>${escapeHtml(fmtLogDate(e.t, true))}</td><td>${e.ec > 0 ? fmtEc(e.ec) : '—'}</td><td>${e.ph > 0 ? Number(e.ph).toFixed(2) : '—'}</td><td>${e.temp != null ? Number(e.temp).toFixed(1) + ' °C' : '—'}</td><td>${e.volume != null ? Number(e.volume).toFixed(1) + ' L' : '—'}</td><td>${escapeHtml(e.fertilizer || '')}</td><td>${escapeHtml(e.note || '')}</td>
            <td><button type="button" class="log-del" onclick="deleteLogEntry(${i})" aria-label="Delete">×</button></td></tr>`).reverse().join('')
        : `<tr><td colspan="8" style="color:var(--ink-3)">${escapeHtml(t('logEmpty'))}</td></tr>`;
    const ecPts = log.filter(e => e.ec > 0).map(e => ({ x: new Date(e.t).getTime(), y: Calc.ecToUnit(e.ec, ecUnitKey), label: e.t }));
    const phPts = log.filter(e => e.ph > 0).map(e => ({ x: new Date(e.t).getTime(), y: Number(e.ph), label: e.t }));
    drawLogChart('logChartEc', ecPts, 'EC, ' + Calc.ecUnit(ecUnitKey).label, '#257de0', Calc.ecUnit(ecUnitKey).dec === 0 ? 0 : 2);
    drawLogChart('logChartPh', phPts, 'pH', '#f47230', 2);
}

function niceTicks(min, max, n) {
    if (min === max) { min -= 1; max += 1; }
    const step0 = (max - min) / n;
    const mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const norm = step0 / mag;
    const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
    const ticks = [];
    for (let v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(10));
    return ticks;
}

function drawLogChart(id, pts, title, color, dec) {
    const box = $(id);
    if (!box) return;
    const head = `<div class="lc-title">${escapeHtml(title)}</div>`;
    if (pts.length < 2) { box.innerHTML = head + `<div class="lc-empty">${escapeHtml(logUiText('chartNeed'))}</div>`; return; }
    const W = 480, H = 190, L = 46, R = 14, T = 10, B = 26;
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const xMin = Math.min(...xs), xMax = Math.max(...xs);
    let yLo = Math.min(...ys), yHi = Math.max(...ys);
    const pad = (yHi - yLo) * 0.15 || Math.abs(yHi) * 0.1 || 0.5;
    const ticks = niceTicks(yLo - pad, yHi + pad, 4);
    const y0 = ticks[0], y1 = ticks[ticks.length - 1];
    const X = x => L + (xMax === xMin ? (W - L - R) / 2 : (x - xMin) / (xMax - xMin) * (W - L - R));
    const Y = y => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
    const path = pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
    const grid = ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#dfe5e1" stroke-width="1"/><text x="${L - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#65756c">${v.toFixed(dec)}</text>`).join('');
    const dots = pts.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="4" fill="${color}" stroke="#fff" stroke-width="2"/>`).join('');
    box.innerHTML = head + `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(title)}">${grid}
        <text x="${L}" y="${H - 6}" font-size="11" fill="#65756c">${escapeHtml(fmtLogDate(pts[0].label))}</text>
        <text x="${W - R}" y="${H - 6}" text-anchor="end" font-size="11" fill="#65756c">${escapeHtml(fmtLogDate(pts[pts.length - 1].label))}</text>
        <path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${dots}
        <line class="lc-cross" y1="${T}" y2="${H - B}" stroke="#c2ccc5" stroke-width="1" style="display:none"/></svg><div class="log-tip"></div>`;
    const svg = box.querySelector('svg'), tip = box.querySelector('.log-tip'), cross = box.querySelector('.lc-cross');
    const hide = () => { tip.style.display = 'none'; cross.style.display = 'none'; };
    svg.addEventListener('pointermove', e => {
        const r = svg.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width * W;
        let best = pts[0];
        pts.forEach(p => { if (Math.abs(X(p.x) - px) < Math.abs(X(best.x) - px)) best = p; });
        cross.setAttribute('x1', X(best.x)); cross.setAttribute('x2', X(best.x)); cross.style.display = '';
        tip.textContent = best.y.toFixed(dec) + ' · ' + fmtLogDate(best.label, true);
        tip.style.display = 'block';
        const left = Math.min(Math.max(X(best.x) / W * r.width - tip.offsetWidth / 2 + 12, 4), box.clientWidth - tip.offsetWidth - 4);
        tip.style.left = left + 'px';
        tip.style.top = (Y(best.y) / H * r.height + 24 - tip.offsetHeight - 14) + 'px';
    });
    svg.addEventListener('pointerleave', hide);
}

function exportLogCsv() {
    const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const rows = ['system,datetime,EC_mS_cm,pH,temperature_C,volume_L,fertilizer,note'].concat(getLog().map(e => [q(activeLogSystem().name), q(e.t), e.ec ?? '', e.ph ?? '', e.temp ?? '', e.volume ?? '', q(e.fertilizer), q(e.note)].join(',')));
    const blob = new Blob(['﻿' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'hydro-log-' + (activeLogSystem().name || 'system').replace(/[^a-z0-9_-]+/gi, '-') + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

// =====================================================================
// Share link (recipe encoded in the URL hash) + service worker
// =====================================================================
const FERT_FIELDS = ['name', 'key', 'n', 'no3', 'nh4', 'p', 'k', 'ca', 'mg', 's', 'fe', 'mn', 'b', 'zn', 'cu', 'mo', 'norm', 'ecFactor'];

function shareRecipe() {
    saveToStorage();
    let data = null;
    try { data = JSON.parse(localStorage.getItem('hydro_calc_data') || 'null'); } catch (e) {}
    if (!data) data = {};
    const payload = { v: 1, d: Object.assign({}, data, { fertilizers: undefined }), f: (data.fertilizers || []).map(f => FERT_FIELDS.map(k => f[k] ?? (k === 'name' || k === 'key' ? '' : 0))) };
    payload.a = {};
    ACID_IDS.forEach(id => { payload.a[id] = $(id).value; });
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const url = location.href.split('#')[0] + '#r=' + b64;
    const done = () => toast(t('shareCopied'));
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => window.prompt(t('sharePrompt'), url));
    else window.prompt(t('sharePrompt'), url);
}

function importSharedHash() {
    const m = /^#r=([A-Za-z0-9_-]+)$/.exec(location.hash);
    if (!m) return;
    try {
        const b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
        const p = JSON.parse(decodeURIComponent(escape(atob(b64 + '='.repeat((4 - b64.length % 4) % 4)))));
        if (!p || p.v !== 1 || !p.d || !Array.isArray(p.f)) throw new Error('bad payload');
        const num = x => (typeof x === 'number' && isFinite(x) && x >= 0 && x < 1e6) ? x : 0;
        const d = {};
        ['tankVolume', 'boostTankVol', 'bgEc', 'curPh', 'targetPh', 'curEc', 'targetEc', 'waterCurEc', 'waterTargetEc', 'waterCurVol', 'waterTargetVol', 'waterCa', 'waterMg'].forEach(k => { d[k] = num(p.d[k]); });
        d.targetElements = {};
        Object.keys(p.d.targetElements || {}).forEach(k => { d.targetElements[k] = num(p.d.targetElements[k]); });
        d.fertilizers = p.f.slice(0, 40).map(a => {
            const o = {};
            FERT_FIELDS.forEach((k, i) => { o[k] = (k === 'name' || k === 'key') ? String(a[i] ?? '').slice(0, 120) : num(a[i]); });
            return o;
        });
        const acid = readSharedAcid(p.a);
        if (confirm(t('shareImport'))) {
            localStorage.setItem('hydro_calc_data', JSON.stringify(d));
            if (acid) localStorage.setItem('hydro_acid', JSON.stringify(acid));
        }
    } catch (e) { /* ignore a malformed link */ }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
}

// Alkalinity, acid and base from a shared link: known choices and plain numbers only. Older links have none.
function readSharedAcid(a) {
    if (!a || typeof a !== 'object') return null;
    const out = {};
    ACID_IDS.forEach(id => {
        const el = $(id), v = String(a[id] ?? '').slice(0, 20);
        if (el.tagName === 'SELECT') { if ([...el.options].some(o => o.value === v)) out[id] = v; }
        else if (v !== '') out[id] = String(parseVal(v));
    });
    return out;
}

function isPreviewHost() {
    return location.hostname === 'raw.githack.com' || location.hostname.endsWith('.raw.githack.com');
}

function registerServiceWorker() {
    if (!window.__LANG__ || !('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;

    // raw.githack is a temporary preview CDN, not the production origin.
    // A service worker there can keep presenting stale preview assets and
    // repeatedly request an update that cannot be applied reliably.
    if (isPreviewHost()) {
        navigator.serviceWorker.getRegistrations().then(registrations => {
            const prefix = location.origin + location.pathname.replace(/[^/]*$/, '');
            registrations
                .filter(reg => reg.scope.startsWith(prefix))
                .forEach(reg => reg.unregister().catch(() => {}));
        }).catch(() => {});
        return;
    }

    const root = (window.__ROOT__ || './');
    navigator.serviceWorker.register(root + 'sw.js').catch(() => {});
}


// =====================================================================
// Tooltips: hover (mouse), focus (keyboard / tapping a field) and tap (touch)
// =====================================================================
(function initTooltips() {
    let box = null, current = null, sticky = false;

    function ensureBox() {
        if (!box) {
            box = document.createElement('div');
            box.id = 'tipBox';
            box.className = 'tip-box';
            box.setAttribute('role', 'tooltip');
            document.body.appendChild(box);
        }
        return box;
    }

    function place(el) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) { hide(); return; }
        const bw = box.offsetWidth, bh = box.offsetHeight;
        const left = Math.max(8, Math.min(r.left + r.width / 2 - bw / 2, window.innerWidth - bw - 8));
        let top = r.top - bh - 22;
        if (top < 8) top = r.bottom + 22;
        box.style.left = left + 'px';
        box.style.top = top + 'px';
        // the pointer stays over the element even when the box is pushed in from a screen edge
        box.style.setProperty('--tip-x', Math.max(16, Math.min(r.left + r.width / 2 - left, bw - 16)) + 'px');
        box.classList.toggle('below', top > r.top);
    }

    function show(el, isSticky) {
        const key = el.getAttribute('data-tip');
        const text = key ? t(key) : '';
        if (!text || text === key) return;
        ensureBox();
        if (current && current !== el) current.removeAttribute('aria-describedby');
        box.textContent = text;
        box.classList.add('show');
        current = el;
        sticky = !!isSticky;
        el.setAttribute('aria-describedby', 'tipBox');
        place(el);
    }

    function hide() {
        if (!box) return;
        box.classList.remove('show');
        if (current) current.removeAttribute('aria-describedby');
        current = null;
        sticky = false;
    }
    window.hideTooltip = hide;

    const tipOf = node => (node && node.closest) ? node.closest('[data-tip]') : null;
    const isAction = el => el.matches('button, a');

    // Mouse: show on hover, hide on leave (a sticky tip from a focused field stays).
    document.addEventListener('pointerover', e => {
        if (e.pointerType !== 'mouse') return;
        const el = tipOf(e.target);
        if (el && (!sticky || el === current)) show(el, sticky && el === current);
    });
    document.addEventListener('pointerout', e => {
        if (e.pointerType !== 'mouse' || sticky) return;
        const el = tipOf(e.target);
        if (el && el === current && !el.contains(e.relatedTarget)) hide();
    });

    // Focus: tabbing to a field, or tapping its label/field, shows its hint until you leave it.
    document.addEventListener('focusin', e => {
        const target = e.target;
        let el = target.matches && target.matches('[data-tip]') ? target : null;
        if (!el && target.labels && target.labels[0] && target.labels[0].hasAttribute('data-tip')) el = target.labels[0];
        if (!el) return;
        // Buttons and tab-stop elements (headers, readouts) react to focus only when it came from the keyboard,
        // otherwise a mouse click would show the tip on focus and the click handler would close it again.
        const isField = target.matches && target.matches('input, select, textarea');
        if (!isField && !(target.matches && target.matches(':focus-visible'))) return;
        show(el, true);
    });
    document.addEventListener('focusout', e => {
        if (current && sticky) hide();
    });

    // Tap/click: toggle on non-button elements (headers, readouts); anywhere else closes it.
    document.addEventListener('click', e => {
        const el = tipOf(e.target);
        if (el && !isAction(el) && el.tagName !== 'LABEL') {
            if (current === el && sticky) hide(); else show(el, true);
            return;
        }
        if (!el || el !== current) {
            // Tapping the field that belongs to the open hint (a label forwards its click to it) must not close it.
            const sameGroup = current && current.parentElement && current.parentElement.contains(e.target);
            if (!sameGroup) hide();
        }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    window.addEventListener('scroll', () => { if (current) place(current); }, true);
    window.addEventListener('resize', () => { if (current) place(current); });
})();

// ---------- Updates: the calculator switches to a new version ONLY when the user presses "Update" in the notice ----------
// (the service worker keeps serving the approved version on refresh / reopening the app; see sw.js)
const UPDATE_RECHECK_MS = 30 * 60 * 1000;   // look again when the tab comes back after this long
const UPDATE_SNOOZE_MS = 12 * 60 * 60 * 1000; // "Later" hides the notice for this long
let lastUpdateCheck = 0;

const sleep = ms => new Promise(r => setTimeout(r, ms));

function versionNewer(a, b) {               // true when a > b ("1.10.0" > "1.9.0")
    const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
    for (let i = 0; i < 3; i++) {
        const x = pa[i] || 0, y = pb[i] || 0;
        if (x !== y) return x > y;
    }
    return false;
}

async function fetchLatestVersion() {       // version.json is never cached (the service worker skips it)
    const res = await fetch((window.__ROOT__ || './') + 'version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (!data || !/^\d+\.\d+\.\d+$/.test(data.version || '') || !/^[a-f0-9]{10}$/.test(data.build || '')) {
        throw new Error('bad version.json');
    }
    return { version: data.version, build: data.build };
}

function updateIsNewer(latest) {
    return !!latest && (
        versionNewer(latest.version, APP_VERSION) ||
        (latest.version === APP_VERSION && latest.build !== APP_BUILD)
    );
}

// Messages are kept as translation keys, so they can be re-translated when the user switches language.
var footerMsg = null, bannerMsg = null, updateLatest = null, updateBusy = false;   // "var": changeLanguage() may call refreshUpdateTexts() early

function renderFooterMsg() {
    const el = document.getElementById('updateMsg');
    if (el) el.textContent = footerMsg ? t(footerMsg.key, footerMsg.vars) : '';
}
function setFooterMsg(key, vars) { footerMsg = key ? { key, vars } : null; renderFooterMsg(); }

function renderBannerMsg() {
    const el = document.getElementById('updateBannerMsg');
    if (!el) return;
    const m = bannerMsg || { key: 'updNewVersions', vars: { cur: APP_VERSION, new: updateLatest.version } };
    el.textContent = t(m.key, m.vars);
    // State drives the look: offer (version numbers), busy (progress bar), error.
    const card = el.closest('.update-card');
    card.classList.toggle('is-offer', !bannerMsg && updateLatest.version !== APP_VERSION);
    card.classList.toggle('is-busy', updateBusy);
    card.classList.toggle('is-error', !!bannerMsg && bannerMsg.key === 'updOffline');
}
function setBannerMsg(key, vars) { bannerMsg = { key, vars }; renderBannerMsg(); }

// Called by changeLanguage(): re-translate the open notice and the footer message.
function refreshUpdateTexts() {
    try {
        renderFooterMsg();
        const box = document.getElementById('updateBanner');
        if (box && !box.hidden) renderUpdateBanner(false);
    } catch (e) {}
}

// Communicate with a specific service worker and validate its identity.
async function requestWorker(worker, type, timeoutMs = 5000) {
    if (!worker) throw new Error('Service worker unavailable');

    return new Promise((resolve, reject) => {
        const channel = new MessageChannel();
        let finished = false;

        const timer = setTimeout(() => {
            if (finished) return;
            finished = true;
            channel.port1.close();
            reject(new Error('Service worker response timeout'));
        }, timeoutMs);

        channel.port1.onmessage = event => {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            channel.port1.close();
            resolve(event.data || {});
        };

        try {
            worker.postMessage({ type }, [channel.port2]);
        } catch (error) {
            clearTimeout(timer);
            finished = true;
            channel.port1.close();
            reject(error);
        }
    });
}

async function getWorkerVersion(worker) {
    const result = await requestWorker(worker, 'GET_VERSION');
    if (
        !result.ok ||
        !/^\d+\.\d+\.\d+$/.test(result.version || '') ||
        !/^[a-f0-9]{10}$/.test(result.build || '')
    ) {
        throw new Error('Cannot verify service worker identity');
    }
    return { version: result.version, build: result.build };
}

function workerMatchesExpected(actual, expected) {
    return !!actual && !!expected &&
        actual.version === expected.version &&
        actual.build === expected.build;
}

async function isWorkerApproved(worker, expected) {
    const result = await requestWorker(worker, 'GET_VERSION');
    return result.ok === true &&
        result.approved === true &&
        result.version === expected.version &&
        result.build === expected.build;
}

// Install the newest worker immediately; keep the old approved cache until explicit user approval.
async function installNewWorker(report, expectedVersion) {
    if (!('serviceWorker' in navigator)) {
        throw new Error('Service workers are not supported');
    }

    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) throw new Error('Service worker registration not found');

    report('updDownloading');
    await reg.update();

    const deadline = Date.now() + 30000;

    while (Date.now() < deadline) {
        const candidate = reg.waiting || reg.installing;

        if (candidate && candidate.state === 'installed') {
            const identity = await getWorkerVersion(candidate);
            if (!workerMatchesExpected(identity, expectedVersion)) {
                throw new Error('Downloaded worker identity mismatch');
            }
            return { reg, worker: candidate };
        }

        // The requested version may already be active after a previous approval.
        if (reg.active && reg.active.state === 'activated') {
            const identity = await getWorkerVersion(reg.active);
            if (workerMatchesExpected(identity, expectedVersion)) {
                return { reg, worker: reg.active };
            }
        }

        await sleep(200);
    }

    throw new Error('New service worker installation timed out');
}

// Approve only the exact worker whose version was checked above.
async function approveLatestVersion(reg, worker, expectedVersion) {
    if (!reg || !worker) return false;

    try {
        const identity = await getWorkerVersion(worker);
        if (!workerMatchesExpected(identity, expectedVersion)) return false;

        if (worker === reg.active && worker.state === 'activated') {
            if (await isWorkerApproved(worker, expectedVersion)) return true;

            const result = await requestWorker(worker, 'APPROVE_LATEST', 10000);
            return result.ok === true &&
                result.version === expectedVersion.version &&
                result.build === expectedVersion.build &&
                result.approved === true;
        }

        if (worker !== reg.waiting || worker.state !== 'installed') {
            return false;
        }

        const result = await requestWorker(worker, 'APPROVE_LATEST', 10000);
        if (
            !result.ok ||
            result.version !== expectedVersion.version ||
            result.build !== expectedVersion.build
        ) return false;

        const deadline = Date.now() + 15000;

        while (Date.now() < deadline) {
            const active = reg.active;
            if (active && active.state === 'activated') {
                const activeIdentity = await getWorkerVersion(active);
                if (
                    workerMatchesExpected(activeIdentity, expectedVersion) &&
                    await isWorkerApproved(active, expectedVersion)
                ) return true;
            }
            await sleep(200);
        }
    } catch (error) {
        return false;
    }

    return false;
}

async function reloadOnto(report) {
    report('updDone');
    await sleep(900);
    location.reload();
}

// The old approved cache is never deleted as a fallback for a failed update.
async function applyUpdate(report, expectedVersion) {
    if (!('serviceWorker' in navigator)) {
        throw new Error('Service workers are not supported');
    }

    const result = await installNewWorker(report, expectedVersion);
    const approved = await approveLatestVersion(
        result.reg,
        result.worker,
        expectedVersion
    );

    if (!approved) {
        throw new Error('Could not approve the new application version');
    }

    await reloadOnto(report);
}

// Footer button.
async function checkForUpdate() {
    const btn = document.getElementById('updateBtn');
    if (btn) btn.disabled = true;
    setFooterMsg('updChecking');
    try {
        const latest = await fetchLatestVersion();          // offline -> throws -> "no connection"
        if (!updateIsNewer(latest)) { setFooterMsg('updLatest', { v: APP_VERSION }); return; }
        setFooterMsg('updFoundVersion', { cur: APP_VERSION, new: latest.version });
        await applyUpdate(setFooterMsg, latest);
    } catch (e) {
        setFooterMsg('updOffline');
    } finally {
        if (btn) btn.disabled = false;
    }
}

// ---- notice shown automatically when a newer version is live
function updateKey(identity) {
    return identity ? identity.version + ':' + identity.build : '';
}

function isUpdateSnoozed(identity) {
    try {
        const s = JSON.parse(localStorage.getItem('hydro_update_snooze') || 'null');
        return !!s && s.v === updateKey(identity) && (Date.now() - s.t) < UPDATE_SNOOZE_MS;
    } catch (e) { return false; }
}

function snoozeUpdate() {
    try {
        localStorage.setItem('hydro_update_snooze', JSON.stringify({
            v: updateKey(updateLatest),
            t: Date.now()
        }));
    } catch (e) {}
    hideUpdateBanner();
}

function hideUpdateBanner() {
    const box = document.getElementById('updateBanner');
    if (box) box.hidden = true;
}

function onUpdateKey(ev) {                  // Esc = "Later", Tab stays inside the card
    const box = document.getElementById('updateBanner');
    if (!box || box.hidden) return;
    const later = document.getElementById('updateLaterBtn');
    if (ev.key === 'Escape' && later && !later.disabled) later.click();
    if (ev.key !== 'Tab') return;
    const list = Array.from(box.querySelectorAll('button:not(:disabled)'));
    ev.preventDefault();
    if (!list.length) return;
    const i = list.indexOf(document.activeElement);
    const next = i < 0 ? 0 : (i + (ev.shiftKey ? -1 : 1) + list.length) % list.length;
    list[next].focus();
}

// The card is built once, then only updated, so the entrance animation does not replay.
function renderUpdateBanner(focusNow) {
    let box = document.getElementById('updateBanner');
    if (!box) {
        box = document.createElement('div');
        box.id = 'updateBanner';
        box.className = 'update-banner';
        box.hidden = true;
        box.innerHTML = `
        <div class="update-card" role="alertdialog" aria-modal="true" aria-labelledby="updateTitle" aria-describedby="updateBannerMsg">
            <div class="update-head">
                <span class="update-logo" aria-hidden="true"></span>
                <h2 id="updateTitle"></h2>
            </div>
            <div class="update-versions" aria-hidden="true"><span></span><i>→</i><strong></strong></div>
            <p id="updateBannerMsg" aria-live="polite"></p>
            <div class="update-progress" aria-hidden="true"></div>
            <div class="update-card-actions">
                <button type="button" class="btn-action" id="updateNowBtn" onclick="installUpdate()"></button>
                <button type="button" class="btn-copy" id="updateLaterBtn" onclick="snoozeUpdate()"></button>
            </div>
        </div>`;
        // The animated copy of the header logo; the size attributes keep it small even with an older style.css.
        const logo = document.querySelector('.brand-logo svg');
        if (logo) {
            const copy = logo.cloneNode(true);
            copy.setAttribute('width', '56');
            copy.setAttribute('height', '56');
            box.querySelector('.update-logo').appendChild(copy);
        }
        document.body.appendChild(box);
        document.addEventListener('keydown', onUpdateKey);
    }
    box.querySelector('#updateTitle').textContent = t('updNewTitle');
    box.querySelector('.update-versions span').textContent = APP_VERSION;
    box.querySelector('.update-versions strong').textContent = updateLatest.version;
    const now = box.querySelector('#updateNowBtn'), later = box.querySelector('#updateLaterBtn');
    now.textContent = t('updNow');
    later.textContent = t('updLater');
    now.disabled = later.disabled = updateBusy;
    box.hidden = false;
    renderBannerMsg();
    if (focusNow && !updateBusy) now.focus();
}

function showUpdateBanner(latest) {
    // Never display production update UI on temporary preview hosts.
    if (isPreviewHost()) { hideUpdateBanner(); return; }
    updateLatest = latest; bannerMsg = null; updateBusy = false;
    renderUpdateBanner(true);
}

async function installUpdate() {
    updateBusy = true;
    renderUpdateBanner(false);
    setBannerMsg('updChecking');
    try {
        await applyUpdate(setBannerMsg, updateLatest);
    } catch (e) {
        updateBusy = false;
        renderUpdateBanner(false);
        setBannerMsg('updOffline');
    }
}

async function checkForNewVersion(force) {
    if (!window.__LANG__ || isPreviewHost() || !/^https?:$/.test(location.protocol) || !APP_VERSION) {
        hideUpdateBanner();
        return null;
    }
    lastUpdateCheck = Date.now();
    try {
        const latest = await fetchLatestVersion();
        if (!updateIsNewer(latest)) { hideUpdateBanner(); return null; }
        if (force || !isUpdateSnoozed(latest)) showUpdateBanner(latest);
        return latest;
    } catch (e) { return null; }           // offline or no version.json yet: stay silent
}


(function initUpdates() {
    const btn = document.getElementById('updateBtn');
    // Preview builds are served from a mutable CDN path. Version prompts and
    // the production service-worker update flow are intentionally disabled.
    if (isPreviewHost() || !window.__LANG__) {       // no __LANG__: the single-file build
        if (btn) btn.hidden = true;
        hideUpdateBanner();
        return;
    }
    if (btn && /^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) btn.hidden = false;
    setTimeout(() => checkForNewVersion(false), 3000);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && Date.now() - lastUpdateCheck > UPDATE_RECHECK_MS) checkForNewVersion(false);
    });
    setInterval(() => checkForNewVersion(false), UPDATE_RECHECK_MS);
})();

// ---------- Dashboard (redesign 1.8): crop picker and summary cards ----------
// Display only. Every number shown here is read from elements the calculator already fills in; nothing is calculated here.
const DASH_CROPS = [
    { id: 'cucumber',   icon: '🥒', key: 'cropCucumber',   profiles: ['cucumber_seedling', 'cucumber_start', 'cucumber_fruit'] },
    { id: 'tomato',     icon: '🍅', key: 'cropTomato',     profiles: ['tomato_seedling', 'tomato_start', 'tomato_fruit'] },
    { id: 'salad',      icon: '🥬', key: 'cropSalad',      profiles: ['salad_seedling', 'salad'] },
    { id: 'greens',     icon: '🌿', key: 'cropGreens',     profiles: ['greens_seedling', 'herb_basil', 'herb_arugula', 'herb_spinach', 'herb_parsley', 'herb_dill', 'herb_cilantro', 'herb_mint'] },
    { id: 'pepper',     icon: '🫑', key: 'cropPepper',     profiles: ['pepper_seedling', 'pepper_start', 'pepper_fruit'] },
    { id: 'strawberry', icon: '🍓', key: 'cropStrawberry', profiles: ['strawberry_seedling', 'strawberry_start', 'strawberry_fruit'] },
    { id: 'citrus',     icon: '🍋', key: 'cropCitrus',     profiles: ['citrus_seedling', 'lemon', 'lemon_sub', 'lime_work'] },
    { id: 'melon',      icon: '🍉', key: 'cropMelon',      profiles: ['melon_seedling', 'watermelon'] },
    { id: 'banana',     icon: '🍌', key: 'cropBanana',     profiles: ['banana_seedling', 'banana'] },
    { id: 'start',      icon: '🌱', key: 'cropStart',      profiles: ['start_general'] }
];
let dashPickerSig = '', dashRaf = 0;

function dashProfileLabel(opt) {                    // "🍅 Tomato: Fruiting" -> "Fruiting"; "🍋 Lemon" -> "Lemon"
    const text = (opt.textContent || '').trim();
    const i = text.indexOf(':');
    return (i >= 0 ? text.slice(i + 1) : text.replace(/^[^\p{L}\p{N}]+/u, '')).trim();
}

function chooseProfile(value) {                      // same thing as picking it in the profile list
    const sel = document.getElementById('presetProfile');
    if (!sel) return;
    sel.value = value;
    pickProfile();
}

function renderCropPicker() {
    const list = document.getElementById('cropList'), sel = document.getElementById('presetProfile');
    if (!list || !sel) return;
    const current = sel.value;
    const sig = current + '|' + currentLang + '|' + sel.options.length;
    if (sig === dashPickerSig) return;               // nothing changed: keep the buttons (and focus) as they are
    dashPickerSig = sig;
    const opts = {};
    Array.from(sel.options).forEach(o => { opts[o.value] = o; });
    const frag = document.createDocumentFragment();
    const own = [], saved = readCustomProfiles();
    Object.keys(saved).forEach(key => {
        const p = saved[key], id = p.crop || '';
        let c = own.find(x => x.own === id);
        if (!c) own.push(c = { own: id, icon: p.icon || '⭐', name: id || t('cropMine'), profiles: [] });
        c.profiles.push('custom_' + key);
    });
    DASH_CROPS.concat(own).forEach(c => {
        const present = c.profiles.filter(v => opts[v]);
        if (!present.length) return;
        const active = present.indexOf(current) >= 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'crop-item' + (active ? ' active' : '');
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.innerHTML = `<span class="ci-ico" aria-hidden="true">${c.icon}</span><span class="ci-name">${escapeHtml(c.key ? t(c.key) : c.name)}</span>`;
        btn.addEventListener('click', () => { if (!active) chooseProfile(present.find(v => /_fruit$/.test(v)) || present.find(v => !/_seedling$/.test(v)) || present[0]); });
        frag.appendChild(btn);
        if (active && present.length > 1) {
            const stages = document.createElement('div');
            stages.className = 'crop-stages';
            present.forEach(v => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'crop-stage' + (v === current ? ' active' : '');
                b.textContent = ['salad', 'lemon', 'watermelon', 'banana'].includes(v) ? t('stageMain') : dashProfileLabel(opts[v]);
                b.addEventListener('click', () => chooseProfile(v));
                stages.appendChild(b);
            });
            frag.appendChild(stages);
        }
    });
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'crop-item crop-add';
    add.innerHTML = `<span class="ci-ico" aria-hidden="true">➕</span><span class="ci-name">${escapeHtml(t('cropAdd'))}</span>`;
    add.addEventListener('click', openSaveModal);
    frag.prepend(add);
    list.replaceChildren(frag);
}

function dashText(id) { const e = document.getElementById(id); return e ? e.textContent.trim() : ''; }
function dashSet(id, text) { const e = document.getElementById(id); if (e && e.textContent !== text) e.textContent = text; }
function dashHtml(id, html) { const e = document.getElementById(id); if (e && e.innerHTML !== html) e.innerHTML = html; }
function dashNum(id) { const e = document.getElementById(id); return e ? parseVal(e.value) : 0; }

function renderDashboardSummary() {
    // tiles: copies of the header read-outs
    dashSet('tileEcVal', dashText('headerTotalEc') || '0.00');
    dashSet('tilePhVal', dashText('headerTotalPh') || '—');
    const phBox = document.getElementById('headerPhBox'), tile = document.getElementById('tilePh');
    if (tile) { const st = (phBox && phBox.dataset.state) || 'none'; if (tile.dataset.state !== st) tile.dataset.state = st; }

    // status: how many main elements are within 15 / 25 % of the target (the colours already used in the composition grid)
    let ok = 0, warn = 0, bad = 0;
    const hasRecipe = getFertilizersFromTable().some(f => f.norm > 0);
    ['fN', 'fP', 'fK', 'fCa', 'fMg', 'fS'].forEach(id => {     // the six main elements, like the tiles in the design
        const sp = document.querySelector('#' + id + ' span');
        if (!sp) return;
        if (sp.classList.contains('val-diff-danger')) bad++;
        else if (sp.classList.contains('val-diff-warn')) warn++;
        else if (sp.classList.contains('val-diff-ok')) ok++;
    });
    let state = !hasRecipe ? 'none' : bad ? 'bad' : warn ? 'warn' : ok ? 'ok' : 'none';
    let statusText = t({ ok: 'dashStatusOk', warn: 'dashStatusWarn', bad: 'dashStatusBad', none: 'dashStatusNone' }[state]);
    if (state === 'ok') {
        // "All good" needs more than the six main elements: trace elements and the EC range of the profile count too.
        const notes = [];
        const main = ['n', 'p', 'k', 'ca', 'mg', 's'];
        const micro = TARGET_FIELDS.filter(f => !main.includes(f.key) && document.querySelector('#f' + f.id.slice(6) + ' .val-diff-danger'))
            .map(f => FIT_ELEMENTS.find(e => e.key === f.key).label);
        if (micro.length) notes.push(t('dashStatusMicro', { list: micro.join(', ') }));
        if (profileEcState() === 'out') notes.push(t('dashStatusEc'));
        if (notes.length) { state = 'warn'; statusText = t('dashStatusMain') + ' ' + notes.join(' '); }
    }
    const status = document.getElementById('dashStatus');
    if (status) {
        if (status.dataset.state !== state) status.dataset.state = state;
        if (status.textContent !== statusText) status.textContent = statusText;
    }

    // pH correction card
    const phDone = document.getElementById('phCorrectionResult');
    if (phDone && phDone.style.display === 'block' && dashText('phBigNum')) {
        dashHtml('sumPhMain', `${escapeHtml(dashText('phBigNum'))}<small>${escapeHtml(dashText('phBigUnit'))}</small>`);
        dashSet('sumPhSub', dashText('phBigLabel'));
    } else {
        dashHtml('sumPhMain', '—'); dashSet('sumPhSub', t('dashPhEmpty'));
    }
    // EC correction card
    if (dashNum('curEc') > 0 || dashNum('targetEc') > 0) {
        dashHtml('sumEcMain', `${escapeHtml(dashText('boostEcNeeded'))}<small>${escapeHtml(ecLabel())}</small>`);
        dashSet('sumEcSub', t('boostNeededLabel'));
    } else {
        dashHtml('sumEcMain', '—'); dashSet('sumEcSub', t('dashEcEmpty'));
    }
    // water top-up card
    if (dashNum('waterCurVol') > 0) {
        dashHtml('sumWaterMain', escapeHtml(dashText('waterAddNeededDisplay')));
        dashSet('sumWaterSub', t('waterAddLabel'));
    } else {
        dashHtml('sumWaterMain', '—'); dashSet('sumWaterSub', t('dashWaterEmpty'));
    }
}

// 'in' / 'out' of the EC range recommended by the selected profile, 'none' without a range or a recipe.
function profileEcState() {
    const r = (getProfile($('presetProfile').value) || {}).range;
    const total = parseFloat(dashText('headerTotalEc').replace(',', '.')) || 0;
    if (!r || !total) return 'none';
    return total < parseFloat(fmtEc(r.ec[0])) || total > parseFloat(fmtEc(r.ec[1])) ? 'out' : 'in';
}

function renderHerbRange() {                        // recommended EC / pH for the selected herb
    const box = document.getElementById('herbRange'), sel = document.getElementById('presetProfile');
    if (!box || !sel) return;
    const r = (getProfile(sel.value) || {}).range;
    box.hidden = !r;
    if (!r) return;
    let text = t('herbRange', { ec: `${fmtEc(r.ec[0])}–${fmtEc(r.ec[1])} ${ecLabel()}`, ph: `${r.ph[0].toFixed(1)}–${r.ph[1].toFixed(1)}` });
    const state = profileEcState();
    text += ' ' + t(state === 'none' ? 'herbFit' : state === 'out' ? 'herbOut' : 'herbIn');
    if (box.textContent !== text) box.textContent = text;
    box.dataset.state = state;
}

// Link from the crop list to the ready recipe page of the selected plant (the pages come from tools/crop_pages.py).
const CROP_PAGE = { banana_seedling: 'banana', melon_seedling: 'watermelon', citrus_seedling: 'lemon', salad_seedling: 'lettuce', strawberry_seedling: 'strawberry', pepper_seedling: 'pepper', tomato_seedling: 'tomato', cucumber_seedling: 'cucumber', cucumber_start: 'cucumber', cucumber_fruit: 'cucumber', tomato_start: 'tomato', tomato_fruit: 'tomato',
    pepper_start: 'pepper', pepper_fruit: 'pepper', strawberry_start: 'strawberry', strawberry_fruit: 'strawberry', salad: 'lettuce',
    herb_basil: 'basil', herb_arugula: 'arugula', herb_spinach: 'spinach', herb_parsley: 'parsley', herb_dill: 'dill',
    herb_cilantro: 'cilantro', herb_mint: 'mint', lemon: 'lemon', lemon_sub: 'lemon', lime_work: 'lime', watermelon: 'watermelon', banana: 'banana' };
const CROP_PAGE_TEXT = { uk: ['Готовий рецепт для цієї культури', 'Рецепти за культурами'], ru: ['Готовый рецепт для этой культуры', 'Рецепты по культурам'],
    en: ['Ready recipe for this crop', 'Recipes by crop'], fr: ['Recette prête pour cette culture', 'Recettes par culture'],
    de: ['Fertiges Rezept für diese Kultur', 'Rezepte nach Kultur'], es: ['Receta lista para este cultivo', 'Recetas por cultivo'] };

function renderCropPageLink() {
    const picker = document.getElementById('cropPicker');
    if (!picker || !window.__LANG__) return;          // the single-file build has no plant pages
    let a = document.getElementById('cropPageLink');
    if (!a) {
        a = document.createElement('a');
        a.id = 'cropPageLink';
        a.className = 'crop-page-link';
        picker.appendChild(a);
    }
    const slug = CROP_PAGE[$('presetProfile').value];
    const text = CROP_PAGE_TEXT[currentLang] || CROP_PAGE_TEXT.en;
    // relative to the language the page was loaded in; another language chosen later has its own folder
    const root = window.__ROOT__ + (currentLang === 'uk' ? '' : currentLang + '/');
    const href = root + 'crops/' + (slug ? slug + '/' : '');
    const label = '📖 ' + text[slug ? 0 : 1] + ' →';
    if (a.getAttribute('href') !== href) a.setAttribute('href', href);
    if (a.textContent !== label) a.textContent = label;
}

function renderDashboard() {
    dashRaf = 0;
    try { renderCropPicker(); renderDashboardSummary(); renderHerbRange(); renderCropPageLink(); } catch (e) { /* the dashboard is decoration: never break the calculator */ }
}
function scheduleDashboard() { if (!dashRaf) dashRaf = requestAnimationFrame(renderDashboard); }

(function initDashboard() {
    const watch = ['.readouts', 'phCorrectionResult', 'boostEcNeeded', 'waterAddNeededDisplay', 'presetProfile',
                   'fN', 'fNo3', 'fNh4', 'fP', 'fK', 'fCa', 'fMg', 'fS'];
    const mo = new MutationObserver(scheduleDashboard);
    watch.forEach(id => {
        const el = id.charAt(0) === '.' ? document.querySelector(id) : document.getElementById(id);
        if (el) mo.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'class', 'data-state', 'data-status', 'value'] });
    });
    const sel = document.getElementById('presetProfile');
    if (sel) sel.addEventListener('change', scheduleDashboard);
    // value changes made by code do not fire events: look again after every calculation and language change
    ['calculateAll', 'changeLanguage'].forEach(name => {
        const orig = window[name];
        if (typeof orig !== 'function') return;
        window[name] = function () { const r = orig.apply(this, arguments); scheduleDashboard(); return r; };
    });
    scheduleDashboard();
    window.addEventListener('load', scheduleDashboard);
})();

// iPhone: number fields open the decimal keypad (also for rows added later).
function useDecimalKeypad(root) { root.querySelectorAll('input[type="number"]:not([inputmode])').forEach(i => i.setAttribute('inputmode', 'decimal')); }
useDecimalKeypad(document);
new MutationObserver(() => useDecimalKeypad(document)).observe(document.body, { childList: true, subtree: true });

// Theme card in the header. The first visit follows the phone's setting; a tap is remembered.
(function () {
    const box = document.querySelector('.app-header .readouts');
    if (!box) return;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'readout theme-card';
    card.innerHTML = '<span class="readout-label"></span><b aria-hidden="true"></b>';
    box.appendChild(card);
    const names = { uk: ['Тема', 'Темна тема'], ru: ['Тема', 'Тёмная тема'], en: ['Theme', 'Dark theme'], fr: ['Thème', 'Thème sombre'], de: ['Design', 'Dunkles Design'], es: ['Tema', 'Tema oscuro'] };
    const paint = () => {
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';
        const n = names[(document.documentElement.lang || 'uk').slice(0, 2)] || names.en;
        card.firstChild.textContent = n[0];
        card.lastChild.textContent = dark ? '☀️' : '🌙';
        card.setAttribute('aria-label', n[1]);
        card.setAttribute('aria-pressed', String(dark));
    };
    card.onclick = () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('hydro_theme', next); } catch (e) {}
        paint();
    };
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    paint();
})();

// Phones: each fertilizer is a short card (name, norm, EC); the composition opens on demand.
(function () {
    const table = document.getElementById('fertilizersTable');
    if (!table) return;
    const body = table.tBodies[0];
    const words = { uk: ['Склад', '+ Добриво', '📚 База'], ru: ['Состав', '+ Удобрение', '📚 База'], en: ['Composition', '+ Fertilizer', '📚 Library'], fr: ['Composition', '+ Engrais', '📚 Base'], de: ['Zusammensetzung', '+ Dünger', '📚 Datenbank'], es: ['Composición', '+ Fertilizante', '📚 Base'] };
    const w = () => words[(document.documentElement.lang || 'uk').slice(0, 2)] || words.en;
    const quick = document.createElement('div');
    quick.className = 'fert-quick';
    quick.innerHTML = '<button type="button" class="btn-action btn-secondary"></button><button type="button" class="btn-action btn-secondary"></button>';
    quick.firstChild.onclick = () => addNewFertilizerRow();
    quick.lastChild.onclick = () => openFertCatalogModal(null);
    table.parentElement.before(quick);
    const label = (tr, b) => { const open = tr.classList.contains('open'); b.textContent = w()[0] + (open ? ' ▴' : ' ▾'); b.setAttribute('aria-expanded', String(open)); };
    function sync() {
        quick.firstChild.textContent = t('btnAddFert');   // same full labels as on the computer
        quick.lastChild.textContent = t('btnMyBase');
        body.querySelectorAll('tr').forEach(tr => {
            let b = tr.querySelector('.fert-more');
            if (!b) {
                const cell = tr.cells[0];
                if (!cell) return;
                b = document.createElement('button');
                b.type = 'button';
                b.className = 'fert-more';
                b.onclick = () => { tr.classList.toggle('open'); label(tr, b); };
                cell.appendChild(b);
            }
            label(tr, b);
        });
    }
    new MutationObserver(sync).observe(body, { childList: true });
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    sync();
})();

// EC unit: the same kind of drop-down as the language menu. The hidden <select> stays the source of the value.
(function () {
    const sel = document.getElementById('ecUnit');
    const wrap = sel && sel.closest('.hdr-ecunit');
    if (!wrap) return;
    const dd = document.createElement('div');
    dd.className = 'custom-dropdown ec-dropdown';
    dd.innerHTML = '<button type="button" class="dropdown-selected" aria-haspopup="listbox" aria-expanded="false"><span></span><span class="arrow" aria-hidden="true">▼</span></button><div class="dropdown-list" role="listbox"></div>';
    const btn = dd.firstChild, list = dd.lastChild;
    const paint = () => {
        btn.firstChild.textContent = sel.options[sel.selectedIndex].text;
        btn.setAttribute('aria-label', 'EC: ' + btn.firstChild.textContent);
        list.querySelectorAll('[role="option"]').forEach(i => i.setAttribute('aria-selected', String(i.dataset.value === sel.value)));
    };
    const show = open => {
        dd.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('ec-menu-open', open);   // hides the hint that would cover the list
    };
    Array.from(sel.options).forEach(o => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'dropdown-item';
        item.setAttribute('role', 'option');
        item.dataset.value = o.value;
        item.textContent = o.text;
        item.onclick = e => { e.preventDefault(); e.stopPropagation(); sel.value = o.value; changeEcUnit(); paint(); show(false); btn.focus(); };
        list.appendChild(item);
    });
    btn.onclick = e => {
        e.preventDefault(); e.stopPropagation();
        const open = !dd.classList.contains('open');
        const lang = document.getElementById('langDropdown');
        if (lang) lang.classList.remove('open');
        paint(); show(open);
    };
    document.addEventListener('click', e => { if (!dd.contains(e.target)) show(false); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
    sel.classList.add('ec-native');          // invisible, but still the real value holder
    sel.setAttribute('aria-hidden', 'true');
    sel.tabIndex = -1;
    sel.before(dd);
    const update = updateEcUnitUi;
    updateEcUnitUi = function () { update(); paint(); };
    paint();
})();


// Volumes, concentrations and grams cannot be negative: a typed minus is reset to zero.
document.addEventListener('change', function (e) {
    const i = e.target;
    if (i && i.type === 'number' && !/^log/.test(i.id) && parseFloat(i.value) < 0) {   // the diary reports its own errors
        i.value = 0;
        i.dispatchEvent(new Event('input', { bubbles: true }));
    }
}, true);

// A link from a plant page (?crop=herb_basil) opens the calculator with that profile and fitted rates.
window.addEventListener('load', () => setTimeout(() => {
    const key = new URLSearchParams(location.search).get('crop');
    if (!key || !Object.prototype.hasOwnProperty.call(presetProfilesData, key)) return;
    document.getElementById('presetProfile').value = key;
    applyPresetProfile();
    autoFitNorms();
    scheduleDashboard();
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
}, 0));
