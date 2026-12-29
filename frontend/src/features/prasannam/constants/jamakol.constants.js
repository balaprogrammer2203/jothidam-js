/**
 * Centralized Jamakkol Prasannam Constants
 * Single source of truth for JamakolPrasannamPage and all Jamakol sub-components.
 */

// ============================================================================
// 1. Date, Time & City Preferences
// ============================================================================
export const JAMAKOL_CITY_STORAGE_KEY = 'jothidam_jamakol_city';

export const DEFAULT_JAMAKOL_CITY = {
  name: 'Chennai',
  lat: 13.0827,
  lng: 80.2707,
  names: {
    en: 'Chennai',
    ta: 'சென்னை',
    hi: 'चेन्नई',
    te: 'చెన్నై',
    kn: 'ಚೆನ್ನೈ',
    ml: 'ചെന്നൈ'
  }
};

export const getInitialDate = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export const getInitialTime = () => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const sec = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${min}:${sec}`;
};

export const getSavedJamakolCity = () => {
  if (typeof window === 'undefined') return DEFAULT_JAMAKOL_CITY;
  try {
    const saved = localStorage.getItem(JAMAKOL_CITY_STORAGE_KEY) || localStorage.getItem('jothidam_user_city');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.name && typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to read saved city preference:', e);
  }
  return DEFAULT_JAMAKOL_CITY;
};

export const saveJamakolCityPreference = (city) => {
  if (typeof window === 'undefined' || !city || !city.name) return;
  try {
    const toSave = {
      name: city.name,
      lat: Number(city.lat),
      lng: Number(city.lng),
      names: city.names || { en: city.name, ta: city.name }
    };
    localStorage.setItem(JAMAKOL_CITY_STORAGE_KEY, JSON.stringify(toSave));
    localStorage.setItem('jothidam_user_city', JSON.stringify(toSave));
  } catch (e) {
    console.warn('Failed to save city preference:', e);
  }
};

// ============================================================================
// 2. Planetary Signs, Lords, Dignities & Aspects
// ============================================================================
// Sign Lords map (0: Aries .. 11: Pisces)
export const SIGN_LORDS = [
  'mars',    // 0: Aries
  'venus',   // 1: Taurus
  'mercury', // 2: Gemini
  'moon',    // 3: Cancer
  'sun',     // 4: Leo
  'mercury', // 5: Virgo
  'venus',   // 6: Libra
  'mars',    // 7: Scorpio
  'jupiter', // 8: Sagittarius
  'saturn',  // 9: Capricorn
  'saturn',  // 10: Aquarius
  'jupiter'  // 11: Pisces
];

export const PHYSICAL_PLANETS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];

export const GOCHARA_KEYS_ORDER = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];

export const JAMA_KEYS_ORDER = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'snake'];

// Anti-clockwise order of the 8 outer boxes starting from Pisces (top-left)
export const JAMA_OUTER_BOX_KEYS = [
  'topLeft',      // Pisces
  'leftCenter',   // Capricorn
  'bottomLeft',   // Sagittarius
  'bottomCenter', // Libra
  'bottomRight',  // Virgo
  'rightCenter',  // Cancer
  'topRight',     // Gemini
  'topCenter'     // Aries
];

// Classical Exaltation Signs (உச்ச ராசிகள்)
export const EXALTATIONS = {
  sun: 0,     // Aries
  moon: 1,    // Taurus
  mars: 9,    // Capricorn
  mercury: 5, // Virgo
  jupiter: 3, // Cancer
  venus: 11,  // Pisces
  saturn: 6,  // Libra
  rahu: 1,    // Taurus
  ketu: 7,    // Scorpio
  snake: 1
};

// Classical Debilitation Signs (நீச ராசிகள்)
export const DEBILITATIONS = {
  sun: 6,     // Libra
  moon: 7,    // Scorpio
  mars: 3,    // Cancer
  mercury: 11,// Pisces
  jupiter: 9, // Capricorn
  venus: 5,   // Virgo
  saturn: 0,  // Aries
  rahu: 7,    // Scorpio
  ketu: 1,    // Taurus
  snake: 7
};

// Classical Own Signs (ஆட்சி ராசிகள்)
export const OWN_SIGNS = {
  sun: [4],       // Leo
  moon: [3],      // Cancer
  mars: [0, 7],   // Aries, Scorpio
  mercury: [2, 5],// Gemini, Virgo
  jupiter: [8, 11],// Sagittarius, Pisces
  venus: [1, 6],  // Taurus, Libra
  saturn: [9, 10] // Capricorn, Aquarius
};

// Classical Special & General Aspect Offsets (பார்வை இடைவெளிகள்)
export const PLANETARY_ASPECT_OFFSETS_MAP = {
  sun: [6],
  moon: [6],
  mars: [3, 6, 7],      // 4th, 7th, 8th
  mercury: [6],
  jupiter: [4, 6, 8],   // 5th, 7th, 9th
  venus: [6],
  saturn: [2, 6, 9],    // 3rd, 7th, 10th
  rahu: [4, 6, 8],      // 5th, 7th, 9th
  ketu: [4, 6, 8],      // 5th, 7th, 9th
  snake: [4, 6, 8]      // 5th, 7th, 9th
};

// Aliases preserved for readability in ray calculation helpers
export const EXALTATION_SIGNS_MAP = EXALTATIONS;
export const DEBILITATION_SIGNS_MAP = DEBILITATIONS;
export const OWN_HOUSE_SIGNS_MAP = OWN_SIGNS;

// ============================================================================
// 3. Planet Names, Codes, Prefixes & Shared Normalization Helpers
// ============================================================================
export const PLANET_DISPLAY_NAMES = {
  sun: { en: 'Sun', ta: 'சூரியன்', hi: 'सूर्य', te: 'సూర్యుడు', kn: 'ಸೂರ್ಯ', ml: 'സൂര്യൻ' },
  moon: { en: 'Moon', ta: 'சந்திரன்', hi: 'चंद्र', te: 'చంద్రుడు', kn: 'ಚಂದ್ರ', ml: 'ചന്ദ്രൻ' },
  mars: { en: 'Mars', ta: 'செவ்வாய்', hi: 'मंगल', te: 'కుజుడు', kn: 'ಮಂಗಳ', ml: 'ചൊവ്വ' },
  mercury: { en: 'Mercury', ta: 'புதன்', hi: 'बुध', te: 'బుధుడు', kn: 'ಬುಧ', ml: 'ബുധൻ' },
  jupiter: { en: 'Jupiter', ta: 'குரு', hi: 'गुरु', te: 'గురుడు', kn: 'ಗುರು', ml: 'വ്യാഴം' },
  venus: { en: 'Venus', ta: 'சுக்கிரன்', hi: 'शुक्र', te: 'శుక్రుడు', kn: 'ಶುಕ್ರ', ml: 'ശുക്രൻ' },
  saturn: { en: 'Saturn', ta: 'சனி', hi: 'शनि', te: 'శని', kn: 'ಶನಿ', ml: 'ശനി' },
  rahu: { en: 'Rahu', ta: 'ராகு', hi: 'राहु', te: 'రాహువు', kn: 'ರಾಹು', ml: 'രാഹു' },
  ketu: { en: 'Ketu', ta: 'கேது', hi: 'केतु', te: 'కేతువు', kn: 'ಕೇತು', ml: 'കേതു' },
  snake: { en: 'Snake', ta: 'பாம்பு', hi: 'सर्प', te: 'పాము', kn: 'ಹಾವು', ml: 'പാമ്പ്' }
};

export const PLANET_DISPLAY_NAMES_6LANG = {
  sun: { ta: 'சூரியன்', en: 'Sun', hi: 'सूर्य', te: 'సూర్యుడు', kn: 'ಸೂರ್ಯ', ml: 'സൂര്യൻ', shortTa: 'சூரி', shortEn: 'Su' },
  moon: { ta: 'சந்திரன்', en: 'Moon', hi: 'चंद्र', te: 'చంద్రుడు', kn: 'ಚಂದ್ರ', ml: 'ചന്ദ്രൻ', shortTa: 'சந்', shortEn: 'Mo' },
  mars: { ta: 'செவ்வாய்', en: 'Mars', hi: 'मंगल', te: 'కుజుడు', kn: 'ಮಂಗಳ', ml: 'ചൊവ്വ', shortTa: 'செவ்', shortEn: 'Ma' },
  mercury: { ta: 'புதன்', en: 'Mercury', hi: 'बुध', te: 'బుధుడు', kn: 'ಬುಧ', ml: 'ബുധൻ', shortTa: 'புத', shortEn: 'Me' },
  jupiter: { ta: 'குரு', en: 'Jupiter', hi: 'गुरु', te: 'గురువు', kn: 'ಗುರು', ml: 'വ്യാഴം', shortTa: 'குரு', shortEn: 'Ju' },
  venus: { ta: 'சுக்கிரன்', en: 'Venus', hi: 'शुक्र', te: 'శుక్రుడు', kn: 'ಶುಕ್ರ', ml: 'ശുക്രൻ', shortTa: 'சுக்', shortEn: 'Ve' },
  saturn: { ta: 'சனி', en: 'Saturn', hi: 'शनि', te: 'శని', kn: 'ಶನಿ', ml: 'ശനി', shortTa: 'சனி', shortEn: 'Sa' },
  rahu: { ta: 'பாம்பு (ராகு)', en: 'Rahu', hi: 'राहु', te: 'రాహు', kn: 'ರಾಹು', ml: 'രാഹു', shortTa: 'பாம்பு', shortEn: 'Ra' },
  ketu: { ta: 'கேது', en: 'Ketu', hi: 'केतु', te: 'కేతువు', kn: 'ಕೇತು', ml: 'കേതു', shortTa: 'கேது', shortEn: 'Ke' },
  snake: { ta: 'பாம்பு (ராகு)', en: 'Rahu (Snake)', hi: 'राहु', te: 'రాహు', kn: 'ರಾಹು', ml: 'രാഹു', shortTa: 'பாம்பு', shortEn: 'Sn' }
};

export const GOCHARA_DISPLAY_NAMES = {
  sun: { en: 'Sun', ta: 'சூரியன்' },
  moon: { en: 'Moon', ta: 'சந்திரன்' },
  mars: { en: 'Mars', ta: 'செவ்வாய்' },
  mercury: { en: 'Mercury', ta: 'புதன்' },
  jupiter: { en: 'Jupiter', ta: 'குரு' },
  venus: { en: 'Venus', ta: 'சுக்கிரன்' },
  saturn: { en: 'Saturn', ta: 'சனி' },
  rahu: { en: 'Rahu', ta: 'ராகு' },
  ketu: { en: 'Ketu', ta: 'கேது' }
};

export const JAMA_DISPLAY_NAMES = {
  jupiter: { en: 'Jupiter', ta: 'குரு' },
  mercury: { en: 'Mercury', ta: 'புதன்' },
  venus: { en: 'Venus', ta: 'சுக்கிரன்' },
  saturn: { en: 'Saturn', ta: 'சனி' },
  moon: { en: 'Moon', ta: 'சந்திரன்' },
  snake: { en: 'Snake', ta: 'பாம்பு' },
  rahu: { en: 'Snake', ta: 'பாம்பு' },
  sun: { en: 'Sun', ta: 'சூரியன்' },
  mars: { en: 'Mars', ta: 'செவ்வாய்' }
};

export const SHORT_NAMES_TA = {
  sun: 'சூரியன்',
  moon: 'சந்திரன்',
  mars: 'செவ்வாய்',
  mercury: 'புதன்',
  jupiter: 'குரு',
  venus: 'சுக்கிரன்',
  saturn: 'சனி',
  rahu: 'ராகு',
  ketu: 'கேது',
  snake: 'பாம்பு'
};

export const SHORT_NAMES_EN = {
  sun: 'Sun',
  moon: 'Moon',
  mars: 'Mars',
  mercury: 'Mercury',
  jupiter: 'Jupiter',
  venus: 'Venus',
  saturn: 'Saturn',
  rahu: 'Rahu',
  ketu: 'Ketu',
  snake: 'Snake'
};

export const JAMA_PREFIXES = {
  ta: 'ஜா.',
  en: 'Ja.',
  hi: 'जा.',
  te: 'జా.',
  kn: 'ಜಾ.',
  ml: 'ജാ.'
};

export const DIGNITY_SHORT_LABELS = {
  ta: { ucham: '(உச்ச)', atchi: '(ஆட்சி)', neecham: '(நீச)' },
  en: { ucham: '(Ex)', atchi: '(Own)', neecham: '(Deb)' },
  hi: { ucham: '(उच्च)', atchi: '(स्व)', neecham: '(नीच)' },
  te: { ucham: '(ఉచ్ఛ)', atchi: '(స్వ)', neecham: '(నీచ)' },
  kn: { ucham: '(ಉಚ್ಚ)', atchi: '(ಸ್ವ)', neecham: '(ನೀಚ)' },
  ml: { ucham: '(ഉച്ച)', atchi: '(സ്വ)', neecham: '(നീച)' }
};

export const RETROGRADE_SYMBOLS = {
  ta: '(வ)',
  hi: '(व)',
  te: '(వ)',
  kn: '(ವ)',
  ml: '(വ)',
  en: '(R)'
};

export const getRetroSymbol = (lang) => {
  const safe = (lang || 'ta').split('-')[0].toLowerCase();
  return RETROGRADE_SYMBOLS[safe] || '(வ)';
};

export function normalizePlanetKey(nameOrKey) {
  if (!nameOrKey) return '';
  const clean = String(nameOrKey).replace(/[^a-zA-Z]/g, '').toLowerCase();
  if (clean.includes('sun')) return 'sun';
  if (clean.includes('moon')) return 'moon';
  if (clean.includes('mars')) return 'mars';
  if (clean.includes('mercury')) return 'mercury';
  if (clean.includes('jupiter')) return 'jupiter';
  if (clean.includes('venus')) return 'venus';
  if (clean.includes('saturn')) return 'saturn';
  if (clean.includes('rahu')) return 'rahu';
  if (clean.includes('ketu')) return 'ketu';
  if (clean.includes('snake')) return 'snake';
  return clean;
}

export function getPlanetDisplayName(rawName, lang = 'ta') {
  const safeLang = (lang || 'ta').split('-')[0].toLowerCase();
  const key = normalizePlanetKey(rawName);
  const entry = PLANET_DISPLAY_NAMES[key];
  if (!entry) return rawName || '-';
  return entry[safeLang] || entry.ta || entry.en || rawName;
}

// ============================================================================
// 4. Nakshatras
// ============================================================================
export const NAKSHATRAS_TAMIL = [
  'அஸ்வினி',       // 0
  'பரணி',          // 1
  'கார்த்திகை',    // 2
  'ரோகிணி',        // 3
  'மிருகசீரிடம்',  // 4
  'திருவாதிரை',    // 5
  'புனர்பூசம்',    // 6
  'பூசம்',          // 7
  'ஆயில்யம்',       // 8
  'மகம்',           // 9
  'பூரம்',          // 10
  'உத்திரம்',       // 11
  'அஸ்தம்',         // 12
  'சித்திரை',      // 13
  'சுவாதி',        // 14
  'விசாகம்',        // 15
  'அனுஷம்',        // 16
  'கேட்டை',        // 17
  'மூலம்',          // 18
  'பூராடம்',        // 19
  'உத்திராடம்',     // 20
  'திருவோணம்',      // 21
  'அவிட்டம்',       // 22
  'சதயம்',          // 23
  'பூரட்டாதி',      // 24
  'உத்திரட்டாதி',   // 25
  'ரேவதி'           // 26
];

export const NAKSHATRAS_EN = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Moola', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

// ============================================================================
// 5. Classical Rasi & Planet Rays (கதிர்கள்)
// ============================================================================
// மேஷம்: 7, ரிஷபம்: 8, மிதுனம்: 5, கடகம்: 3, சிம்மம்: 7, கன்னி: 11,
// துலாம்: 2, விருச்சிகம்: 4, தனுசு: 6, மகரம்: 8, கும்பம்: 8, மீனம்: 27
export const RASI_RAYS = [7, 8, 5, 3, 7, 11, 2, 4, 6, 8, 8, 27];
export const RASI_CLASSICAL_RAYS = RASI_RAYS;

// Sun: 5, Moon: 21, Mars: 8, Mercury: 16, Jupiter: 10, Venus: 20, Saturn: 4, Rahu: 4, Ketu: 4
export const BASE_PLANET_RAYS = {
  sun: 5,
  moon: 21,
  mars: 8,
  mercury: 16,
  jupiter: 10,
  venus: 20,
  saturn: 4,
  rahu: 4,
  ketu: 4,
  snake: 4
};
export const PLANET_BASE_RAYS_TABLE = BASE_PLANET_RAYS;

export const GENERAL_RASI_RAYS = [
  { id: 0, rays: 7 },
  { id: 1, rays: 8 },
  { id: 2, rays: 5 },
  { id: 3, rays: 3 },
  { id: 4, rays: 7 },
  { id: 5, rays: 11 },
  { id: 6, rays: 2 },
  { id: 7, rays: 4 },
  { id: 8, rays: 6 },
  { id: 9, rays: 8 },
  { id: 10, rays: 8 },
  { id: 11, rays: 27 }
];

export const GENERAL_PLANET_RAYS = [
  {
    key: 'Sun',
    rays: 5,
    names: { ta: 'சூரியன்', en: 'Sun', hi: 'सूर्य', te: 'సూర్యుడు', kn: 'ಸೂರ್ಯ', ml: 'സൂര്യൻ' },
    shortCodes: { ta: 'சூரி', en: 'Su', hi: 'सूर्य', te: 'సూర్య', kn: 'ಸೂರ್ಯ', ml: 'സൂര്യ' }
  },
  {
    key: 'Moon',
    rays: 21,
    isTimingPlanet: true,
    names: { ta: 'சந்திரன்', en: 'Moon', hi: 'चंद्र', te: 'చంద్రుడు', kn: 'ಚಂದ್ರ', ml: 'ചന്ദ്രൻ' },
    shortCodes: { ta: 'சந்', en: 'Mo', hi: 'चंद्र', te: 'చంద్ర', kn: 'ಚಂದ್ರ', ml: 'ചന്ദ്ര' }
  },
  {
    key: 'Mars',
    rays: 8,
    names: { ta: 'செவ்வாய்', en: 'Mars', hi: 'मंगल', te: 'కుజుడు', kn: 'ಮಂಗಳ', ml: 'ചൊവ്വ' },
    shortCodes: { ta: 'செவ்', en: 'Ma', hi: 'मंग', te: 'కుజ', kn: 'ಮಂ', ml: 'ചൊ' }
  },
  {
    key: 'Mercury',
    rays: 16,
    names: { ta: 'புதன்', en: 'Mercury', hi: 'बुध', te: 'బుధుడు', kn: 'ಬುಧ', ml: 'ബുധൻ' },
    shortCodes: { ta: 'புத', en: 'Me', hi: 'बुध', te: 'బుధ', kn: 'ಬುಧ', ml: 'ബുധ' }
  },
  {
    key: 'Jupiter',
    rays: 10,
    names: { ta: 'குரு', en: 'Jupiter', hi: 'गुरु', te: 'గురువు', kn: 'ಗುರು', ml: 'വ്യാഴം' },
    shortCodes: { ta: 'குரு', en: 'Ju', hi: 'गुरु', te: 'గురు', kn: 'ಗುರು', ml: 'വ്യാ' }
  },
  {
    key: 'Venus',
    rays: 20,
    names: { ta: 'சுக்கிரன்', en: 'Venus', hi: 'शुक्र', te: 'శుక్రుడు', kn: 'ಶುಕ್ರ', ml: 'ശുക്രൻ' },
    shortCodes: { ta: 'சுக்', en: 'Ve', hi: 'शुक्र', te: 'శుక్ర', kn: 'ಶುಕ್ರ', ml: 'ശു' }
  },
  {
    key: 'Saturn',
    rays: 4,
    names: { ta: 'சனி', en: 'Saturn', hi: 'शनि', te: 'శని', kn: 'ಶನಿ', ml: 'ശനി' },
    shortCodes: { ta: 'சனி', en: 'Sa', hi: 'शनि', te: 'శని', kn: 'ಶನಿ', ml: 'ശനി' }
  },
  {
    key: 'Rahu',
    rays: 4,
    names: { ta: 'பாம்பு (ராகு)', en: 'Rahu (Snake)', hi: 'राहु (सर्प)', te: 'రాహు (పాము)', kn: 'ರಾಹು', ml: 'രാഹു' },
    shortCodes: { ta: 'பாம்பு', en: 'Ra/Sn', hi: 'राहु', te: 'రాహు', kn: 'ರಾಹು', ml: 'രാ' }
  },
  {
    key: 'Ketu',
    rays: 4,
    names: { ta: 'கேது', en: 'Ketu', hi: 'केतु', te: 'కేతువు', kn: 'ಕೇತು', ml: 'കേതു' },
    shortCodes: { ta: 'கேது', en: 'Ke', hi: 'केतु', te: 'కేతు', kn: 'ಕೇತು', ml: 'കേ' }
  }
];

// ============================================================================
// 6. Chart & Rays Sub-Component UI Translations (6 Languages)
// ============================================================================
export const CHART_TOOLTIP_LABELS = {
  ta: {
    rasi: 'ராசி:',
    rasiLord: 'ராசி அதிபதி:',
    nakshatra: 'நட்சத்திரம்:',
    nakshatraLord: 'நட்சத்திர அதிபதி:',
    pada: 'நட்சத்திர பாதம்:',
    padaLord: 'நட்சத்திர பாத அதிபதி:',
    retrograde: 'வக்ரம்',
    starsAndPadas: 'நட்சத்திரங்கள் & பாதங்கள்:',
    padaLords: 'பாத அதிபதிகள்:',
    lord: 'அதிபதி'
  },
  en: {
    rasi: 'Rasi:',
    rasiLord: 'Rasi Lord:',
    nakshatra: 'Nakshatra:',
    nakshatraLord: 'Nakshatra Lord:',
    pada: 'Pada:',
    padaLord: 'Pada Lord:',
    retrograde: 'Retrograde',
    starsAndPadas: 'Constituent Stars & Padas:',
    padaLords: 'Pada Lords:',
    lord: 'Lord'
  },
  hi: {
    rasi: 'राशि:',
    rasiLord: 'राशि स्वामी:',
    nakshatra: 'नक्षत्र:',
    nakshatraLord: 'नक्षत्र स्वामी:',
    pada: 'चरण / पद:',
    padaLord: 'पद स्वामी:',
    retrograde: 'वक्री',
    starsAndPadas: 'नक्षत्र और पद:',
    padaLords: 'पद स्वामी:',
    lord: 'स्वामी'
  },
  te: {
    rasi: 'రాశి:',
    rasiLord: 'రాశి అధిపతి:',
    nakshatra: 'నక్షత్రం:',
    nakshatraLord: 'నక్షత్ర అధిపతి:',
    pada: 'పాదం:',
    padaLord: 'పాద అధిపతి:',
    retrograde: 'వక్ర',
    starsAndPadas: 'నక్షత్రాలు మరియు పాదాలు:',
    padaLords: 'పాద అధిపతులు:',
    lord: 'అధిపతి'
  },
  kn: {
    rasi: 'ರಾಶಿ:',
    rasiLord: 'ರಾಶಿ ಅಧಿಪತಿ:',
    nakshatra: 'ನಕ್ಷತ್ರ:',
    nakshatraLord: 'ನಕ್ಷತ್ರ ಅಧಿಪತಿ:',
    pada: 'ಪಾದ:',
    padaLord: 'ಪಾದ ಅಧಿಪತಿ:',
    retrograde: 'ವಕ್ರ',
    starsAndPadas: 'ನಕ್ಷತ್ರಗಳು ಮತ್ತು ಪಾದಗಳು:',
    padaLords: 'ಪಾದ ಅಧಿಪತಿಗಳು:',
    lord: 'ಅಧಿಪತಿ'
  },
  ml: {
    rasi: 'രാശി:',
    rasiLord: 'രാശി അധിപൻ:',
    nakshatra: 'നക്ഷത്രം:',
    nakshatraLord: 'നക്ഷത്ര അധിപൻ:',
    pada: 'പാദം:',
    padaLord: 'പാദ അധിപൻ:',
    retrograde: 'വക്രം',
    starsAndPadas: 'നക്ഷത്രങ്ങളും പാദങ്ങളും:',
    padaLords: 'പാദ അധിപന്മാർ:',
    lord: 'അധിപൻ'
  }
};

export const RASI_RAYS_12_UI_TEXT = {
  ta: {
    cardTitle: 'ராசி வாரியான கணக்கிடப்பட்ட கதிர் சக்கரம்',
    cardBadge: '12 கட்ட கதிர் சக்கரம்',
    formulaShort: 'மொத்த கதிர் = ராசி கதிர் + நின்றவை + பார்வை',
    rule1: 'உச்சம் × 3',
    rule2: 'ஆட்சி × 2',
    rule3: 'நீசம் × 0',
    rule4: 'பார்வை ÷ 2',
    toggleTransit: 'கோச்சாரம்',
    toggleAll: 'அனைத்து (ஜாமம் உட்பட)',
    total12Signs: 'மொத்த கதிர்கள்',
    raysUnit: 'கதிர்',
    viewTableBtn: 'விரிவான அட்டவணை',
    hideTableBtn: 'அட்டவணையை மறை',
    centerTitle: 'கதிர் சக்கர விவரம்',
    centerFormulaRasi: 'ராசி கதிர்',
    centerFormulaStanding: 'நின்றவை',
    centerFormulaAspect: 'பார்வை',
    baseRasiRayTitle: 'ராசி அடிப்படை கதிர்',
    aspectLabel: 'பார்வை',
    jamaPlanetLabel: '(ஜாம கிரகம்)',
    transitPlanetLabel: '(கோச்சாரம்)',
    udhayamBadge: 'உதயம்',
    aarudamBadge: 'ஆரூடம்',
    kavippuBadge: 'கவிப்பு',
    lblRasi: 'ராசி',
    lblStanding: 'நின்றவை',
    lblAspect: 'பார்வை',
    colRasi: 'ராசி',
    colBase: 'ராசி',
    colStanding: 'நின்ற கிரகம் (கதிர்)',
    colAspect: 'பார்வை கிரகம் (÷2)',
    colTotal: 'மொத்தம்'
  },
  en: {
    cardTitle: '12-Box Calculated Rasi Rays Chart',
    cardBadge: '12-Box Rays Chart',
    formulaShort: 'Total Rays = Rasi Ray + Standing + Aspect',
    rule1: 'Exalted × 3',
    rule2: 'Own × 2',
    rule3: 'Debilitated × 0',
    rule4: 'Aspect ÷ 2',
    toggleTransit: 'Transit',
    toggleAll: 'All (Incl. Jama)',
    total12Signs: 'Total Rays',
    raysUnit: 'Rays',
    viewTableBtn: 'Detailed Table',
    hideTableBtn: 'Hide Table',
    centerTitle: 'Rays Chakra Summary',
    centerFormulaRasi: 'Rasi Ray',
    centerFormulaStanding: 'Standing',
    centerFormulaAspect: 'Aspect',
    baseRasiRayTitle: 'Base Rasi Ray',
    aspectLabel: 'Aspect',
    jamaPlanetLabel: '(Jama Planet)',
    transitPlanetLabel: '(Transit)',
    udhayamBadge: 'Udhayam',
    aarudamBadge: 'Aarudam',
    kavippuBadge: 'Kavippu',
    lblRasi: 'Rasi',
    lblStanding: 'Standing',
    lblAspect: 'Aspect',
    colRasi: 'Sign',
    colBase: 'Sign',
    colStanding: 'Standing Planets (Ray)',
    colAspect: 'Aspecting Planets (÷2)',
    colTotal: 'Total'
  },
  hi: {
    cardTitle: '12 राशि गणना किरण चक्र',
    cardBadge: '12 भाव किरण चक्र',
    formulaShort: 'कुल किरण = राशि + स्थित + दृष्टि',
    rule1: 'उच्च × 3',
    rule2: 'स्वक्षेत्र × 2',
    rule3: 'नीच × 0',
    rule4: 'दृष्टि ÷ 2',
    toggleTransit: 'गोचर',
    toggleAll: 'सभी',
    total12Signs: 'कुल किरणें',
    raysUnit: 'किरण',
    viewTableBtn: 'विस्तृत तालिका',
    hideTableBtn: 'छिपाएं',
    centerTitle: 'किरण चक्र सारांश',
    centerFormulaRasi: 'राशि किरण',
    centerFormulaStanding: 'स्थित',
    centerFormulaAspect: 'दृष्टि',
    baseRasiRayTitle: 'राशि मूल किरण',
    aspectLabel: 'दृष्टि',
    jamaPlanetLabel: '(जाम ग्रह)',
    transitPlanetLabel: '(गोचर)',
    udhayamBadge: 'उदय',
    aarudamBadge: 'आरूढ़',
    kavippuBadge: 'कविप्पु',
    lblRasi: 'राशि',
    lblStanding: 'स्थित',
    lblAspect: 'दृष्टि',
    colRasi: 'राशि',
    colBase: 'मूल',
    colStanding: 'स्थित ग्रह',
    colAspect: 'दृष्टि ग्रह',
    colTotal: 'कुल'
  },
  te: {
    cardTitle: '12 రాశుల గణిత కిరణ చక్రం',
    cardBadge: '12 గడుల కిరణ చక్రం',
    formulaShort: 'మొత్తం = రాశి + స్థితి + దృష్టి',
    rule1: 'ఉచ్ఛ × 3',
    rule2: 'స్వక్షేత్రం × 2',
    rule3: 'నీచ × 0',
    rule4: 'దృష్టి ÷ 2',
    toggleTransit: 'గోచారం',
    toggleAll: 'అన్ని',
    total12Signs: 'మొత్తం కిరణాలు',
    raysUnit: 'కిరణాలు',
    viewTableBtn: 'వివరణ పట్టిక',
    hideTableBtn: 'దాచు',
    centerTitle: 'కిరణ చక్ర సారాంశం',
    centerFormulaRasi: 'రాశి కిరణం',
    centerFormulaStanding: 'స్థితి',
    centerFormulaAspect: 'దృష్టి',
    baseRasiRayTitle: 'రాశి మూల కిరణం',
    aspectLabel: 'దృష్టి',
    jamaPlanetLabel: '(జామ గ్రహం)',
    transitPlanetLabel: '(గోచారం)',
    udhayamBadge: 'ఉదయం',
    aarudamBadge: 'ఆరూఢం',
    kavippuBadge: 'కవిప్పు',
    lblRasi: 'రాశి',
    lblStanding: 'స్థితి',
    lblAspect: 'దృష్టి',
    colRasi: 'రాశి',
    colBase: 'రాశి',
    colStanding: 'స్థితి గ్రహాలు',
    colAspect: 'దృష్టి గ్రహాలు',
    colTotal: 'మొత్తం'
  },
  kn: {
    cardTitle: '12 ರಾಶಿಗಳ ಗಣಿತ ಕಿರಣ ಚಕ್ರ',
    cardBadge: '12 ಮನೆಗಳ ಕಿರಣ ಚಕ್ರ',
    formulaShort: 'ಒಟ್ಟು = ರಾಶಿ + ಸ್ಥಿತ + ದೃಷ್ಟಿ',
    rule1: 'ಉಚ್ಚ × 3',
    rule2: 'ಸ್ವಕ್ಷೇತ್ರ × 2',
    rule3: 'ನೀಚ × 0',
    rule4: 'ದೃಷ್ಟಿ ÷ 2',
    toggleTransit: 'ಗೋಚಾರ',
    toggleAll: 'ಎಲ್ಲವೂ',
    total12Signs: 'ಒಟ್ಟು ಕಿರಣಗಳು',
    raysUnit: 'ಕಿರಣ',
    viewTableBtn: 'ವಿವರಣಾ ಪಟ್ಟಿ',
    hideTableBtn: 'ಮರೆಮಾಡಿ',
    centerTitle: 'ಕಿರಣ ಚಕ್ರ ಸಾರಾಂಶ',
    centerFormulaRasi: 'ರಾಶಿ ಕಿರಣ',
    centerFormulaStanding: 'ಸ್ಥಿತ',
    centerFormulaAspect: 'ದೃಷ್ಟಿ',
    baseRasiRayTitle: 'ರಾಶಿ ಮೂಲ ಕಿರಣ',
    aspectLabel: 'ದೃಷ್ಟಿ',
    jamaPlanetLabel: '(ಜಾಮ ಗ್ರಹ)',
    transitPlanetLabel: '(ಗೋಚಾರ)',
    udhayamBadge: 'ಉದಯ',
    aarudamBadge: 'ಆರೂಢ',
    kavippuBadge: 'ಕವಿಪ್ಪು',
    lblRasi: 'ರಾಶಿ',
    lblStanding: 'ಸ್ಥಿತ',
    lblAspect: 'ದೃಷ್ಟಿ',
    colRasi: 'ರಾಶಿ',
    colBase: 'ರಾಶಿ',
    colStanding: 'ಸ್ಥಿತ ಗ್ರಹ',
    colAspect: 'ದೃಷ್ಟಿ ಗ್ರಹ',
    colTotal: 'ಒಟ್ಟು'
  },
  ml: {
    cardTitle: '12 രാശി കണക്കാക്കിയ കിരണ ചക്രം',
    cardBadge: '12 കള്ളികളുടെ കിരണ ചക്രം',
    formulaShort: 'ആകെ = രാശി + നിന്നത് + ദൃഷ്ടി',
    rule1: 'ഉച്ചം × 3',
    rule2: 'സ്വക്ഷേത്രം × 2',
    rule3: 'നീചം × 0',
    rule4: 'ദൃഷ്ടി ÷ 2',
    toggleTransit: 'ഗോചാരം',
    toggleAll: 'എല്ലാം',
    total12Signs: 'ആകെ കിരണങ്ങൾ',
    raysUnit: 'കിരണം',
    viewTableBtn: 'വിശദ പട്ടിക',
    hideTableBtn: 'മറയ്ക്കുക',
    centerTitle: 'കിരണ ചക്ര സംഗ്രഹം',
    centerFormulaRasi: 'രാശി കിരണം',
    centerFormulaStanding: 'നിന്നത്',
    centerFormulaAspect: 'ദൃഷ്ടി',
    baseRasiRayTitle: 'രാശി അടിസ്ഥാന കിരണം',
    aspectLabel: 'ദൃഷ്ടി',
    jamaPlanetLabel: '(ജാമ ഗ്രഹം)',
    transitPlanetLabel: '(ഗോചാരം)',
    udhayamBadge: 'ഉദയം',
    aarudamBadge: 'ആരൂഢം',
    kavippuBadge: 'കവിപ്പ്',
    lblRasi: 'രാശി',
    lblStanding: 'നിന്നത്',
    lblAspect: 'ദൃഷ്ടി',
    colRasi: 'രാശി',
    colBase: 'രാശി',
    colStanding: 'നിന്ന ഗ്രഹങ്ങൾ',
    colAspect: 'ദൃഷ്ടി ഗ്രഹങ്ങൾ',
    colTotal: 'ആകെ'
  }
};

export const GENERAL_RAYS_UI_TEXT = {
  ta: {
    cardTitle: 'பொது ராசி கதிர் & கிரக கதிர்',
    cardBadge: 'பாரம்பரிய கதிர் எண்கள்',
    rasiTableTitle: 'பொது ராசி கதிர்கள் (General Rasi Rays)',
    planetTableTitle: 'பொது கிரக கதிர்கள் (General Planet Rays)',
    colNo: '#',
    colRasi: 'ராசி',
    colLord: 'அதிபதி',
    colPlanet: 'கிரகம்',
    colCode: 'குறியீடு',
    colRays: 'கதிர்',
    totalText: 'மொத்த கதிர்கள்',
    raysUnit: 'கதிர்கள்',
    infoTitle: 'கதிர்களின் முக்கியத்துவம் (Significance of Rays):',
    infoPoint1: 'சம்பவ கால நிர்ணயம்: சந்திரனின் 21 கதிர்களைக் கொண்டு காரியம் எப்போது நிறைவேறும் என்பதைக் கணக்கிடலாம்.',
    infoPoint2: 'ஆற்றல் அளவீடு: ராசிகள் மற்றும் கிரகங்களின் இயற்கை கதிர்கள் அவற்றின் பலத்தையும் கதிர்வீச்சு ஆற்றலையும் குறிக்கின்றன.',
    udhayamBadge: 'உதயம்',
    aarudamBadge: 'ஆரூடம்',
    kavippuBadge: 'கவிப்பு',
    timingBadge: 'கால நிர்ணயம்'
  },
  en: {
    cardTitle: 'General Rasi & Planet Rays',
    cardBadge: 'Classical Ray Values',
    rasiTableTitle: 'General Rasi Rays (12 Signs)',
    planetTableTitle: 'General Planet Rays (9 Grahas)',
    colNo: '#',
    colRasi: 'Sign',
    colLord: 'Lord',
    colPlanet: 'Planet',
    colCode: 'Code',
    colRays: 'Rays',
    totalText: 'Total Rays',
    raysUnit: 'Rays',
    infoTitle: 'Significance of Planetary & Rasi Rays:',
    infoPoint1: 'Sambhava Kala Nirnayam: The Moon\'s 21 rays are classically used to forecast the precise time of fruition.',
    infoPoint2: 'Potency & Radiation: General ray numbers indicate functional potency and horary radiation of signs and planets.',
    udhayamBadge: 'Udhayam',
    aarudamBadge: 'Aarudam',
    kavippuBadge: 'Kavippu',
    timingBadge: 'Timing'
  },
  hi: {
    cardTitle: 'सामान्य राशि एवं ग्रह किरणें',
    cardBadge: 'शास्त्रीय प्रश्न किरण मान',
    rasiTableTitle: 'सामान्य राशि किरणें (12 राशियां)',
    planetTableTitle: 'सामान्य ग्रह किरणें (9 ग्रह)',
    colNo: '#',
    colRasi: 'राशि',
    colLord: 'स्वामी',
    colPlanet: 'ग्रह',
    colCode: 'संकेत',
    colRays: 'किरण',
    totalText: 'कुल किरणें',
    raysUnit: 'किरणें',
    infoTitle: 'किरणों का महत्व:',
    infoPoint1: 'घटना काल निर्धारण: चंद्र की 21 किरणों से कार्य सिद्धि के समय का सटीक अनुमान लगाया जाता है।',
    infoPoint2: 'ऊर्जा और शक्ति: राशि और ग्रह किरणें उनकी आंतरिक क्षमता को दर्शाती हैं।',
    udhayamBadge: 'उदय',
    aarudamBadge: 'आरूढ़',
    kavippuBadge: 'कविप्पु',
    timingBadge: 'काल'
  },
  te: {
    cardTitle: 'సాధారణ రాశి & గ్రహ కిరణాలు',
    cardBadge: 'శాస్త్రీయ ప్రశ్న కిరణ విలువలు',
    rasiTableTitle: 'సాధారణ రాశి కిరణాలు (12 రాశులు)',
    planetTableTitle: 'సాధారణ గ్రహ కిరణాలు (9 గ్రహాలు)',
    colNo: '#',
    colRasi: 'రాశి',
    colLord: 'అధిపతి',
    colPlanet: 'గ్రహం',
    colCode: 'సంకేతం',
    colRays: 'కిరణాలు',
    totalText: 'మొత్తం కిరణాలు',
    raysUnit: 'కిరణాలు',
    infoTitle: 'కిరణాల ప్రాముఖ్యత:',
    infoPoint1: 'సంభవ కాల నిర్ణయం: చంద్రుని 21 కిరణాలతో కార్యం ఎప్పుడు నెరవేరుతుందో నిర్ణయిస్తారు.',
    infoPoint2: 'రాశి మరియు గ్రహ కిరణాలు వాటి అంతర్గత బలాన్ని సూచిస్తాయి.',
    udhayamBadge: 'ఉదయం',
    aarudamBadge: 'ఆరూఢం',
    kavippuBadge: 'కవిప్పు',
    timingBadge: 'కాలం'
  },
  kn: {
    cardTitle: 'ಸಾಮಾನ್ಯ ರಾಶಿ ಮತ್ತು ಗ್ರಹ ಕಿರಣಗಳು',
    cardBadge: 'ಶಾಸ್ತ್ರೀಯ ಪ್ರಶ್ನ ಕಿರಣ ಮೌಲ್ಯಗಳು',
    rasiTableTitle: 'ಸಾಮಾನ್ಯ ರಾಶಿ ಕಿರಣಗಳು (12 ರಾಶಿಗಳು)',
    planetTableTitle: 'ಸಾಮಾನ್ಯ ಗ್ರಹ ಕಿರಣಗಳು (9 ಗ್ರಹಗಳು)',
    colNo: '#',
    colRasi: 'ರಾಶಿ',
    colLord: 'ಅಧಿಪತಿ',
    colPlanet: 'ಗ್ರಹ',
    colCode: 'ಸಂಕೇತ',
    colRays: 'ಕಿರಣಗಳು',
    totalText: 'ಒಟ್ಟು ಕಿರಣಗಳು',
    raysUnit: 'ಕಿರಣಗಳು',
    infoTitle: 'ಕಿರಣಗಳ ಪ್ರಾಮುಖ್ಯತೆ:',
    infoPoint1: 'ಸಂಭವ ಕಾಲ ನಿರ್ಣಯ: ಚಂದ್ರನ 21 ಕಿರಣಗಳಿಂದ ಕಾರ್ಯ ಸಿದ್ಧಿಯ ಸಮಯವನ್ನು ನಿರ್ಧರಿಸಲಾಗುತ್ತದೆ.',
    infoPoint2: 'ರಾಶಿ ಮತ್ತು ಗ್ರಹ ಕಿರಣಗಳು ಅವುಗಳ ಆಂತರಿಕ ಶಕ್ತಿಯನ್ನು ಪ್ರತಿನಿಧಿಸುತ್ತವೆ.',
    udhayamBadge: 'ಉದಯ',
    aarudamBadge: 'ಆರೂಢ',
    kavippuBadge: 'ಕವಿಪ್ಪು',
    timingBadge: 'ಕಾಲ'
  },
  ml: {
    cardTitle: 'പൊതു രാശി & ഗ്രഹ കിരണങ്ങൾ',
    cardBadge: 'ശാസ്ത്രീയ പ്രശ്ന കിരണ മൂല്യങ്ങൾ',
    rasiTableTitle: 'പൊതു രാശി കിരണങ്ങൾ (12 രാശികൾ)',
    planetTableTitle: 'പൊതു ഗ്രഹ കിരണങ്ങൾ (9 ഗ്രഹങ്ങൾ)',
    colNo: '#',
    colRasi: 'രാശി',
    colLord: 'അധിപൻ',
    colPlanet: 'ഗ്രഹം',
    colCode: 'സൂചിക',
    colRays: 'കിരണങ്ങൾ',
    totalText: 'ആകെ കിരണങ്ങൾ',
    raysUnit: 'കിരണങ്ങൾ',
    infoTitle: 'കിരണങ്ങളുടെ പ്രാധാന്യം:',
    infoPoint1: 'സംഭവ കാല നിർണ്ണയം: ചന്ദ്രന്റെ 21 കിരണങ്ങൾ ഉപയോഗിച്ച് കാര്യം എപ്പോൾ നടക്കുമെന്ന് കണക്കാക്കുന്നു.',
    infoPoint2: 'രാശികളുടെയും ഗ്രഹങ്ങളുടെയും കിരണങ്ങൾ അവയുടെ അന്തർലീനമായ ശക്തിയെ കാണിക്കുന്നു.',
    udhayamBadge: 'ഉദയം',
    aarudamBadge: 'ആരൂഢം',
    kavippuBadge: 'കവിപ്പ്',
    timingBadge: 'കാലം'
  }
};

// ============================================================================
// 7. Classical FAQs & Client Advisory Questions Seed Data
// ============================================================================
export const JAMAKOL_FAQ_ITEMS = [
  {
    id: 'faq1',
    qEn: 'Who originated the Jamakkol Prasannam system?',
    qTa: 'ஜாமக்கோள் பிரசன்ன முறையை உருவாக்கியவர் யார்?',
    aEn: 'The system was codified by the revered Tamil astrological sage Sri Upendra Achariyar. It synthesizes instantaneous planetary transits with fixed 8 Jamam diurnal divisions for infallible day-to-day horary predictions.',
    aTa: 'இம்முறையை ஸ்ரீ உபேந்திர ஆச்சாரியார் அருளிச்செய்தார். பகல் 8 ஜாமங்கள், இரவு 8 ஜாமங்கள் என பிரித்து, கோச்சார கிரகங்களுடன் 8 ஜாமக் கிரகங்களை இணைத்து மிகத் துல்லியமாக பலன் சொல்லும் முறை இதுவாகும்.'
  },
  {
    id: 'faq2',
    qEn: 'Why are the 4 fixed signs (Taurus, Leo, Scorpio, Aquarius) excluded from outer Jama Grahas?',
    qTa: 'ஜாமக் கிரகங்கள் சுழற்சியில் 4 ஸ்திர ராசிகள் (ரிஷபம், சிம்மம், விருச்சிகம், கும்பம்) சேர்க்கப்படாதது ஏன்?',
    aEn: 'Classical Jamakkol assigns outer rotating grahas exclusively to the 4 cardinal (Chara) and 4 dual (Dwiswabhava) signs. Fixed (Sthira) signs represent immutable permanence and are preserved as the fixed cardinal pivots.',
    aTa: 'ஜாமக் கிரகங்கள் சரம் மற்றும் உபய ராசிகளான 8 வீடுகளில் மட்டுமே வலம் வருகின்றன. ஸ்திர ராசிகள் நிலைத்தன்மை கொண்டவையாக இருப்பதால் அவை சுழற்சியில் சேர்க்கப்படாமல் உள்வட்டக் கோச்சாரத்திற்கு மட்டுமே பயன்படுத்தப்படுகின்றன.'
  },
  {
    id: 'faq3',
    qEn: 'What is the significance of Kavippu (கவிப்பு)?',
    qTa: 'கவிப்பு என்பதன் முக்கியத்துவம் என்ன?',
    aEn: 'Kavippu literally translates to an invisible covering or eclipse shroud. Any planet, house, or significator falling under the degree of Kavippu suffers temporary paralysis or hidden obstacles. Never inaugurate discussions when the querent significator is in Kavippu.',
    aTa: 'கவிப்பு என்பது இருள் அல்லது கவிந்து மூடுவது ஆகும். எந்த ஒரு கிரகமோ அல்லது பாவகமோ கவிப்பில் சிக்கினால் அந்த காரியம் தற்காலிக முடக்கத்தை அல்லது மறைமுகத் தடையைச் சந்திக்கும். பேசப்போகும் காரக கிரகம் கவிப்பில் இருக்கும்போது உடன்படிக்கைகள் செய்யக்கூடாது.'
  },
  {
    id: 'faq4',
    qEn: 'How does the Sambhava Kala Nirnayam determine timing?',
    qTa: 'சம்பவ கால நிர்ணயம் எவ்வாறு கணக்கிடப்படுகிறது?',
    aEn: "Timing is derived using the Moon's 21 Ray Matrix multiplied across the house distance between Udhayam and Aarudam. Depending on whether signs are movable, fixed, or dual, the units resolve into minutes, hours, days, or months.",
    aTa: 'சந்திரனின் 21 கதிர்களைக் கொண்டு உதயம் முதல் ஆருடம் வரையிலான இடைவெளியைப் பெருக்கி, அது சரம், ஸ்திரம், உபய ராசிகளுக்கு ஏற்ப நிமிடங்கள், மணி நேரங்கள், நாட்கள் அல்லது மாதங்களாக பலன் தரும் காலத்தை அறியலாம்.'
  }
];

export const JAMAKOL_DEFAULT_QUESTIONS = [
  {
    id: 1,
    category: 'marriage',
    categoryTa: 'திருமணம்',
    titleEn: 'Will the proposed marriage alliance materialize successfully?',
    titleTa: 'பேசப்படும் திருமண வரன் கைகூடுமா?',
    house: 7,
    karaka: 'Venus',
    karakaTa: 'சுக்கிரன்',
    verdict: 'delayed',
    successPct: 65,
    conditionEn: '7th lord / Venus vs Kavippu and Jamam Saturn aspect',
    conditionTa: '7-ஆம் அதிபதி மற்றும் சுக்கிரன் மீது கவிப்பு பார்வை உள்ளதா என்று பார்க்கவும்.',
    explanationEn: 'Venus is well positioned, but 7th lord is impacted by Jamam Saturn. Moderate delay indicated; proceed with calm negotiations.',
    explanationTa: 'சுக்கிரன் சுப வீட்டில் இருந்தாலும் 7-ஆம் அதிபதி மீது சனி தொடர்பு உள்ளது. சிறிது தாமதத்திற்குப் பின் சுபமாக முடியும்.'
  },
  {
    id: 2,
    category: 'marriage',
    categoryTa: 'திருமணம்',
    titleEn: 'Is there any third-party interference in love/marriage negotiations?',
    titleTa: 'திருமணப் பேச்சில் மறைமுக எதிர்ப்புகள் அல்லது குழப்பங்கள் உள்ளதா?',
    house: 7,
    karaka: 'Rahu',
    karakaTa: 'ராகு / பாம்பு',
    verdict: 'unfavorable',
    successPct: 35,
    conditionEn: 'Kavippu in 7th or conjunct Aarudam',
    conditionTa: 'கவிப்பு 7-ஆம் வீட்டில் அல்லது ஆருடத்தில் உள்ளதா என ஆய்வு.',
    explanationEn: 'Kavippu creates hidden obstacles or deceptive rumors. Verify all facts through trusted relatives before making commitments.',
    explanationTa: 'கவிப்பின் தாக்கத்தால் மறைமுக எதிர்ப்புகள் வர வாய்ப்புண்டு. நம்பகமான உறவினர்கள் மூலம் உண்மை நிலையை அறிந்து முடிவெடுக்கவும்.'
  },
  {
    id: 3,
    category: 'career',
    categoryTa: 'தொழில் / வேலை',
    titleEn: 'Will I secure the new job/promotion I recently interviewed for?',
    titleTa: 'விண்ணப்பித்த புதிய வேலை அல்லது பதவி உயர்வு கிடைக்குமா?',
    house: 10,
    karaka: 'Sun',
    karakaTa: 'சூரியன் / புதன்',
    verdict: 'favorable',
    successPct: 88,
    conditionEn: '10th House free of Kavippu and aspected by benefic Jama Jupiter',
    conditionTa: '10-ஆம் வீடு கவிப்பு நீங்கி சுப ஜாம குருவின் பார்வையில் உள்ளது.',
    explanationEn: 'Jama Jupiter favorably influences the 10th house while Aarudam aligns with Udhayam. Excellent prospect of job offer within days.',
    explanationTa: 'ஜாம குரு பத்தாம் பாவத்திற்கு நலம் பயக்கிறார். உதயத்திற்கு ஆருடம் சுப ஸ்தானத்தில் இருப்பதால் விரைவில் நல்ல வேலை ஆணை வரும்.'
  },
  {
    id: 4,
    category: 'career',
    categoryTa: 'தொழில் / வேலை',
    titleEn: 'Should I start a new business partnership at this moment?',
    titleTa: 'புதிய கூட்டுத் தொழில் ஆரம்பிக்கலாமா?',
    house: 7,
    karaka: 'Mercury',
    karakaTa: 'புதன்',
    verdict: 'unfavorable',
    successPct: 30,
    conditionEn: 'Mercury under debilitation / 7th lord aspected by Jama Snake',
    conditionTa: 'புதன் நீச நிலை அல்லது ஜாம பாம்பு தொடர்பில் உள்ளது.',
    explanationEn: 'Jamakkol rule advises avoiding new partnership agreements under current planetary configurations. Postpone until next auspicious Jamam.',
    explanationTa: 'ஜாமக்கோள் விதியின்படி தற்போதைய ஜாமத்தில் கூட்டு ஒப்பந்தங்கள் செய்வதைத் தவிர்ப்பது நலம்.'
  },
  {
    id: 5,
    category: 'finance',
    categoryTa: 'தனம் / பணம்',
    titleEn: 'Will pending financial payments or loans be recovered?',
    titleTa: 'வர வேண்டிய பண பாக்கிகள் மற்றும் கடன்கள் வசூலாகுமா?',
    house: 2,
    karaka: 'Jupiter',
    karakaTa: 'குரு',
    verdict: 'favorable',
    successPct: 75,
    conditionEn: '2nd / 11th Lord in Kendra to Udhayam',
    conditionTa: '2 மற்றும் 11-ஆம் அதிபதிகள் உதயத்திற்கு கேந்திரத்தில் உள்ளனர்.',
    explanationEn: 'Strong recovery indicated. Money will be remitted in multiple installments without severe litigation.',
    explanationTa: 'தன ஸ்தானம் வலிமையாக இருப்பதால் நிலுவைத் தொகை தவணைகளாக வந்து சேரும்.'
  },
  {
    id: 6,
    category: 'health',
    categoryTa: 'உடல்நலம்',
    titleEn: 'Will the ailing patient recover health speedily?',
    titleTa: 'நோயாளி விரைவில் பூரண குணமடைவாரா?',
    house: 1,
    karaka: 'Moon',
    karakaTa: 'சந்திரன் / சூரியன்',
    verdict: 'favorable',
    successPct: 82,
    conditionEn: 'Udhayam received benefic rays, Kavippu away from Lagna Lord',
    conditionTa: 'உதயத்திற்கு சுப கிரக கதிர்கள் வருகின்றன, கவிப்பு எட்டாம் வீட்டில் இல்லை.',
    explanationEn: 'Patient will respond positively to current medical treatment and regain vitality rapidly.',
    explanationTa: 'தற்போதைய மருத்துவ சிகிச்சை நல்ல பலன் தரும். விரைவில் பூரண நலம் பெறுவார்.'
  },
  {
    id: 7,
    category: 'lost_items',
    categoryTa: 'காணாமல் போனவை',
    titleEn: 'Will the misplaced / lost valuable item be found?',
    titleTa: 'தொலைந்துபோன நகை அல்லது ஆவணங்கள் மீண்டும் கிடைக்குமா?',
    house: 4,
    karaka: 'Moon',
    karakaTa: 'சந்திரன்',
    verdict: 'favorable',
    successPct: 78,
    conditionEn: 'Aarudam in fixed or movable sign; Moon with positive rays',
    conditionTa: 'ஆருடம் சுப வீட்டில் உள்ளது, சந்திரன் 21 கதிர்களுடன் சுப தொடர்பு.',
    explanationEn: 'Item is situated within the domestic premises towards the directional quadrant of Aarudam (North / East). Will be retrieved.',
    explanationTa: 'பொருள் வீட்டின் உள்ளேயே பாதுகாப்பாக உள்ளது. ஆருட திசையை நோக்கித் தேடினால் நிச்சயம் கிடைக்கும்.'
  },
  {
    id: 8,
    category: 'travel',
    categoryTa: 'பயணம் / வெளிநாடு',
    titleEn: 'Will the planned foreign travel or relocation be successful?',
    titleTa: 'வெளிநாட்டுப் பயணம் மற்றும் விசா காரியங்கள் கைகூடுமா?',
    house: 9,
    karaka: 'Rahu',
    karakaTa: 'ராகு / சந்திரன்',
    verdict: 'favorable',
    successPct: 85,
    conditionEn: '9th and 12th houses unafflicted, Aarudam in water/movable sign',
    conditionTa: '9 மற்றும் 12-ஆம் பாவகங்கள் சுப நிலையில் உள்ளன.',
    explanationEn: 'Travel sanctions and visa clearances are favored. Journey will be auspicious and yield profitable returns.',
    explanationTa: 'பயணத்திற்கான ஏற்பாடுகள் தடையின்றி முடியும். வெளிநாட்டு பயணம் அனுகூலமாக அமையும்.'
  },
  {
    id: 9,
    category: 'court',
    categoryTa: 'வழக்கு / வெற்றி',
    titleEn: 'Will the court litigation or dispute conclude in my favor?',
    titleTa: 'நீதிமன்ற வழக்கு அல்லது அரசு விவகாரங்கள் எனக்கு சாதகமாக அமையுமா?',
    house: 6,
    karaka: 'Mars',
    karakaTa: 'செவ்வாய்',
    verdict: 'favorable',
    successPct: 70,
    conditionEn: '6th lord weaker than Udhaya lord; Mars in Upachaya house',
    conditionTa: 'எதிரி ஸ்தானாதிபதியை விட உதயாதிபதி அதிக பலத்துடன் உள்ளார்.',
    explanationEn: 'Favorable settlement or verdict indicated through arbitration or legal victory.',
    explanationTa: 'உதயாதிபதியின் பலத்தால் வழக்கின் இறுதித் தீர்ப்பு அல்லது சமரசம் உங்களுக்கு சாதகமாகும்.'
  },
  {
    id: 10,
    category: 'property',
    categoryTa: 'சொத்து / பூமி',
    titleEn: 'Is this an auspicious time to purchase land or real estate property?',
    titleTa: 'நிலம் அல்லது வீடு வாங்குவதற்கு இது நல்ல நேரமா?',
    house: 4,
    karaka: 'Mars',
    karakaTa: 'செவ்வாய் / சுக்கிரன்',
    verdict: 'delayed',
    successPct: 60,
    conditionEn: '4th house aspected by Mars; verify encumbrance certificates',
    conditionTa: '4-ஆம் பாவகத்தில் செவ்வாய் பார்வை; வில்லங்க சான்றிதழை சரிபார்க்கவும்.',
    explanationEn: 'Property acquisition is viable, but thorough verification of legal title deeds is strongly urged due to minor delays.',
    explanationTa: 'சொத்து வாங்குவது நன்மையே ஆயினும், பத்திரங்கள் மற்றும் வில்லங்கங்களை இருமுறை சரிபார்ப்பது உத்தமம்.'
  }
];

// ============================================================================
// 8. Gowri Status Card (தற்போதைய கௌரி நிலை)
// ============================================================================
export const GOWRI_STATUS_CARD_TEXT = {
  title: {
    ta: 'தற்போதைய கௌரி நிலை:',
    en: 'Current Gowri Status:',
    hi: 'वर्तमान गौरी स्थिति:',
    te: 'ప్రస్తుత గౌరీ స్థితి:',
    kn: 'ಪ್ರಸ್ತುತ ಗೌರಿ ಸ್ಥಿತಿ:',
    ml: 'നിലവിലെ ഗൗരി സ്ഥിതി:'
  },
  qualities: {
    good: {
      ta: 'நல்லது',
      en: 'Good',
      hi: 'शुभ',
      te: 'మంచిది',
      kn: 'ಶುಭ',
      ml: 'നല്ലത്'
    },
    moderate: {
      ta: 'சுமார்',
      en: 'Moderate',
      hi: 'मध्यम',
      te: 'సాధారణం',
      kn: 'ಸಾಧಾರಣ',
      ml: 'സാധാരണം'
    },
    bad: {
      ta: 'நல்லதல்ல',
      en: 'Inauspicious',
      hi: 'अशुभ',
      te: 'అశుభం',
      kn: 'ಅಶುಭ',
      ml: 'അശുഭം'
    }
  }
};
