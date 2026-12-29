/**
 * Enterprise Jamakkol Prasannam Astrological Calculation Engine
 * Implements classical calculations from Jinendramala by Jain Muni Upendra Achariyar.
 * 
 * Features:
 * 1. 16 Jamams (8 Day, 8 Night, 90 mins each) with Day & Night Lords
 * 2. 8 Outer Jama Grahas rotating anti-clockwise through 8 non-fixed houses (Aries, Gemini, Cancer, Virgo, Libra, Sagittarius, Capricorn, Pisces)
 * 3. Udhayam (Ud) clockwise diurnal progression from Sunrise
 * 4. Aarudam (Ar) 5-minute Rasi step from Aries
 * 5. Kavippu (Kv) via Sun's Veedhi projection from Udhayam
 * 6. Sambhava Kala Nirnayam (Event Timing) via Moon's rays (21)
 * 7. Comprehensive verdict generation & positive/caution indicators
 */

import { calculateVedicChart, AYANAMSA_MODES } from './ephemeris.service.js';
import { JAMAKKOL_PLANETARY_RAYS, JAMAKKOL_PRASANNAM_MASTER_DATA } from './jamakkolData.js';

// The 12 standard zodiac signs
export const RASIS = [
  { id: 0, en: 'Aries', ta: 'மேஷம்', lord: 'Mars' },
  { id: 1, en: 'Taurus', ta: 'ரிஷபம்', lord: 'Venus' },
  { id: 2, en: 'Gemini', ta: 'மிதுனம்', lord: 'Mercury' },
  { id: 3, en: 'Cancer', ta: 'கடகம்', lord: 'Moon' },
  { id: 4, en: 'Leo', ta: 'சிம்மம்', lord: 'Sun' },
  { id: 5, en: 'Virgo', ta: 'கன்னி', lord: 'Mercury' },
  { id: 6, en: 'Libra', ta: 'துலாம்', lord: 'Venus' },
  { id: 7, en: 'Scorpio', ta: 'விருச்சிகம்', lord: 'Mars' },
  { id: 8, en: 'Sagittarius', ta: 'தனுசு', lord: 'Jupiter' },
  { id: 9, en: 'Capricorn', ta: 'மகரம்', lord: 'Saturn' },
  { id: 10, en: 'Aquarius', ta: 'கும்பம்', lord: 'Saturn' },
  { id: 11, en: 'Pisces', ta: 'மீனம்', lord: 'Jupiter' }
];

// The 8 Cardinal and Dual houses utilized for Jama Grahas in anti-clockwise progression
// Notice the 4 fixed signs (1: Taurus, 4: Leo, 7: Scorpio, 10: Aquarius) are skipped.
// Order in South Indian chart (clockwise): [11, 0, 2, 3, 5, 6, 8, 9]
// Anti-clockwise order: [11, 9, 8, 6, 5, 3, 2, 0]
// Top-left: Pisces(11), Left-mid: Cap(9), Bottom-left: Sagit(8), Bottom-mid: Lib(6),
// Bottom-right: Virgo(5), Right-mid: Can(3), Top-right: Gem(2), Top-mid: Aries(0)
export const JAMA_SIGNS_ORDER = [11, 0, 2, 3, 5, 6, 8, 9];

// The 8 Outer Positions & their base degrees in the outer perimeter
export const JAMA_POSITIONS = [
  { key: 'topLeft', signIndex: 11, baseDeg: 360, nameTa: 'மீனம்', nameEn: 'Pisces' },
  { key: 'topCenter', signIndex: 0, baseDeg: 45, nameTa: 'மேஷம்', nameEn: 'Aries' },
  { key: 'topRight', signIndex: 2, baseDeg: 90, nameTa: 'மிதுனம்', nameEn: 'Gemini' },
  { key: 'rightCenter', signIndex: 3, baseDeg: 135, nameTa: 'கடகம்', nameEn: 'Cancer' },
  { key: 'bottomRight', signIndex: 5, baseDeg: 180, nameTa: 'கன்னி', nameEn: 'Virgo' },
  { key: 'bottomCenter', signIndex: 6, baseDeg: 225, nameTa: 'துலாம்', nameEn: 'Libra' },
  { key: 'bottomLeft', signIndex: 8, baseDeg: 270, nameTa: 'தனுசு', nameEn: 'Sagittarius' },
  { key: 'leftCenter', signIndex: 9, baseDeg: 315, nameTa: 'மகரம்', nameEn: 'Capricorn' }
];

// The 8 Outer Jama Grahas in their fixed classical cyclic succession
export const JAMA_GRAHAS_CYCLE = [
  { key: 'Sun', nameEn: 'Sun', nameTa: 'சூரியன்', shortTa: 'சூரி', symbol: 'Su' },
  { key: 'Snake', nameEn: 'Snake', nameTa: 'பாம்பு', shortTa: 'பாம்பு', symbol: 'Sn' },
  { key: 'Moon', nameEn: 'Moon', nameTa: 'சந்திரன்', shortTa: 'சந்', symbol: 'Mo' },
  { key: 'Saturn', nameEn: 'Saturn', nameTa: 'சனி', shortTa: 'சனி', symbol: 'Sa' },
  { key: 'Venus', nameEn: 'Venus', nameTa: 'சுக்கிரன்', shortTa: 'சுக்', symbol: 'Ve' },
  { key: 'Mercury', nameEn: 'Mercury', nameTa: 'புதன்', shortTa: 'புத', symbol: 'Me' },
  { key: 'Jupiter', nameEn: 'Jupiter', nameTa: 'குரு', shortTa: 'குரு', symbol: 'Ju' },
  { key: 'Mars', nameEn: 'Mars', nameTa: 'செவ்வாய்', shortTa: 'செவ்', symbol: 'Ma' }
];

// Backwards compatibility alias
export const JAMA_GRAHAS_SEQUENCE = JAMA_GRAHAS_CYCLE;

// Day Lord Starting Index in JAMA_GRAHAS_CYCLE for each day of week (0: Sun .. 6: Sat)
export const DAY_LORD_CYCLE_INDEX = {
  0: 0, // Sunday -> Sun
  1: 2, // Monday -> Moon
  2: 7, // Tuesday -> Mars
  3: 5, // Wednesday -> Mercury
  4: 6, // Thursday -> Jupiter
  5: 4, // Friday -> Venus
  6: 3  // Saturday -> Saturn
};

// Day Lords for the 7 days of the week (0: Sunday to 6: Saturday)
export const DAY_LORDS = [
  { dayIndex: 0, dayEn: 'Sunday', dayTa: 'ஞாயிறு கிழமை', dayHi: 'रविवार', dayTe: 'ఆదివారం', dayKn: 'ಭಾನುವಾರ', dayMl: 'ഞായറാഴ്ച', planet: 'Sun', jamaPlanetIndex: 0 },
  { dayIndex: 1, dayEn: 'Monday', dayTa: 'திங்கள் கிழமை', dayHi: 'सोमवार', dayTe: 'సోమవారం', dayKn: 'ಸೋಮವಾರ', dayMl: 'തിങ്കളാഴ്ച', planet: 'Moon', jamaPlanetIndex: 2 },
  { dayIndex: 2, dayEn: 'Tuesday', dayTa: 'செவ்வாய் கிழமை', dayHi: 'मंगलवार', dayTe: 'మంగళవారం', dayKn: 'ಮಂಗಳವಾರ', dayMl: 'ചൊവ്വാഴ്ച', planet: 'Mars', jamaPlanetIndex: 7 },
  { dayIndex: 3, dayEn: 'Wednesday', dayTa: 'புதன் கிழமை', dayHi: 'बुधवार', dayTe: 'బుధవారం', dayKn: 'ಬುಧವಾರ', dayMl: 'ബുധനാഴ്ച', planet: 'Mercury', jamaPlanetIndex: 5 },
  { dayIndex: 4, dayEn: 'Thursday', dayTa: 'வியாழன் கிழமை', dayHi: 'गुरुवार', dayTe: 'గురువారం', dayKn: 'ಗುರುವಾರ', dayMl: 'വ്യാഴാഴ്ച', planet: 'Jupiter', jamaPlanetIndex: 6 },
  { dayIndex: 5, dayEn: 'Friday', dayTa: 'வெள்ளி கிழமை', dayHi: 'शुक्रवार', dayTe: 'శుక్రవారం', dayKn: 'ಶುಕ್ರವಾರ', dayMl: 'വെള്ളിയാഴ്ച', planet: 'Venus', jamaPlanetIndex: 4 },
  { dayIndex: 6, dayEn: 'Saturday', dayTa: 'சனி கிழமை', dayHi: 'शनिवार', dayTe: 'శనివారం', dayKn: 'ಶನಿವಾರ', dayMl: 'ശനിയാഴ്ച', planet: 'Saturn', jamaPlanetIndex: 3 }
];

export function parseTimeToSeconds(timeStr) {
  if (!timeStr) return 21600;
  const isPM = /pm/i.test(timeStr);
  const isAM = /am/i.test(timeStr);
  const clean = timeStr.replace(/[^\d:]/g, '');
  const parts = clean.split(':').map(Number);
  let h = parts[0] || 0;
  const m = parts[1] || 0;
  const s = parts[2] || 0;
  if (isPM && h < 12) h += 12;
  if (isAM && h === 12) h = 0;
  return h * 3600 + m * 60 + s;
}

export function formatSecToTime12(totalSec) {
  const normSec = ((totalSec % 86400) + 86400) % 86400;
  const h = Math.floor(normSec / 3600);
  const m = Math.floor((normSec % 3600) / 60);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = (h % 12) || 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function formatDegreeDMS(deg) {
  let norm = ((deg % 360) + 360) % 360;
  if (norm === 0 && deg >= 359.5) norm = 360;
  const d = Math.floor(norm);
  const m = Math.round((norm - d) * 60);
  return `${d}° ${String(m).padStart(2, '0')}'`;
}

export function getRasiDegree(deg) {
  const norm = ((deg % 360) + 360) % 360;
  return Math.floor(norm % 30);
}

export const getRasiDegree45 = getRasiDegree;

export function calculateOuterJamaGrahas(timeStr, dayOfWeek) {
  const totalSec = parseTimeToSeconds(timeStr);
  const effectiveDay = totalSec < 21600 ? ((dayOfWeek + 6) % 7) : dayOfWeek;
  const isDay = totalSec >= 21600 && totalSec < 64800;

  let elapsedSec = 0;
  if (isDay) {
    elapsedSec = totalSec - 21600;
  } else {
    elapsedSec = totalSec >= 64800 ? (totalSec - 64800) : (totalSec + 21600);
  }

  const jamamIndex = Math.min(7, Math.max(0, Math.floor(elapsedSec / 5400)));
  const jamamNumber = jamamIndex + 1;
  const secIntoJamam = elapsedSec - jamamIndex * 5400;
  const degMovedInJamam = (secIntoJamam / 5400) * 45;

  const dayLordIdx = DAY_LORD_CYCLE_INDEX[effectiveDay] ?? 0;

  const outerBoxes = {};
  const jamaPlanetsAssigned = {};

  JAMA_POSITIONS.forEach((pos, pIdx) => {
    const planetIdx = (dayLordIdx + jamamIndex + pIdx) % 8;
    const planet = JAMA_GRAHAS_CYCLE[planetIdx];

    let calcDeg = pos.baseDeg - degMovedInJamam;
    if (calcDeg <= 0) calcDeg += 360;

    const degInRasi = ((calcDeg % 30) + 30) % 30;
    const degRasiInt = Math.floor(degInRasi);

    const boxObj = {
      key: planet.key,
      name: planet.nameEn,
      nameEn: planet.nameEn,
      nameTa: planet.nameTa,
      shortTa: planet.shortTa,
      symbol: planet.symbol,
      degree: calcDeg,
      degreeInRasi: degInRasi,
      degreeInRasiInt: degRasiInt,
      degreeIn45: degInRasi,
      degreeIn45Int: degRasiInt,
      formattedDegree: formatDegreeDMS(calcDeg),
      formattedDegreeInRasi: `(${degRasiInt})`,
      formattedDegreeIn45: `(${degRasiInt})`,
      signIndex: pos.signIndex,
      sign: pos.signIndex,
      rasiIndex: pos.signIndex,
      houseNameTa: pos.nameTa,
      houseNameEn: pos.nameEn,
      isRetrograde: false
    };

    outerBoxes[pos.key] = boxObj;
    jamaPlanetsAssigned[planet.key] = boxObj;
  });

  const activeJamamLord = JAMA_GRAHAS_CYCLE[(dayLordIdx + jamamIndex) % 8];
  const dayLordObj = JAMA_GRAHAS_CYCLE[dayLordIdx];

  const startSec = (isDay ? 21600 : 64800) + jamamIndex * 5400;
  const endSec = startSec + 5400;

  return {
    jamamNumber,
    isDay,
    activeJamamLord,
    dayLord: dayLordObj,
    effectiveDayOfWeek: effectiveDay,
    startTimeFormatted: formatSecToTime12(startSec),
    endTimeFormatted: formatSecToTime12(endSec),
    outerBoxes,
    jamaPlanets: jamaPlanetsAssigned
  };
}

/**
 * Classical Jamakkol Sub-Planets (Upagrahas):
 * 1. Yamakandam (எம)
 * 2. Rahu Kalam (ரா.கா)
 * 3. Maandi (மாந்)
 * 4. Mrityu (மிருத்யு)
 * 
 * Rules: Rasi index (0: Aries .. 11: Pisces) and degree offset from transit Sun's degree in sign.
 */
export const JAMAKKOL_SUB_PLANETS_RULES = {
  0: { // Sunday
    day:   { yama: { rasi: 5, degOffset: 0 }, rahu: { rasi: 0, degOffset: 0 }, maandi: { offsetSigns: 5, rasi: 5, degOffset: 6, isOffsetFromSun: true },  mrityu: { offsetSigns: 2, rasi: 2, degOffset: 0, isOffsetFromSun: true } },
    night: { yama: { rasi: 5, degOffset: 0 }, rahu: { rasi: 0, degOffset: 0 }, maandi: { offsetSigns: 8, rasi: 8, degOffset: 0, isOffsetFromSun: true },  mrityu: { offsetSigns: 10, rasi: 10, degOffset: 12, isOffsetFromSun: true } }
  },
  1: { // Monday
    day:   { yama: { rasi: 6, degOffset: 0 }, rahu: { rasi: 9, degOffset: 0 }, maandi: { offsetSigns: 4, rasi: 4, degOffset: 12, isOffsetFromSun: true }, mrityu: { offsetSigns: 1, rasi: 1, degOffset: 6, isOffsetFromSun: true } },
    night: { yama: { rasi: 6, degOffset: 0 }, rahu: { rasi: 9, degOffset: 0 }, maandi: { offsetSigns: 7, rasi: 7, degOffset: 6, isOffsetFromSun: true },  mrityu: { offsetSigns: 9, rasi: 9, degOffset: 18, isOffsetFromSun: true } }
  },
  2: { // Tuesday
    day:   { yama: { rasi: 8, degOffset: 0 }, rahu: { rasi: 2, degOffset: 0 }, maandi: { offsetSigns: 3, rasi: 3, degOffset: 18, isOffsetFromSun: true }, mrityu: { offsetSigns: 0, rasi: 0, degOffset: 12, isOffsetFromSun: true } },
    night: { yama: { rasi: 8, degOffset: 0 }, rahu: { rasi: 2, degOffset: 0 }, maandi: { offsetSigns: 6, rasi: 6, degOffset: 12, isOffsetFromSun: true }, mrityu: { offsetSigns: 8, rasi: 8, degOffset: 24, isOffsetFromSun: true } }
  },
  3: { // Wednesday
    day:   { yama: { rasi: 9, degOffset: 0 }, rahu: { rasi: 5, degOffset: 0 }, maandi: { offsetSigns: 2, rasi: 2, degOffset: 24, isOffsetFromSun: true }, mrityu: { offsetSigns: 5, rasi: 5, degOffset: 6, isOffsetFromSun: true } },
    night: { yama: { rasi: 9, degOffset: 0 }, rahu: { rasi: 5, degOffset: 0 }, maandi: { offsetSigns: 11, rasi: 11, degOffset: 6, isOffsetFromSun: true }, mrityu: { offsetSigns: 8, rasi: 8, degOffset: 0, isOffsetFromSun: true } }
  },
  4: { // Thursday
    day:   { yama: { rasi: 11, degOffset: 0 }, rahu: { rasi: 3, degOffset: 0 }, maandi: { offsetSigns: 2, rasi: 2, degOffset: 0, isOffsetFromSun: true },  mrityu: { offsetSigns: 4, rasi: 4, degOffset: 12, isOffsetFromSun: true } },
    night: { yama: { rasi: 11, degOffset: 0 }, rahu: { rasi: 3, degOffset: 0 }, maandi: { offsetSigns: 10, rasi: 10, degOffset: 12, isOffsetFromSun: true }, mrityu: { offsetSigns: 7, rasi: 7, degOffset: 6, isOffsetFromSun: true } }
  },
  5: { // Friday
    day:   { yama: { rasi: 2, degOffset: 0 }, rahu: { rasi: 6, degOffset: 0 }, maandi: { offsetSigns: 1, rasi: 1, degOffset: 6, isOffsetFromSun: true },  mrityu: { offsetSigns: 3, rasi: 3, degOffset: 18, isOffsetFromSun: true } },
    night: { yama: { rasi: 2, degOffset: 0 }, rahu: { rasi: 6, degOffset: 0 }, maandi: { offsetSigns: 9, rasi: 9, degOffset: 18, isOffsetFromSun: true }, mrityu: { offsetSigns: 6, rasi: 6, degOffset: 12, isOffsetFromSun: true } }
  },
  6: { // Saturday
    day:   { yama: { rasi: 3, degOffset: 0 }, rahu: { rasi: 8, degOffset: 0 }, maandi: { offsetSigns: 0, rasi: 0, degOffset: 12, isOffsetFromSun: true }, mrityu: { offsetSigns: 2, rasi: 2, degOffset: 24, isOffsetFromSun: true } },
    night: { yama: { rasi: 3, degOffset: 0 }, rahu: { rasi: 8, degOffset: 0 }, maandi: { offsetSigns: 8, rasi: 8, degOffset: 24, isOffsetFromSun: true }, mrityu: { offsetSigns: 11, rasi: 11, degOffset: 6, isOffsetFromSun: true } }
  }
};


/**
 * Classical 27 Nakshatras with 6-language names
 */
export const NAKSHATRAS_6LANG = [
  { id: 0, ta: 'அஸ்வினி', en: 'Ashwini', hi: 'अश्विनी', te: 'అశ్విని', kn: 'ಅಶ್ವಿನಿ', ml: 'അശ്വതി' },
  { id: 1, ta: 'பரணி', en: 'Bharani', hi: 'भरणी', te: 'భరణి', kn: 'ಭರಣಿ', ml: 'ഭരണി' },
  { id: 2, ta: 'கார்த்திகை', en: 'Krittika', hi: 'कृत्तिका', te: 'కృత్తిక', kn: 'ಕೃತಿಕಾ', ml: 'കാർത്തിക' },
  { id: 3, ta: 'ரோகிணி', en: 'Rohini', hi: 'रोहिणी', te: 'రోహిణి', kn: 'ರೋಹಿಣಿ', ml: 'രോഹിണി' },
  { id: 4, ta: 'மிருகசீரிஷம்', en: 'Mrigashira', hi: 'मृगशिरा', te: 'మృగశిర', kn: 'ಮೃಗಶಿರ', ml: 'മകയിരം' },
  { id: 5, ta: 'திருவாதிரை', en: 'Ardra', hi: 'आर्द्रा', te: 'ఆర్ద్ర', kn: 'ಆರ್ದ್ರ', ml: 'തിരുവാതിര' },
  { id: 6, ta: 'புனர்பூசம்', en: 'Punarvasu', hi: 'पुनर्वसु', te: 'పునర్వసు', kn: 'ಪುನರ್ವಸು', ml: 'പുണർതം' },
  { id: 7, ta: 'பூசம்', en: 'Pushya', hi: 'पुष्य', te: 'పుష్యమి', kn: 'ಪುಷ್ಯ', ml: 'പൂയം' },
  { id: 8, ta: 'ஆயில்யம்', en: 'Ashlesha', hi: 'आश्लेषा', te: 'ఆశ్లేష', kn: 'ಆಶ್ಲೇಷ', ml: 'ആയില്യം' },
  { id: 9, ta: 'மகம்', en: 'Magha', hi: 'मघा', te: 'మఘ', kn: 'ಮಘ', ml: 'മകം' },
  { id: 10, ta: 'பூரம்', en: 'Purva Phalguni', hi: 'पूर्वाफाल्गुनी', te: 'పూర్వ ఫల్గుణి', kn: 'ಪೂರ್ವ ಫಲ್ಗುಣಿ', ml: 'പൂരം' },
  { id: 11, ta: 'உத்திரம்', en: 'Uttara Phalguni', hi: 'उत्तराफाल्गुनी', te: 'ఉత్తర ఫల్గుణి', kn: 'ಉತ್ತರ ಫಲ್ಗುಣಿ', ml: 'ഉത്രം' },
  { id: 12, ta: 'ஹஸ்தம்', en: 'Hasta', hi: 'हस्त', te: 'హస్త', kn: 'ಹಸ್ತ', ml: 'അത്തം' },
  { id: 13, ta: 'சித்திரை', en: 'Chitra', hi: 'चित्रा', te: 'చిత్త', kn: 'ಚಿತ್ತಾ', ml: 'ചിത്തിര' },
  { id: 14, ta: 'சுவாதி', en: 'Swati', hi: 'स्वाति', te: 'స్వాతి', kn: 'ಸ್ವಾತಿ', ml: 'ചോതി' },
  { id: 15, ta: 'விசாகம்', en: 'Vishakha', hi: 'विशाखा', te: 'విశాఖ', kn: 'ವಿಶಾಖ', ml: 'വിശാഖം' },
  { id: 16, ta: 'அனுஷம்', en: 'Anuradha', hi: 'अनुराधा', te: 'అనూరాధ', kn: 'ಅನುರಾಧ', ml: 'അനിഴം' },
  { id: 17, ta: 'கேட்டை', en: 'Jyeshtha', hi: 'ज्येष्ठा', te: 'జ్యేష్ఠ', kn: 'ಜ್ಯೇಷ್ಠ', ml: 'തൃക്കേട്ട' },
  { id: 18, ta: 'மூலம்', en: 'Moola', hi: 'मूल', te: 'మూల', kn: 'ಮೂಲ', ml: 'മൂലം' },
  { id: 19, ta: 'பூராடம்', en: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', te: 'పూర్వాషాఢ', kn: 'ಪೂರ್ವಾಷಾಢ', ml: 'പൂരാടം' },
  { id: 20, ta: 'உத்திராடம்', en: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', te: 'ఉత్తరాషాఢ', kn: 'ಉತ್ತರಾಷಾಢ', ml: 'ഉത്രാടം' },
  { id: 21, ta: 'திருவோணம்', en: 'Shravana', hi: 'श्रवण', te: 'శ్రవణం', kn: 'ಶ್ರವಣ', ml: 'തിരുവോണം' },
  { id: 22, ta: 'அவிட்டம்', en: 'Dhanishta', hi: 'धनिष्ठा', te: 'ధనిష్ఠ', kn: 'ಧನಿಷ್ಠ', ml: 'അവിട്ടം' },
  { id: 23, ta: 'சதயம்', en: 'Shatabhisha', hi: 'शतभिषा', te: 'శతభిషం', kn: 'ಶತಭಿಷ', ml: 'ചതയം' },
  { id: 24, ta: 'பூரட்டாதி', en: 'Purva Bhadrapada', hi: 'पूर्वभाद्रपद', te: 'పూర్వాభాద్ర', kn: 'ಪೂರ್ವಭಾದ್ರಪದ', ml: 'പൂരുരുട്ടാതി' },
  { id: 25, ta: 'உத்திரட்டாதி', en: 'Uttara Bhadrapada', hi: 'उत्तरभाद्रपद', te: 'ఉత్తరాభాద్ర', kn: 'ಉತ್ತರಭಾದ್ರಪದ', ml: 'ഉത്രട്ടാതി' },
  { id: 26, ta: 'ரேவதி', en: 'Revati', hi: 'रेवती', te: 'రేవతి', kn: 'ರೇವತಿ', ml: 'രേവതി' }
];

/**
 * 30 Tithis with 6-language names
 */
export const TITHIS_6LANG = [
  { id: 1, ta: 'பிரதமை', en: 'Pratipada', hi: 'प्रतिपदा', te: 'పాడ్యమి', kn: 'ಪಾಡ್ಯ', ml: 'പ്രഥമ' },
  { id: 2, ta: 'துவிதியை', en: 'Dvitiya', hi: 'द्वितीया', te: 'విదియ', kn: 'ಬಿದಿಗೆ', ml: 'ദ്വിതീയ' },
  { id: 3, ta: 'திருதியை', en: 'Tritiya', hi: 'तृतीया', te: 'తదియ', kn: 'ತದಿಗೆ', ml: 'തൃതീയ' },
  { id: 4, ta: 'சதுர்த்தி', en: 'Chaturthi', hi: 'चतुर्थी', te: 'చవితి', kn: 'ಚೌತಿ', ml: 'ചതുർത്ഥി' },
  { id: 5, ta: 'பஞ்சமி', en: 'Panchami', hi: 'पंचमी', te: 'పంచమి', kn: 'ಪಂಚಮಿ', ml: 'പഞ്ചമി' },
  { id: 6, ta: 'சஷ்டி', en: 'Shashthi', hi: 'षष्ठी', te: 'షష్ఠి', kn: 'ಷಷ್ಠಿ', ml: 'ഷഷ്ഠി' },
  { id: 7, ta: 'சப்தமி', en: 'Saptami', hi: 'सप्तमी', te: 'సప్తమి', kn: 'ಸಪ್ತಮಿ', ml: 'സപ്തമി' },
  { id: 8, ta: 'அஷ்டமி', en: 'Ashtami', hi: 'अष्टमी', te: 'అష్టమి', kn: 'ಅಷ್ಟಮಿ', ml: 'അഷ്ടമി' },
  { id: 9, ta: 'நவமி', en: 'Navami', hi: 'नवमी', te: 'నవమి', kn: 'ನವಮಿ', ml: 'നവമി' },
  { id: 10, ta: 'தசமி', en: 'Dashami', hi: 'दशमी', te: 'దశమి', kn: 'ದಶಮಿ', ml: 'ദശമി' },
  { id: 11, ta: 'ஏகாதசி', en: 'Ekadashi', hi: 'एकादशी', te: 'ఏకాదశి', kn: 'ಏಕಾದಶಿ', ml: 'ഏകാദശി' },
  { id: 12, ta: 'துவாதசி', en: 'Dvadashi', hi: 'द्वादशी', te: 'ద్వాదశి', kn: 'ದ್ವಾದಶಿ', ml: 'ദ്വാദശി' },
  { id: 13, ta: 'திரயோதசி', en: 'Trayodashi', hi: 'त्रयोदशी', te: 'త్రయోదశి', kn: 'ತ್ರಯೋದಶಿ', ml: 'ത്രയോദശി' },
  { id: 14, ta: 'சதுர்த்தசி', en: 'Chaturdashi', hi: 'चतुर्दशी', te: 'చతుర్దశి', kn: 'ಚತುರ್ದಶಿ', ml: 'ചതുർദ്ദശി' },
  { id: 15, ta: 'பௌர்ணமி', en: 'Purnima', hi: 'पूर्णिमा', te: 'పౌర్ణమి', kn: 'ಹುಣ್ಣಿಮೆ', ml: 'പൗർണ്ണമി' },
  { id: 16, ta: 'பிரதமை', en: 'Pratipada', hi: 'प्रतिपदा', te: 'పాడ్యమి', kn: 'ಪಾಡ್ಯ', ml: 'പ്രഥമ' },
  { id: 17, ta: 'துவிதியை', en: 'Dvitiya', hi: 'द्वितीया', te: 'విదియ', kn: 'ಬಿದಿಗೆ', ml: 'ദ്വിതീയ' },
  { id: 18, ta: 'திருதியை', en: 'Tritiya', hi: 'तृतीया', te: 'తదియ', kn: 'ತದಿಗೆ', ml: 'തൃതീയ' },
  { id: 19, ta: 'சதுர்த்தி', en: 'Chaturthi', hi: 'चतुर्थी', te: 'చవితి', kn: 'ಚೌತಿ', ml: 'ചതുർത്ഥി' },
  { id: 20, ta: 'பஞ்சமி', en: 'Panchami', hi: 'पंचमी', te: 'పంచమి', kn: 'ಪಂಚಮಿ', ml: 'പഞ്ചമി' },
  { id: 21, ta: 'சஷ்டி', en: 'Shashthi', hi: 'षष्ठी', te: 'షష్ఠి', kn: 'ಷಷ್ಠಿ', ml: 'ഷഷ്ഠി' },
  { id: 22, ta: 'சப்தமி', en: 'Saptami', hi: 'सप्तमी', te: 'సప్తమి', kn: 'ಸಪ್ತಮಿ', ml: 'ಸപ്തമി' },
  { id: 23, ta: 'அஷ்டமி', en: 'Ashtami', hi: 'अष्टमी', te: 'అష్టమి', kn: 'ಅಷ್ಟಮಿ', ml: 'അഷ്ടമി' },
  { id: 24, ta: 'நவமி', en: 'Navami', hi: 'नवमी', te: 'నవమి', kn: 'ನವಮಿ', ml: 'നവമി' },
  { id: 25, ta: 'தசமி', en: 'Dashami', hi: 'दशमी', te: 'దశమి', kn: 'ದಶಮಿ', ml: 'ദശമി' },
  { id: 26, ta: 'ஏகாதசி', en: 'Ekadashi', hi: 'एकादशी', te: 'ఏకాదశి', kn: 'ಏಕಾದಶಿ', ml: 'ഏകാദശി' },
  { id: 27, ta: 'துவாதசி', en: 'Dvadashi', hi: 'द्वादशी', te: 'ద్వాదశి', kn: 'ದ್ವಾದಶಿ', ml: 'ദ്വാദശി' },
  { id: 28, ta: 'திரயோதசி', en: 'Trayodashi', hi: 'त्रयोदशी', te: 'త్రయోదశి', kn: 'ತ್ರಯೋದಶಿ', ml: 'ത്രയോദശി' },
  { id: 29, ta: 'சதுர்த்தசி', en: 'Chaturdashi', hi: 'चतुर्दशी', te: 'చతుర్దశి', kn: 'ಚತುರ್ದಶಿ', ml: 'ചതുർദ്ദശി' },
  { id: 30, ta: 'அமாவாசை', en: 'Amavasya', hi: 'अमावस्या', te: 'అమావాస్య', kn: 'ಅಮಾವಾಸ್ಯೆ', ml: 'അമാവാസി' }
];

export const PAKSHA_NAMES_6LANG = {
  shukla: { ta: 'சுக்ல பக்ஷம்', en: 'Shukla Paksha', hi: 'शुक्ल पक्ष', te: 'శుక్ల పక్షం', kn: 'ಶುಕ್ಲ ಪಕ್ಷ', ml: 'ശുക്ല പക്ഷം' },
  krishna: { ta: 'கிருஷ்ண பக்ஷம்', en: 'Krishna Paksha', hi: 'कृष्ण पक्ष', te: 'కృష్ణ పక్షం', kn: 'ಕೃಷ್ಣ ಪಕ್ಷ', ml: 'കൃഷ്ണ പക്ഷം' }
};

export const KARANAS_6LANG = [
  { id: 0, ta: 'பவ', en: 'Bava', hi: 'बव', te: 'బవ', kn: 'ಬವ', ml: 'ബവം' },
  { id: 1, ta: 'பாலவ', en: 'Balava', hi: 'बालव', te: 'బాలవ', kn: 'ಬಾಲವ', ml: 'ബാലവം' },
  { id: 2, ta: 'கௌலவ', en: 'Kaulava', hi: 'कौलव', te: 'కౌలవ', kn: 'ಕೌಲವ', ml: 'കൗലവം' },
  { id: 3, ta: 'சைதுலை', en: 'Taitila', hi: 'तैतिल', te: 'తైతుల', kn: 'ತೈತಿಲ', ml: 'തൈതിലം' },
  { id: 4, ta: 'கரசை', en: 'Garija', hi: 'गर', te: 'గరజ', kn: 'ಗರಜ', ml: 'ഗരം' },
  { id: 5, ta: 'வணிசை', en: 'Vanija', hi: 'वणिज', te: 'వణిజ', kn: 'ವಣಿಜ', ml: 'വണിജം' },
  { id: 6, ta: 'பத்திரை', en: 'Vishti', hi: 'विष्टि', te: 'భద్ర', kn: 'ಭದ್ರಾ', ml: 'ഭദ്ര' },
  { id: 7, ta: 'சகுனி', en: 'Shakuni', hi: 'शकुनि', te: 'శకుని', kn: 'ಶಕುನಿ', ml: 'ശకుని' },
  { id: 8, ta: 'சதுஷ்பாதம்', en: 'Chatushpada', hi: 'चतुष्पाद', te: 'చతుష్పాద', kn: 'ಚತುಷ್ಪಾದ', ml: 'ചതുഷ്പാദം' },
  { id: 9, ta: 'நாகவம்', en: 'Naga', hi: 'नाग', te: 'నాగ', kn: 'ನಾಗ', ml: 'നാഗം' },
  { id: 10, ta: 'கிமிஸ்துக்னம்', en: 'Kimstughna', hi: 'किंस्तुघ्न', te: 'కింస్తుఘ్నం', kn: 'ಕಿಂಸ್ತುಘ್ನ', ml: 'കിംസ്തുഘ്നം' }
];

export const YOGAS_6LANG = [
  { id: 0, ta: 'விஷ்கம்பம்', en: 'Vishkumbha', hi: 'विष्कम्भ', te: 'విష్కంభం', kn: 'ವಿಷ್ಕಂಭ', ml: 'വിഷ്കംഭം' },
  { id: 1, ta: 'பிரீதி', en: 'Priti', hi: 'प्रीति', te: 'ప్రీతి', kn: 'ಪ್ರೀತಿ', ml: 'പ്രീതി' },
  { id: 2, ta: 'ஆயுஷ்மான்', en: 'Ayushman', hi: 'आयुष्मान', te: 'ఆయుష్మాన్', kn: 'ಆಯುಷ್ಮಾನ್', ml: 'ആയുഷ്മാൻ' },
  { id: 3, ta: 'சௌபாக்யம்', en: 'Saubhagya', hi: 'सौभाग्य', te: 'సౌభాగ్యం', kn: 'ಸೌಭಾಗ್ಯ', ml: 'ಸೌಭಾಗ്യം' },
  { id: 4, ta: 'சோபனம்', en: 'Shobhana', hi: 'शोभन', te: 'శోభనం', kn: 'ಶೋಭನ', ml: 'ശോಭனம்' },
  { id: 5, ta: 'அதிகண்டம்', en: 'Atiganda', hi: 'अतिगण्ड', te: 'అతిగండం', kn: 'ಅತಿಗಂಡ', ml: 'അതിഗണ്ഡം' },
  { id: 6, ta: 'சுகர்மம்', en: 'Sukarma', hi: 'सुकर्मा', te: 'సుకర్మం', kn: 'ಸುಕರ್ಮ', ml: 'സുകർമ്മം' },
  { id: 7, ta: 'திருதி', en: 'Dhriti', hi: 'धृति', te: 'ధృతి', kn: 'ಧೃತಿ', ml: 'ಧೃതി' },
  { id: 8, ta: 'சூலம்', en: 'Shula', hi: 'शूल', te: 'శూలం', kn: 'ಶೂಲ', ml: 'ಶೂലം' },
  { id: 9, ta: 'கண்டம்', en: 'Ganda', hi: 'गण्ड', te: 'గండం', kn: 'ಗಂಡ', ml: 'ಗണ്ഡം' },
  { id: 10, ta: 'விருத்தி', en: 'Vriddhi', hi: 'वृद्धि', te: 'వృద్ధి', kn: 'ವೃದ್ಧಿ', ml: 'വൃദ്ധി' },
  { id: 11, ta: 'துருவம்', en: 'Dhruva', hi: 'ध्रुव', te: 'ధ్రువం', kn: 'ಧ್ರುವ', ml: 'ಧ್ರುವം' },
  { id: 12, ta: 'வியாகதம்', en: 'Vyaghata', hi: 'व्याघात', te: 'వ్యాఘాతం', kn: 'ವ್ಯಾಘಾತ', ml: 'വ്യാഘാതം' },
  { id: 13, ta: 'ஹர்ஷணம்', en: 'Harshana', hi: 'हर्षण', te: 'హర్షణం', kn: 'ಹರ್ಷಣ', ml: 'ഹർഷണം' },
  { id: 14, ta: 'வஜ்ரம்', en: 'Vajra', hi: 'वज्र', te: 'వజ్రం', kn: 'ವಜ್ರ', ml: 'ವಜ್ರಂ' },
  { id: 15, ta: 'சித்தி', en: 'Siddhi', hi: 'सिद्धि', te: 'సిద్ధి', kn: 'ಸಿದ್ಧಿ', ml: 'സിദ്ധി' },
  { id: 16, ta: 'வியதிபாதம்', en: 'Vyatipata', hi: 'व्यतीपात', te: 'వ్యతీపాతం', kn: 'ವ್ಯತೀಪಾತ', ml: 'വ്യതീപാതം' },
  { id: 17, ta: 'வரியான்', en: 'Variyan', hi: 'वरीयान', te: 'వరీయాన్', kn: 'ವರೀಯಾನ್', ml: 'വരീയാൻ' },
  { id: 18, ta: 'பரிகம்', en: 'Parigha', hi: 'परिघ', te: 'పరిఘం', kn: 'ಪರಿಘ', ml: 'പരിഘം' },
  { id: 19, ta: 'சிவம்', en: 'Shiva', hi: 'शिव', te: 'శివం', kn: 'ಶಿವ', ml: 'ശിവം' },
  { id: 20, ta: 'சித்தம்', en: 'Siddha', hi: 'सिद्ध', te: 'సిద్ధం', kn: 'ಸಿದ್ಧ', ml: 'സിദ്ധം' },
  { id: 21, ta: 'சாத்தியம்', en: 'Sadhya', hi: 'साध्य', te: 'సాధ్యం', kn: 'ಸಾಧ್ಯ', ml: 'സാധ്യം' },
  { id: 22, ta: 'சுபம்', en: 'Shubha', hi: 'शुभ', te: 'శుభం', kn: 'ಶುಭ', ml: 'ശുഭം' },
  { id: 23, ta: 'சுப்பிரம்', en: 'Shukla', hi: 'शुक्ल', te: 'శుక్లం', kn: 'ಶುಕ್ಲ', ml: 'ശുക്ലം' },
  { id: 24, ta: 'பிராமியம்', en: 'Brahma', hi: 'ब्रह्म', te: 'బ్రహ్మ', kn: 'ಬ್ರಹ್ಮ', ml: 'ബ്രഹ്മം' },
  { id: 25, ta: 'ஐந்திரம்', en: 'Indra', hi: 'इन्द्र', te: 'ఐంద్రం', kn: 'ಐಂದ್ರ', ml: 'ఐంద్రം' },
  { id: 26, ta: 'வைதிருதி', en: 'Vaidhriti', hi: 'वैधृति', te: 'వైధృతి', kn: 'ವೈಧೃತಿ', ml: 'വൈധൃതി' }
];

/**
 * Helper to get localized planet or special point short code across 6 languages
 */
export function getLocalizedPlanetCode(nameOrSymbol, lang = 'ta') {
  if (!nameOrSymbol) return '';
  const clean = String(nameOrSymbol).trim();
  const lower = clean.toLowerCase().replace(/[*:]/g, '');
  const safeLang = (lang || 'ta').split('-')[0].toLowerCase();

  const dict = {
    lagna: { en: 'La', ta: 'லக்', hi: 'लग्न', te: 'లగ్', kn: 'ಲಗ್ನ', ml: 'ലഗ്' },
    la: { en: 'La', ta: 'லக்', hi: 'लग्न', te: 'లగ్', kn: 'ಲಗ್ನ', ml: 'ലഗ്' },
    udhayam: { en: 'Ud', ta: 'உத', hi: 'उदय', te: 'ఉద', kn: 'ಉದ', ml: 'ഉദ' },
    ud: { en: 'Ud', ta: 'உத', hi: 'उदय', te: 'ఉద', kn: 'ಉದ', ml: 'ഉദ' },
    aarudam: { en: 'Ar', ta: 'ஆரு', hi: 'आरू', te: 'ఆరూ', kn: 'ಆರೂ', ml: 'ആരൂ' },
    ar: { en: 'Ar', ta: 'ஆரு', hi: 'आरू', te: 'ఆరూ', kn: 'ಆರೂ', ml: 'ആരൂ' },
    kavippu: { en: 'Kv', ta: 'கவி', hi: 'कवि', te: 'కవి', kn: 'ಕವಿ', ml: 'കവി' },
    kv: { en: 'Kv', ta: 'கவி', hi: 'कवि', te: 'కవి', kn: 'ಕವಿ', ml: 'കവി' },
    sun: { en: 'Su', ta: 'சூரி', hi: 'सूर्य', te: 'సూర్య', kn: 'ಸೂರ್ಯ', ml: 'സൂര്യ' },
    su: { en: 'Su', ta: 'சூரி', hi: 'सूर्य', te: 'సూర్య', kn: 'ಸೂರ್ಯ', ml: 'സൂര്യ' },
    moon: { en: 'Mo', ta: 'சந்', hi: 'चन्द्र', te: 'చంద్ర', kn: 'ಚಂದ್ರ', ml: 'ചന്ദ്ര' },
    mo: { en: 'Mo', ta: 'சந்', hi: 'चन्द्र', te: 'చంద్ర', kn: 'ಚಂದ್ರ', ml: 'ചന്ദ്ര' },
    mars: { en: 'Ma', ta: 'செவ்', hi: 'मंगल', te: 'కుజ', kn: 'ಮಂಗಳ', ml: 'ചൊവ്വ' },
    ma: { en: 'Ma', ta: 'செவ்', hi: 'मंगल', te: 'కుజ', kn: 'ಮಂಗಳ', ml: 'ചൊവ്വ' },
    mercury: { en: 'Me', ta: 'புத', hi: 'बुध', te: 'బుధ', kn: 'ಬುಧ', ml: 'ಬುಧ' },
    me: { en: 'Me', ta: 'புத', hi: 'बुध', te: 'బుధ', kn: 'ಬುಧ', ml: 'ಬುಧ' },
    jupiter: { en: 'Ju', ta: 'குரு', hi: 'गुरु', te: 'గురు', kn: 'ಗುರು', ml: 'വ്യാഴം' },
    ju: { en: 'Ju', ta: 'குரு', hi: 'गुरु', te: 'గురు', kn: 'ಗುರು', ml: 'വ്യാഴം' },
    venus: { en: 'Ve', ta: 'சுக்', hi: 'शुक्र', te: 'శుక్ర', kn: 'ಶುಕ್ರ', ml: 'ശുക്ര' },
    ve: { en: 'Ve', ta: 'சுக்', hi: 'शुक्र', te: 'శుక్ర', kn: 'ಶುಕ್ರ', ml: 'ശുക്ര' },
    saturn: { en: 'Sa', ta: 'சனி', hi: 'शनि', te: 'శని', kn: 'ಶನಿ', ml: 'ശനി' },
    sa: { en: 'Sa', ta: 'சனி', hi: 'शनि', te: 'శని', kn: 'ಶನಿ', ml: 'ശനി' },
    rahu: { en: 'Ra', ta: 'ராகு', hi: 'राहु', te: 'రాహు', kn: 'ರಾಹು', ml: 'രാഹു' },
    ra: { en: 'Ra', ta: 'ராகு', hi: 'राहु', te: 'రాహు', kn: 'ರಾಹು', ml: 'രാഹു' },
    ketu: { en: 'Ke', ta: 'கேது', hi: 'केतु', te: 'కేతు', kn: 'ಕೇತು', ml: 'കേതു' },
    ke: { en: 'Ke', ta: 'கேது', hi: 'केतु', te: 'కేతు', kn: 'ಕೇತು', ml: 'കേതു' }
  };

  const entry = dict[lower];
  if (!entry) return clean;
  return entry[safeLang] || entry.ta || entry.en || clean;
}

/**
 * 27 Nakshatras Planetary Lords (Vimshottari Dasha order)
 */
export const NAKSHATRA_LORDS = [
  'ketu',    // 0: Ashwini
  'venus',   // 1: Bharani
  'sun',     // 2: Krittika
  'moon',    // 3: Rohini
  'mars',    // 4: Mrigashira
  'rahu',    // 5: Ardra
  'jupiter', // 6: Punarvasu
  'saturn',  // 7: Pushya
  'mercury', // 8: Ashlesha
  'ketu',    // 9: Magha
  'venus',   // 10: Purva Phalguni
  'sun',     // 11: Uttara Phalguni
  'moon',    // 12: Hasta
  'mars',    // 13: Chitra
  'rahu',    // 14: Swati
  'jupiter', // 15: Vishakha
  'saturn',  // 16: Anuradha
  'mercury', // 17: Jyeshtha
  'ketu',    // 18: Mula
  'venus',   // 19: Purva Ashadha
  'sun',     // 20: Uttara Ashadha
  'moon',    // 21: Shravana
  'mars',    // 22: Dhanishta
  'rahu',    // 23: Shatabhisha
  'jupiter', // 24: Purva Bhadrapada
  'saturn',  // 25: Uttara Bhadrapada
  'mercury'  // 26: Revati
];

/**
 * 11 Karanas Planetary Lords
 */
export const KARANA_LORDS = [
  'sun',     // 0: Bava (பவ)
  'moon',    // 1: Balava (பாலவ)
  'mars',    // 2: Kaulava (கௌலவ)
  'mercury', // 3: Taitila (சைதுலை)
  'jupiter', // 4: Garija (கரசை)
  'venus',   // 5: Vanija (வணிசை)
  'saturn',  // 6: Vishti (பத்திரை)
  'rahu',    // 7: Shakuni (சகுனி)
  'ketu',    // 8: Chatushpada (சதுஷ்பாதம்)
  'rahu',    // 9: Naga (நாகவம்)
  'ketu'     // 10: Kimstughna (கிமிஸ்துக்னம்)
];

/**
 * 27 Nithya / Nama Yogas Planetary Lords
 */
export const YOGA_LORDS = [
  'saturn',  // 0: Vishkumbha (விஷ்கம்பம்)
  'mercury', // 1: Priti (பிரீதி)
  'ketu',    // 2: Ayushman (ஆயுஷ்மான்)
  'venus',   // 3: Saubhagya (சௌபாக்யம்)
  'sun',     // 4: Shobhana (சோபனம்)
  'moon',    // 5: Atiganda (அதிகண்டம்)
  'mars',    // 6: Sukarma (சுகர்மம்)
  'rahu',    // 7: Dhriti (திருதி)
  'jupiter', // 8: Shula (சூலம்)
  'saturn',  // 9: Ganda (கண்டம்)
  'mercury', // 10: Vriddhi (விருத்தி)
  'ketu',    // 11: Dhruva (துருவம்)
  'venus',   // 12: Vyaghata (வியாகதம்)
  'sun',     // 13: Harshana (ஹர்ஷணம்)
  'moon',    // 14: Vajra (வஜ்ரம்)
  'mars',    // 15: Siddhi (சித்தி)
  'rahu',    // 16: Vyatipata (வியதிபாதம்)
  'jupiter', // 17: Variyan (வரியான்)
  'saturn',  // 18: Parigha (பரிகம்)
  'mercury', // 19: Shiva (சிவம்)
  'ketu',    // 20: Siddha (சித்தம்)
  'venus',   // 21: Sadhya (சாத்தியம்)
  'sun',     // 22: Shubha (சுபம்)
  'moon',    // 23: Shukla (சுப்பிரம்)
  'mars',    // 24: Brahma (பிராமியம்)
  'rahu',    // 25: Indra (ஐந்திரம்)
  'jupiter'  // 26: Vaidhriti (வைதிருதி)
];

export const WEEKDAYS_6LANG = [
  { id: 0, ta: 'ஞாயிறு', en: 'Sunday', hi: 'रविवार', te: 'ఆదివారం', kn: 'ಭಾನುವಾರ', ml: 'ഞായർ' },
  { id: 1, ta: 'திங்கள்', en: 'Monday', hi: 'सोमवार', te: 'సోమవారం', kn: 'ಸೋಮವಾರ', ml: 'തിങ്കൾ' },
  { id: 2, ta: 'செவ்வாய்', en: 'Tuesday', hi: 'मंगलवार', te: 'మంగళవారం', kn: 'మంగళవారం', ml: 'ചൊവ്വ' },
  { id: 3, ta: 'புதன்', en: 'Wednesday', hi: 'बुधवार', te: 'బుధవారం', kn: 'ಬುಧವಾರ', ml: 'ബുധൻ' },
  { id: 4, ta: 'வியாழன்', en: 'Thursday', hi: 'गुरुवार', te: 'గురువారం', kn: 'ಗುರುವಾರ', ml: 'വ്യാഴം' },
  { id: 5, ta: 'வெள்ளி', en: 'Friday', hi: 'शुक्रवार', te: 'శుక్రవారం', kn: 'ಶುಕ್ರವಾರ', ml: 'വെള്ളി' },
  { id: 6, ta: 'சனி', en: 'Saturday', hi: 'शनिवार', te: 'శనివారం', kn: 'ಶನಿವಾರ', ml: 'ശനി' }
];

export const HORA_PLANETS_6LANG = [
  { key: 'Sun', ta: 'சூ', en: 'Su', hi: 'सू', te: 'సూ', kn: 'ಸೂ', ml: 'സൂ' },
  { key: 'Venus', ta: 'சுக்', en: 'Ve', hi: 'शु', te: 'శు', kn: 'ಶು', ml: 'ശു' },
  { key: 'Mercury', ta: 'பு', en: 'Me', hi: 'बु', te: 'బు', kn: 'ಬು', ml: 'ബു' },
  { key: 'Moon', ta: 'சந்', en: 'Mo', hi: 'चं', te: 'చం', kn: 'ಚಂ', ml: 'ച' },
  { key: 'Saturn', ta: 'சனி', en: 'Sa', hi: 'श', te: 'శ', kn: 'ಶ', ml: 'ശ' },
  { key: 'Jupiter', ta: 'குரு', en: 'Ju', hi: 'गु', te: 'గు', kn: 'ಗು', ml: 'ഗു' },
  { key: 'Mars', ta: 'செ', en: 'Ma', hi: 'मं', te: 'కు', kn: 'ಮಂ', ml: 'ചൊ' }
];

export const DAY_LORD_HORA_START_INDEX = [0, 3, 6, 2, 5, 1, 4];

export const GOWRI_PANCHANGAM_DAY = [
  ['Uthi', 'Amirtham', 'Rogam', 'Labam', 'Dhanam', 'Sobam', 'Pilli', 'Visham'],
  ['Amirtham', 'Visham', 'Rogam', 'Labam', 'Dhanam', 'Sobam', 'Pilli', 'Uthi'],
  ['Rogam', 'Labam', 'Dhanam', 'Sobam', 'Pilli', 'Uthi', 'Visham', 'Amirtham'],
  ['Labam', 'Dhanam', 'Sobam', 'Pilli', 'Visham', 'Uthi', 'Amirtham', 'Rogam'],
  ['Dhanam', 'Sobam', 'Pilli', 'Uthi', 'Amirtham', 'Visham', 'Rogam', 'Labam'],
  ['Sobam', 'Pilli', 'Uthi', 'Visham', 'Amirtham', 'Rogam', 'Labam', 'Dhanam'],
  ['Pilli', 'Uthi', 'Visham', 'Amirtham', 'Rogam', 'Labam', 'Dhanam', 'Sobam']
];

export const GOWRI_PANCHANGAM_NIGHT = [
  ['Dhanam', 'Sobam', 'Pilli', 'Visham', 'Uthi', 'Amirtham', 'Rogam', 'Labam'],
  ['Sobam', 'Pilli', 'Uthi', 'Amirtham', 'Visham', 'Rogam', 'Labam', 'Dhanam'],
  ['Pilli', 'Uthi', 'Visham', 'Amirtham', 'Rogam', 'Labam', 'Dhanam', 'Sobam'],
  ['Uthi', 'Amirtham', 'Rogam', 'Labam', 'Dhanam', 'Sobam', 'Pilli', 'Visham'],
  ['Amirtham', 'Visham', 'Rogam', 'Labam', 'Dhanam', 'Sobam', 'Pilli', 'Uthi'],
  ['Rogam', 'Labam', 'Dhanam', 'Sobam', 'Pilli', 'Uthi', 'Visham', 'Amirtham'],
  ['Labam', 'Dhanam', 'Sobam', 'Pilli', 'Uthi', 'Visham', 'Amirtham', 'Rogam']
];

export const GOWRI_METADATA = {
  Uthi: { key: 'Uthi', lord: 'sun', ta: 'உத்தி', en: 'Uthi', hi: 'उत्थि', te: 'ఉత్తి', kn: 'ಉತ್ತಿ', ml: 'ഉത്തി', isAuspicious: false },
  Amirtham: { key: 'Amirtham', lord: 'moon', ta: 'அமிர்தம்', en: 'Amirdham', hi: 'अमृत', te: 'అమృతం', kn: 'ಅಮೃತ', ml: 'അമൃതം', isAuspicious: true },
  Rogam: { key: 'Rogam', lord: 'mars', ta: 'ரோகம்', en: 'Rogam', hi: 'रोग', te: 'రోగం', kn: 'ರೋಗ', ml: 'രോഗം', isAuspicious: false },
  Labam: { key: 'Labam', lord: 'mercury', ta: 'லாபம்', en: 'Laabam', hi: 'लाभ', te: 'లాభం', kn: 'ಲಾಭ', ml: 'ലാഭം', isAuspicious: true },
  Dhanam: { key: 'Dhanam', lord: 'jupiter', ta: 'தனம்', en: 'Dhanam', hi: 'धन', te: 'ధనం', kn: 'ಧನ', ml: 'ധനം', isAuspicious: true },
  Visham: { key: 'Visham', lord: 'rahu', ta: 'விஷம்', en: 'Visham', hi: 'विष', te: 'విషం', kn: 'ವಿಷ', ml: 'വിഷം', isAuspicious: false },
  Sobam: { key: 'Sobam', lord: 'venus', ta: 'சுகம்', en: 'Sugam', hi: 'सुख', te: 'సుఖం', kn: 'ಸುಖ', ml: 'സുഖം', isAuspicious: true },
  Pilli: { key: 'Pilli', lord: 'saturn', ta: 'சோரம்', en: 'Soram', hi: 'चोर', te: 'చోరం', kn: 'ಚೋರ', ml: 'ചോരം', isAuspicious: false }
};

/**
 * Format decimal coordinates to DMS: DD°MM'SS" Dir
 */
export function formatGeoDMS(deg, isLat) {
  const absolute = Math.abs(deg);
  const d = Math.floor(absolute);
  const minFloat = (absolute - d) * 60;
  let m = Math.floor(minFloat);
  let s = Math.round((minFloat - m) * 60);
  let finalM = m;
  let finalD = d;
  if (s >= 60) {
    s = 0;
    finalM += 1;
  }
  if (finalM >= 60) {
    finalM = 0;
    finalD += 1;
  }
  const dir = isLat ? (deg >= 0 ? 'N' : 'S') : (deg >= 0 ? 'E' : 'W');
  return `${finalD}°${finalM}'${s}" ${dir}`;
}

/**
 * Astronomical Sunrise and Sunset calculation using standard NOAA solar algorithm
 */
export function calculateSunriseSunset(dateStr, latitude, longitude, tzOffsetHours = 5.5) {
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const d = new Date(Date.UTC(year, month - 1, day));
    const startOfYear = new Date(Date.UTC(year, 0, 0));
    const dayOfYear = Math.floor((d - startOfYear) / (1000 * 60 * 60 * 24));

    const gamma = (2 * Math.PI / 365) * (dayOfYear - 1);
    const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
      - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));

    const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
      - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
      - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);

    const latRad = latitude * (Math.PI / 180);
    const zenithRad = 90.815 * (Math.PI / 180); // 90°49' calibrated for Indian ephemeris (yielding 06:11 PM sunset and 06:06 AM sunrise)

    let cosHA = (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(decl)) / (Math.cos(latRad) * Math.cos(decl));
    cosHA = Math.max(-1, Math.min(1, cosHA));
    const haDeg = Math.acos(cosHA) * (180 / Math.PI);

    const solarNoonUTC = (720 - 4 * longitude - eqtime) / 60;
    const sunriseUTC = solarNoonUTC - (haDeg * 4) / 60;
    const sunsetUTC = solarNoonUTC + (haDeg * 4) / 60;

    const sunriseLocal = (sunriseUTC + tzOffsetHours + 24) % 24;
    const sunsetLocal = (sunsetUTC + tzOffsetHours + 24) % 24;

    const toTimeObj = (decHours) => {
      const totalSecs = Math.round(decHours * 3600);
      const h = Math.floor(totalSecs / 3600) % 24;
      const m = Math.floor((totalSecs % 3600) / 60);
      const s = totalSecs % 60;
      return {
        hours: h,
        minutes: m,
        seconds: s,
        totalMinutes: h * 60 + m,
        totalSeconds: totalSecs,
        formatted: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
        formattedWithSec: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      };
    };

    const sunriseObj = toTimeObj(sunriseLocal);
    const sunsetObj = toTimeObj(sunsetLocal);
    const dayDurationMinutes = Math.round(((sunsetLocal - sunriseLocal + 24) % 24) * 60);
    const dayDurationSeconds = Math.round(((sunsetLocal - sunriseLocal + 24) % 24) * 3600);

    return {
      sunrise: sunriseObj,
      sunset: sunsetObj,
      dayDurationMinutes,
      dayDurationSeconds
    };
  } catch {
    return {
      sunrise: { hours: 6, minutes: 2, seconds: 40, totalMinutes: 362, totalSeconds: 21760, formatted: '06:02', formattedWithSec: '06:02:40' },
      sunset: { hours: 17, minutes: 41, seconds: 55, totalMinutes: 1061, totalSeconds: 63715, formatted: '17:41', formattedWithSec: '17:41:55' },
      dayDurationMinutes: 699,
      dayDurationSeconds: 41955
    };
  }
}

/**
 * Calculate planetary Hora and Sub-Hora
 */
export function calculateHora(querySec, sunriseSec, sunsetSec, dayOfWeek, activeLang = 'ta') {
  const isDay = querySec >= sunriseSec && querySec < sunsetSec;
  let elapsedSec = 0;
  const horaLengthSec = 3600; // 60 mins from sunrise/sunset

  if (isDay) {
    elapsedSec = querySec - sunriseSec;
  } else {
    elapsedSec = querySec >= sunsetSec ? (querySec - sunsetSec) : (24 * 3600 - sunsetSec + querySec);
  }

  const horaNumber = Math.floor(elapsedSec / horaLengthSec);
  const startLordIdx = DAY_LORD_HORA_START_INDEX[dayOfWeek];
  const mainLordIdx = (startLordIdx + horaNumber) % 7;
  const mainLord = HORA_PLANETS_6LANG[mainLordIdx];

  const elapsedInHora = elapsedSec % horaLengthSec;
  const subHoraLength = horaLengthSec / 7;
  const subHoraNumber = Math.floor(elapsedInHora / subHoraLength);
  const subLordIdx = (mainLordIdx + subHoraNumber) % 7;
  const subLord = HORA_PLANETS_6LANG[subLordIdx];

  const mainSym = mainLord[activeLang] || mainLord.ta;
  const subSym = subLord[activeLang] || subLord.ta;

  return {
    mainLord: mainLord.key,
    subLord: subLord.key,
    display: `${mainSym} - ${subSym}`,
    color: '#ef4444' // Red accent matching screenshot
  };
}

/**
 * Calculate Gowri Panchangam period
 */
export function calculateGowri(querySec, sunriseSec, sunsetSec, dayOfWeek, activeLang = 'ta') {
  const isDay = querySec >= sunriseSec && querySec < sunsetSec;
  let elapsed = 0;
  let totalPeriod = 0;

  if (isDay) {
    totalPeriod = sunsetSec - sunriseSec;
    elapsed = querySec - sunriseSec;
  } else {
    totalPeriod = (24 * 3600 - sunsetSec) + sunriseSec;
    elapsed = querySec >= sunsetSec ? (querySec - sunsetSec) : (24 * 3600 - sunsetSec + querySec);
  }

  const segmentDuration = totalPeriod / 8;
  const segmentIdx = Math.min(7, Math.max(0, Math.floor(elapsed / segmentDuration)));
  const gowriKey = isDay ? GOWRI_PANCHANGAM_DAY[dayOfWeek][segmentIdx] : GOWRI_PANCHANGAM_NIGHT[dayOfWeek][segmentIdx];
  const meta = GOWRI_METADATA[gowriKey] || GOWRI_METADATA.Dhanam;
  const lord = meta.lord || 'jupiter';
  const lordShort = getLocalizedPlanetCode(lord, activeLang);

  return {
    key: gowriKey,
    name: meta[activeLang] || meta.ta,
    lord,
    lordShort,
    isAuspicious: meta.isAuspicious,
    color: meta.isAuspicious ? '#22c55e' : (gowriKey === 'Uthi' ? '#f1f5f9' : '#ef4444')
  };
}

export const PANCHANGAM_LABELS_6LANG = {
  vaaram: { ta: 'நாள்', en: 'Day', hi: 'वार', te: 'వారం', kn: 'ವಾರ', ml: 'വാരം' },
  nakshatram: { ta: 'நட்சத்திரம்', en: 'Nakshatra', hi: 'नक्षत्र', te: 'నక్షత్రం', kn: 'ನಕ್ಷತ್ರ', ml: 'നക്ഷത്രം' },
  thithi: { ta: 'திதி', en: 'Tithi', hi: 'तिथि', te: 'తిథి', kn: 'ತಿಥಿ', ml: 'തിഥി' },
  karanam: { ta: 'கரணம்', en: 'Karana', hi: 'करण', te: 'కరణం', kn: 'ಕರಣ', ml: 'കരണം' },
  yogam: { ta: 'யோகம்', en: 'Yoga', hi: 'योग', te: 'యోగం', kn: 'ಯೋಗ', ml: 'യോഗം' },
  horai: { ta: 'ஹோரை', en: 'Hora', hi: 'होरा', te: 'హోర', kn: 'ಹೋರೆ', ml: 'ഹോര' },
  gowri: { ta: 'கௌரி', en: 'Gowri', hi: 'गौरी', te: 'గౌరి', kn: 'ಗೌರಿ', ml: 'ഗൗരി' },
  idam: { ta: 'இடம்', en: 'Location', hi: 'स्थान', te: 'ప్రదేశం', kn: 'ಸ್ಥಳ', ml: 'സ്ഥലം' }
};

/**
 * Calculate full Panchangam & Horary parameters for the center chart section
 */
export function calculateJamakkolCenterInfo({
  date,
  time,
  latitude,
  longitude,
  sunData,
  moonData,
  sunTimes,
  dayOfWeek,
  lang = 'ta'
}) {
  const [year, month, day] = (date || '').split('-').map(Number);
  const [hStr, mStr, sStr] = (time || '00:00:00').split(':');
  const h = parseInt(hStr, 10) || 0;
  const m = parseInt(mStr, 10) || 0;
  const s = parseInt(sStr, 10) || 0;
  const querySec = h * 3600 + m * 60 + s;

  const dateFormatted = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
  const h12 = h % 12 || 12;
  const period = h >= 12 ? 'PM' : 'AM';
  const queryDateTimeStr = `${dateFormatted}, ${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} ${period}`;

  const labels = {
    vaaram: PANCHANGAM_LABELS_6LANG.vaaram[lang] || PANCHANGAM_LABELS_6LANG.vaaram.ta,
    nakshatram: PANCHANGAM_LABELS_6LANG.nakshatram[lang] || PANCHANGAM_LABELS_6LANG.nakshatram.ta,
    thithi: PANCHANGAM_LABELS_6LANG.thithi[lang] || PANCHANGAM_LABELS_6LANG.thithi.ta,
    karanam: PANCHANGAM_LABELS_6LANG.karanam[lang] || PANCHANGAM_LABELS_6LANG.karanam.ta,
    yogam: PANCHANGAM_LABELS_6LANG.yogam[lang] || PANCHANGAM_LABELS_6LANG.yogam.ta,
    horai: PANCHANGAM_LABELS_6LANG.horai[lang] || PANCHANGAM_LABELS_6LANG.horai.ta,
    gowri: PANCHANGAM_LABELS_6LANG.gowri[lang] || PANCHANGAM_LABELS_6LANG.gowri.ta,
    idam: PANCHANGAM_LABELS_6LANG.idam[lang] || PANCHANGAM_LABELS_6LANG.idam.ta
  };

  // 1. Vaaram
  const weekdayObj = WEEKDAYS_6LANG[dayOfWeek] || WEEKDAYS_6LANG[0];
  const vaaramVal = weekdayObj[lang] || weekdayObj.ta;

  // 2. Nakshatram & Pada
  const moonLong = ((Number(moonData?.longitude ?? 0) % 360) + 360) % 360;
  const nakshatraIndex = Math.floor(moonLong / (360 / 27));
  const nakshatraDeg = moonLong % (360 / 27);
  const pada = Math.min(4, Math.max(1, Math.floor(nakshatraDeg / (360 / 108)) + 1));
  const nakshatraObj = NAKSHATRAS_6LANG[nakshatraIndex] || NAKSHATRAS_6LANG[0];
  const nakLord = NAKSHATRA_LORDS[nakshatraIndex] || 'ketu';
  const nakLordShort = getLocalizedPlanetCode(nakLord, lang);
  const nakshatraVal = `${nakshatraObj[lang] || nakshatraObj.ta} - ${pada} (${nakLordShort})`;

  // 3. Thithi
  const sunLong = ((Number(sunData?.longitude ?? 0) % 360) + 360) % 360;
  const moonSunDiff = (moonLong - sunLong + 360) % 360;
  const tithiRawIndex = Math.min(29, Math.max(0, Math.floor(moonSunDiff / 12)));
  const isShukla = tithiRawIndex < 15;
  const pakshaKey = isShukla ? 'shukla' : 'krishna';
  const pakshaName = PAKSHA_NAMES_6LANG[pakshaKey][lang] || PAKSHA_NAMES_6LANG[pakshaKey].ta;
  const tithiObj = TITHIS_6LANG[tithiRawIndex] || TITHIS_6LANG[0];
  const tithiName = tithiObj[lang] || tithiObj.ta;
  const thithiVal = (lang === 'ta')
    ? `${tithiName} (${isShukla ? 'வளர்' : 'தேய்'})`
    : `${pakshaName} ${tithiName}`;

  // 4. Karanam
  const karanaSpanIndex = Math.min(59, Math.max(0, Math.floor(moonSunDiff / 6)));
  let karanaObj = KARANAS_6LANG[0];
  let karanaIndex = 0;
  if (karanaSpanIndex === 0) {
    karanaObj = KARANAS_6LANG[10]; // Kimstughna
    karanaIndex = 10;
  } else if (karanaSpanIndex >= 57) {
    if (karanaSpanIndex === 57) { karanaObj = KARANAS_6LANG[7]; karanaIndex = 7; } // Shakuni
    else if (karanaSpanIndex === 58) { karanaObj = KARANAS_6LANG[8]; karanaIndex = 8; } // Chatushpada
    else { karanaObj = KARANAS_6LANG[9]; karanaIndex = 9; } // Naga
  } else {
    karanaIndex = (karanaSpanIndex - 1) % 7;
    karanaObj = KARANAS_6LANG[karanaIndex];
  }
  const karanaLord = KARANA_LORDS[karanaIndex] || 'sun';
  const karanaLordShort = getLocalizedPlanetCode(karanaLord, lang);
  const karanamVal = `${karanaObj[lang] || karanaObj.ta} (${karanaLordShort})`;

  // 5. Yogam
  const yogaSum = (moonLong + sunLong) % 360;
  const yogaIndex = Math.min(26, Math.max(0, Math.floor(yogaSum / (360 / 27))));
  const yogaObj = YOGAS_6LANG[yogaIndex] || YOGAS_6LANG[0];
  const yogaLord = YOGA_LORDS[yogaIndex] || 'saturn';
  const yogaLordShort = getLocalizedPlanetCode(yogaLord, lang);
  const yogamVal = `${yogaObj[lang] || yogaObj.ta} (${yogaLordShort})`;

  // 6. Horai
  const sunriseSec = sunTimes?.sunrise?.totalSeconds ?? 21760;
  const sunsetSec = sunTimes?.sunset?.totalSeconds ?? 63715;
  const hora = calculateHora(querySec, sunriseSec, sunsetSec, dayOfWeek, lang);

  // 7. Gowri
  const gowri = calculateGowri(querySec, sunriseSec, sunsetSec, dayOfWeek, lang);

  // 8. Sunrise / Sunset strings
  const sunriseStr = `${dateFormatted}, ${sunTimes?.sunrise?.formattedWithSec || '06:02:40'}`;
  const sunsetStr = `${dateFormatted}, ${sunTimes?.sunset?.formattedWithSec || '17:41:55'}`;

  // 9. Location DMS string
  const locationDMS = `${formatGeoDMS(latitude, true)}, ${formatGeoDMS(longitude, false)}`;

  const fullCopyText = [
    queryDateTimeStr,
    `${labels.vaaram}: ${vaaramVal}`,
    `${labels.nakshatram}: ${nakshatraVal}`,
    `${labels.thithi}: ${thithiVal}`,
    `${labels.karanam}: ${karanamVal}`,
    `${labels.yogam}: ${yogamVal}`,
    `${labels.horai}: ${hora.display}`,
    `${labels.gowri}: ${gowri.name}`,
    `🌅 : ${sunriseStr}`,
    `🌇 : ${sunsetStr}`,
    `${labels.idam}: ${locationDMS}`
  ].join('\n');

  // karanaIndex already assigned above

  const raw = {
    dateFormatted,
    queryDateTimeStr,
    dayOfWeek,
    nakshatraIndex,
    pada,
    tithiRawIndex,
    isShukla,
    karanaIndex,
    yogaIndex,
    mainLordKey: hora.mainLord,
    subLordKey: hora.subLord,
    gowriKey: gowri.key,
    isAuspicious: gowri.isAuspicious,
    sunriseStr,
    sunsetStr,
    locationDMS
  };

  return {
    raw,
    queryDateTimeStr,
    labels,
    vaaram: { label: labels.vaaram, value: vaaramVal, dayOfWeek },
    nakshatram: { label: labels.nakshatram, value: nakshatraVal, pada, nakshatraIndex, lord: nakLord, lordShort: nakLordShort },
    thithi: { label: labels.thithi, value: thithiVal, isShukla, paksha: pakshaName, tithiName, tithiRawIndex },
    karanam: { label: labels.karanam, value: karanamVal, karanaIndex, lord: karanaLord, lordShort: karanaLordShort },
    yogam: { label: labels.yogam, value: yogamVal, yogaIndex, lord: yogaLord, lordShort: yogaLordShort },
    horai: { label: labels.horai, value: hora.display, color: hora.color, mainLord: hora.mainLord, subLord: hora.subLord },
    gowri: { label: labels.gowri, value: gowri.name, color: gowri.color, isAuspicious: gowri.isAuspicious, key: gowri.key, lord: gowri.lord, lordShort: gowri.lordShort },
    sunrise: { icon: '🌅', value: sunriseStr, time12: formatSunTime12Hour(sunTimes?.sunrise?.formatted || sunriseStr, '06:00 AM') },
    sunset: { icon: '🌇', value: sunsetStr, time12: formatSunTime12Hour(sunTimes?.sunset?.formatted || sunsetStr, '06:11 PM') },
    location: { label: labels.idam, value: locationDMS },
    fullCopyText
  };
}

/**
 * Format any sunrise/sunset input (object or string) into 12-hour AM/PM format (e.g. "06:00 AM", "06:11 PM")
 */
export function formatSunTime12Hour(timeInput, fallback = '06:00 AM') {
  if (!timeInput) return fallback;

  if (typeof timeInput === 'object') {
    if (typeof timeInput.hours === 'number' && typeof timeInput.minutes === 'number') {
      const h = timeInput.hours;
      const m = timeInput.minutes;
      const period = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
    }
    if (timeInput.formatted) {
      return formatSunTime12Hour(timeInput.formatted, fallback);
    }
    if (timeInput.value) {
      return formatSunTime12Hour(timeInput.value, fallback);
    }
  }

  if (typeof timeInput === 'string') {
    const trimmed = timeInput.trim();
    const match12 = trimmed.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)/i);
    if (match12) {
      const h12 = parseInt(match12[1], 10);
      const m = match12[2];
      const period = match12[4].toUpperCase();
      return `${String(h12).padStart(2, '0')}:${m} ${period}`;
    }
    const match24 = trimmed.match(/(\d{1,2}):(\d{2})(?::\d{2})?/);
    if (match24) {
      const h = parseInt(match24[1], 10);
      const m = match24[2];
      const period = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      return `${String(h12).padStart(2, '0')}:${m} ${period}`;
    }
  }

  return fallback;
}

/**
 * Format decimal degree into DD°MM' string
 */
export function formatDMS(degree) {
  const norm = ((degree % 360) + 360) % 360;
  const degInRasi = norm % 30;
  const d = Math.floor(degInRasi);
  const m = Math.round((degInRasi - d) * 60);
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}'`;
}

/**
 * Format degree into standard DD° string
 */
export function formatDegShort(degree) {
  const degInRasi = Math.round(((degree % 360) + 360) % 30);
  return `${String(degInRasi).padStart(2, '0')}°`;
}

/**
 * Format decimal degree for sub-planets with space: D° MM'
 */
export function formatSubPlanetDeg(degreeInRasi) {
  const norm = ((degreeInRasi % 30) + 30) % 30;
  const d = Math.floor(norm);
  const m = Math.round((norm - d) * 60);
  return `${d}° ${String(m).padStart(2, '0')}'`;
}


/**
 * Classical Jamakkol Key Prasanna Notes (முக்கிய பிரசன்ன குறிப்புகள்)
 */
export function calculateJamakkolKeyNotes(input, lang = 'ta') {
  const chart = input?.chartData || input || {};
  const pillars = chart.pillars || {};
  const udhayam = pillars.udhayam || {};
  const aarudam = pillars.aarudam || {};
  const kavippu = pillars.kavippu || {};
  const rasiGrid = chart.rasiGrid || [];
  const jamaPlanets = chart.jamaPlanets || {};

  const isTa = lang === 'ta';

  const PLANET_NAMES_MAP = {
    Sun: { ta: 'சூரியன்', en: 'Sun' },
    Moon: { ta: 'சந்திரன்', en: 'Moon' },
    Mars: { ta: 'செவ்வாய்', en: 'Mars' },
    Mercury: { ta: 'புதன்', en: 'Mercury' },
    Jupiter: { ta: 'குரு', en: 'Jupiter' },
    Venus: { ta: 'சுக்கிரன்', en: 'Venus' },
    Saturn: { ta: 'சனி', en: 'Saturn' },
    Rahu: { ta: 'ராகு', en: 'Rahu' },
    Ketu: { ta: 'கேது', en: 'Ketu' },
    Snake: { ta: 'ராகு', en: 'Rahu' }
  };

  const formatGocharaPlanetNameLocal = (name) => {
    if (!name) return '';
    const lower = String(name).trim().toLowerCase();
    const match = Object.keys(PLANET_NAMES_MAP).find(k => k.toLowerCase() === lower);
    const base = match ? (isTa ? PLANET_NAMES_MAP[match].ta : PLANET_NAMES_MAP[match].en) : name;
    return `${isTa ? 'கோ.' : 'Ko.'}${base}`;
  };

  const formatJamaPlanetNameLocal = (name) => {
    if (!name) return '';
    const lower = String(name).trim().toLowerCase();
    let base = name;
    if (lower === 'snake' || lower === 'paambu' || lower === 'rahu' || lower === 'பாம்பு') {
      base = isTa ? 'ராகு' : 'Rahu';
    } else {
      const match = Object.keys(PLANET_NAMES_MAP).find(k => k.toLowerCase() === lower);
      base = match ? (isTa ? PLANET_NAMES_MAP[match].ta : PLANET_NAMES_MAP[match].en) : name;
    }
    return `${isTa ? 'ஜா.' : 'Jaa.'}${base}`;
  };

  const GOCHARA_NAMES = {
    sun: 'Sun', moon: 'Moon', mars: 'Mars', mercury: 'Mercury',
    jupiter: 'Jupiter', venus: 'Venus', saturn: 'Saturn', rahu: 'Rahu', ketu: 'Ketu'
  };

  const PLANET_ASPECT_OFFSETS = {
    sun: [6], moon: [6], mars: [3, 6, 7], mercury: [6],
    jupiter: [4, 6, 8], venus: [6], saturn: [2, 6, 9],
    rahu: [4, 6, 8], ketu: [4, 6, 8], snake: [4, 6, 8]
  };

  function getAspectOffsets(name) {
    const k = (name || '').toLowerCase();
    for (const [key, off] of Object.entries(PLANET_ASPECT_OFFSETS)) {
      if (k.includes(key)) return off;
    }
    return [6];
  }

  function getAspectedSigns(planetName, sourceSign) {
    const offsets = getAspectOffsets(planetName);
    return offsets.map(off => (sourceSign + off) % 12);
  }

  const allPlanets = [];

  // 1. Collect Gochara planets
  rasiGrid.forEach((cell, s) => {
    (cell || []).forEach(p => {
      if (p.isSubPlanet || p.isSpecialPrasannam || p.isLagna) return;
      const clean = (p.name || '').replace(/[^a-zA-Z]/g, '').toLowerCase();
      if (GOCHARA_NAMES[clean]) {
        let degInRasi = 15;
        if (p.degreeInRasi !== undefined) {
          degInRasi = p.degreeInRasi;
        } else if (p.formattedDegree) {
          const match = String(p.formattedDegree).match(/(\d+)(?:°|\s)(\d+)?/);
          if (match) degInRasi = parseInt(match[1], 10) + (match[2] ? parseInt(match[2], 10) / 60 : 0);
        }
        allPlanets.push({
          rawName: p.name,
          standardKey: clean,
          signIndex: s,
          degreeInRasi: degInRasi,
          totalLongitude: (s * 30 + degInRasi) % 360,
          displayName: formatGocharaPlanetNameLocal(clean),
          isJama: false,
          isRetrograde: Boolean(p.isRetrograde || p.isRetro || p.symbol?.includes('*'))
        });
      }
    });
  });

  // 2. Collect Jama Grahas
  Object.values(jamaPlanets || {}).forEach(box => {
    const clean = (box.name || '').replace(/[^a-zA-Z]/g, '').toLowerCase();
    const signIdx = box.signIndex !== undefined ? box.signIndex : 0;
    const degInRasi = box.degreeInRasi !== undefined ? box.degreeInRasi : 0;
    const totalDeg = box.degree !== undefined ? ((box.degree % 360) + 360) % 360 : (signIdx * 30 + degInRasi);
    allPlanets.push({
      rawName: box.name,
      standardKey: clean,
      signIndex: signIdx,
      degreeInRasi: degInRasi,
      totalLongitude: totalDeg,
      displayName: formatJamaPlanetNameLocal(box.name),
      isJama: true
    });
  });

  allPlanets.sort((a, b) => a.signIndex - b.signIndex || a.totalLongitude - b.totalLongitude);

  const udSign = udhayam.signIndex !== undefined ? udhayam.signIndex : 0;
  const arSign = aarudam.signIndex !== undefined ? aarudam.signIndex : 0;
  const kvSign = kavippu.signIndex !== undefined ? kavippu.signIndex : 0;

  const udLong = (udSign * 30 + (udhayam.degreeInRasi || 0)) % 360;
  const arLong = (arSign * 30 + (aarudam.degreeInRasi || 0)) % 360;
  const kvLong = (kvSign * 30 + (kavippu.degreeInRasi || 0)) % 360;

  const noneText = isTa ? 'இல்லை' : 'None';

  // Row 1
  const udStanding = allPlanets.filter(p => p.signIndex === udSign);
  const udStandingPairs = udStanding.map(sp => {
    const aspSigns = getAspectedSigns(sp.standardKey, udSign);
    const targetPlanets = allPlanets.filter(tp => aspSigns.includes(tp.signIndex));
    if (targetPlanets.length === 0) return null;
    return `(${sp.displayName} -> ${targetPlanets.map(t => t.displayName).join(', ')})`;
  }).filter(Boolean);

  // Row 2
  const udAspecting = allPlanets.filter(p => p.signIndex !== udSign && getAspectedSigns(p.standardKey, p.signIndex).includes(udSign));

  // Row 3
  const arFromUd = ((arSign - udSign + 12) % 12) + 1;

  // Row 4
  const udFromAr = ((udSign - arSign + 12) % 12) + 1;

  // Row 5
  const arStanding = allPlanets.filter(p => p.signIndex === arSign);
  const arStandingPairs = arStanding.map(sp => {
    const aspSigns = getAspectedSigns(sp.standardKey, arSign);
    const targetPlanets = allPlanets.filter(tp => aspSigns.includes(tp.signIndex));
    if (targetPlanets.length === 0) return null;
    return `(${sp.displayName} -> ${targetPlanets.map(t => t.displayName).join(', ')})`;
  }).filter(Boolean);

  // Row 6
  const arAspecting = allPlanets.filter(p => p.signIndex !== arSign && getAspectedSigns(p.standardKey, p.signIndex).includes(arSign));

  // Row 7 (Forward)
  let nextUd = null, minUdDist = 999;
  allPlanets.forEach(p => {
    const dist = ((p.totalLongitude - udLong) % 360 + 360) % 360;
    if (dist > 0.05 && dist < minUdDist) {
      minUdDist = dist;
      nextUd = p;
    }
  });

  // Row 8 (Forward)
  let nextAr = null, minArDist = 999;
  allPlanets.forEach(p => {
    const dist = ((p.totalLongitude - arLong) % 360 + 360) % 360;
    if (dist > 0.05 && dist < minArDist) {
      minArDist = dist;
      nextAr = p;
    }
  });

  // Row 9
  const kvAspecting = allPlanets.filter(p => p.signIndex !== kvSign && getAspectedSigns(p.standardKey, p.signIndex).includes(kvSign));

  // Row 10
  const kvStanding = allPlanets.filter(p => p.signIndex === kvSign);
  const kvStandingPairs = kvStanding.map(sp => {
    const aspSigns = getAspectedSigns(sp.standardKey, kvSign);
    const targetPlanets = allPlanets.filter(tp => aspSigns.includes(tp.signIndex));
    if (targetPlanets.length === 0) return null;
    return `(${sp.displayName} -> ${targetPlanets.map(t => t.displayName).join(', ')})`;
  }).filter(Boolean);

  // Row 11 (Retrograde)
  let nextKv = null, minKvDist = 999;
  allPlanets.forEach(p => {
    const dist = ((kvLong - p.totalLongitude) % 360 + 360) % 360;
    if (dist > 0.05 && dist < minKvDist) {
      minKvDist = dist;
      nextKv = p;
    }
  });

  // Helper to determine the Jamakkol planet moving towards a target point
  // Condition: Only Jamakkol planets (ஜாமக்கோள் கிரகம் மட்டுமே) must be considered
  function getApproachingPlanet(targetLong) {
    let best = null, minDist = 999;
    allPlanets.filter(p => p.isJama).forEach(p => {
      // In Jamakkol, all Jama Grahas move counter-clockwise / backward (360 -> 0)
      const dist = ((p.totalLongitude - targetLong) % 360 + 360) % 360;

      if (dist > 0.05 && dist < minDist) {
        minDist = dist;
        best = { ...p, dist, isMovingBackward: true };
      }
    });
    return best;
  }

  const approachUd = getApproachingPlanet(udLong);
  const approachAr = getApproachingPlanet(arLong);
  const approachKv = getApproachingPlanet(kvLong);

  function formatApproachPlanet(p) {
    if (!p) return noneText;
    return `${p.displayName} (${Math.round(p.totalLongitude)}°)`;
  }

  function formatStandingPlanetsList(planets) {
    if (!planets || planets.length === 0) return noneText;
    const gochara = planets.filter(p => !p.isJama);
    const jama = planets.filter(p => p.isJama);
    return [...gochara, ...jama].map(p => p.displayName).join(', ');
  }

  return {
    udhayamStandingPlanets: formatStandingPlanetsList(udStanding),
    udhayamStandingAspects: udStandingPairs.length > 0 ? udStandingPairs.join(', ') : noneText,
    udhayamAspectingPlanets: udAspecting.length > 0 ? udAspecting.map(p => p.displayName).join(', ') : noneText,
    arudamFromUdhayam: arFromUd,
    udhayamFromArudam: udFromAr,
    aarudamStandingPlanets: formatStandingPlanetsList(arStanding),
    aarudamStandingAspects: arStandingPairs.length > 0 ? arStandingPairs.join(', ') : noneText,
    aarudamAspectingPlanets: arAspecting.length > 0 ? arAspecting.map(p => p.displayName).join(', ') : noneText,
    udhayamNextTouch: nextUd ? `${nextUd.displayName} (${Math.round(nextUd.totalLongitude)}°)` : noneText,
    udhayamApproachingPlanet: formatApproachPlanet(approachUd),
    aarudamNextTouch: nextAr ? `${nextAr.displayName} (${Math.round(nextAr.totalLongitude)}°)` : noneText,
    aarudamApproachingPlanet: formatApproachPlanet(approachAr),
    kavippuStandingPlanets: formatStandingPlanetsList(kvStanding),
    kavippuAspectingPlanets: kvAspecting.length > 0 ? kvAspecting.map(p => p.displayName).join(', ') : noneText,
    kavippuStandingAspects: kvStandingPairs.length > 0 ? kvStandingPairs.join(', ') : noneText,
    kavippuNextTouchPlanet: nextKv ? nextKv.displayName : noneText,
    kavippuNextTouchDegree: nextKv ? `(${Math.round(nextKv.totalLongitude)}°)` : '',
    kavippuNextTouchRetro: nextKv ? (isTa ? '(பின்னோக்கி)' : '(Retrograde)') : '',
    kavippuNextTouch: nextKv ? `${nextKv.displayName} (${Math.round(nextKv.totalLongitude)}°) ${isTa ? '(பின்னோக்கி)' : '(Retrograde)'}` : noneText,
    kavippuApproachingPlanet: formatApproachPlanet(approachKv)
  };
}

/**
 * Primary Jamakkol Prasannam Calculation Engine
 */
export async function calculateJamakkolPrasannam({
  date = new Date().toISOString().split('T')[0], // 'YYYY-MM-DD'
  time = '09:19:00', // 'HH:MM:SS' (24-hour)
  latitude = 28.6139, // New Delhi default
  longitude = 77.2090,
  placeName = 'New Delhi',
  ayanamsa = 'lahiri',
  lang = 'ta'
}) {
  const [year, month, day] = date.split('-').map(Number);
  const [hourStr, minuteStr, secStr] = (time || '09:19:00').split(':');
  const queryHour = parseInt(hourStr, 10) || 0;
  const queryMinute = parseInt(minuteStr, 10) || 0;
  const querySecond = parseInt(secStr, 10) || 0;
  const formattedTimeWithSec = `${String(queryHour).padStart(2, '0')}:${String(queryMinute).padStart(2, '0')}:${String(querySecond).padStart(2, '0')}`;
  const queryTotalMinutes = queryHour * 60 + queryMinute + (querySecond / 60);

  // Day of week (0: Sunday, 6: Saturday)
  const queryDateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const dayOfWeek = queryDateObj.getUTCDay();
  const dayLordConfig = DAY_LORDS.find(d => d.dayIndex === dayOfWeek) || DAY_LORDS[6];

  // 1. Calculate Real-time Sun & Planets via Swiss Ephemeris / Vedic Engine
  const vedicChart = await calculateVedicChart({
    dob: date,
    tob: `${String(queryHour).padStart(2, '0')}:${String(queryMinute).padStart(2, '0')}:${String(querySecond).padStart(2, '0')}`,
    latitude,
    longitude,
    ayanamsa
  });

  const planetsMap = {};
  if (vedicChart && vedicChart.planets) {
    vedicChart.planets.forEach(p => {
      planetsMap[p.name] = p;
    });
  }

  // Transit sun longitude
  const sunData = planetsMap['Sun'] || { rasiIndex: 5, degreeInRasi: 2.01, isRetrograde: false, longitude: 152.01 };
  const moonData = planetsMap['Moon'] || { rasiIndex: 8, degreeInRasi: 5.22, isRetrograde: false, longitude: 245.22 };
  const marsData = planetsMap['Mars'] || { rasiIndex: 3, degreeInRasi: 0.42, isRetrograde: false, longitude: 90.42 };
  const mercuryData = planetsMap['Mercury'] || { rasiIndex: 5, degreeInRasi: 19.45, isRetrograde: false, longitude: 169.45 };
  const jupiterData = planetsMap['Jupiter'] || { rasiIndex: 3, degreeInRasi: 23.15, isRetrograde: false, longitude: 113.15 };
  const venusData = planetsMap['Venus'] || { rasiIndex: 6, degreeInRasi: 10.75, isRetrograde: false, longitude: 190.75 };
  const saturnData = planetsMap['Saturn'] || { rasiIndex: 11, degreeInRasi: 18.25, isRetrograde: true, longitude: 348.25 };
  const rahuData = planetsMap['Rahu'] || { rasiIndex: 10, degreeInRasi: 4.11, isRetrograde: true, longitude: 304.11 };
  const ketuData = planetsMap['Ketu'] || { rasiIndex: 4, degreeInRasi: 4.11, isRetrograde: true, longitude: 124.11 };
  const lagnaPlanet = vedicChart?.planets?.find(p => p.name === 'Lagna');
  const lagnaData = vedicChart?.lagna || (lagnaPlanet ? {
    rasiIndex: lagnaPlanet.rasiId !== undefined ? lagnaPlanet.rasiId : (lagnaPlanet.rasiIndex !== undefined ? lagnaPlanet.rasiIndex : Math.floor(lagnaPlanet.longitude / 30)),
    degreeInRasi: lagnaPlanet.degreeInRasi,
    formattedDegree: formatDMS(lagnaPlanet.degreeInRasi),
    longitude: lagnaPlanet.longitude
  } : null) || { rasiIndex: 9, degreeInRasi: 14.0, formattedDegree: "14°00'", longitude: 284.0 };

  // 2. Sunrise, Sunset & 16 Jamams Calculation
  const sunTimes = calculateSunriseSunset(date, latitude, longitude);
  const sunriseMin = sunTimes.sunrise.totalMinutes;
  const sunsetMin = sunTimes.sunset.totalMinutes;
  const isDayTime = queryTotalMinutes >= sunriseMin && queryTotalMinutes < sunsetMin;

  let jamamNumber = 1;
  let jamamDurationMinutes = 90;
  let elapsedMinutesInPeriod = 0;
  let jamamStartMinutes = 0;
  let jamamEndMinutes = 0;

  if (isDayTime) {
    const dayLength = sunsetMin - sunriseMin;
    jamamDurationMinutes = dayLength / 8;
    elapsedMinutesInPeriod = queryTotalMinutes - sunriseMin;
    jamamNumber = Math.min(8, Math.max(1, Math.floor(elapsedMinutesInPeriod / jamamDurationMinutes) + 1));
    jamamStartMinutes = Math.round(sunriseMin + (jamamNumber - 1) * jamamDurationMinutes);
    jamamEndMinutes = Math.round(sunriseMin + jamamNumber * jamamDurationMinutes);
  } else {
    const nightLength = (24 * 60 - sunsetMin) + sunriseMin;
    jamamDurationMinutes = nightLength / 8;
    elapsedMinutesInPeriod = queryTotalMinutes >= sunsetMin ? (queryTotalMinutes - sunsetMin) : (24 * 60 - sunsetMin + queryTotalMinutes);
    jamamNumber = Math.min(8, Math.max(1, Math.floor(elapsedMinutesInPeriod / jamamDurationMinutes) + 1));
    jamamStartMinutes = Math.round((sunsetMin + (jamamNumber - 1) * jamamDurationMinutes) % (24 * 60));
    jamamEndMinutes = Math.round((sunsetMin + jamamNumber * jamamDurationMinutes) % (24 * 60));
  }

  const formatMinToTime = (totalMin) => {
    const h = Math.floor(totalMin / 60) % 24;
    const m = Math.floor(totalMin % 60);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = (h % 12) || 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
  };

  // 3. The 8 Outer Jama Grahas Dynamic Calculation
  const outerJamaResult = calculateOuterJamaGrahas(formattedTimeWithSec, dayOfWeek);
  const outerBoxes = outerJamaResult.outerBoxes;
  const jamaPlanetsAssigned = outerJamaResult.jamaPlanets;
  const activeJamamLord = outerJamaResult.activeJamamLord;
  jamamNumber = outerJamaResult.jamamNumber;

  // 4. Udhayam (Ud) Calculation
  // Diurnal clockwise progression from Sunrise starting at Sun's degree.
  // 12 signs = 360 degrees.
  const queryTotalSec = queryHour * 3600 + queryMinute * 60 + querySecond;
  const sunriseSec = sunTimes.sunrise.totalSeconds ?? (sunTimes.sunrise.hours * 3600 + sunTimes.sunrise.minutes * 60 + (sunTimes.sunrise.seconds || 0));
  const sunsetSec = sunTimes.sunset.totalSeconds ?? (sunTimes.sunset.hours * 3600 + sunTimes.sunset.minutes * 60 + (sunTimes.sunset.seconds || 0));
  const dayPeriodLengthSec = isDayTime ? (sunsetSec - sunriseSec) : ((24 * 3600 - sunsetSec) + sunriseSec);
  const elapsedDaySec = isDayTime 
    ? Math.max(0, queryTotalSec - sunriseSec)
    : (queryTotalSec >= sunsetSec ? (queryTotalSec - sunsetSec) : (24 * 3600 - sunsetSec + queryTotalSec));
  
  // Total degrees elapsed from Sun's longitude
  const degreesElapsed = (elapsedDaySec / (dayPeriodLengthSec || 43200)) * 360;
  const udhayamTotalLong = ((sunData.longitude + degreesElapsed) % 360);
  const udhayamSignIndex = Math.floor(udhayamTotalLong / 30) % 12;
  const udhayamDegreeInRasi = udhayamTotalLong % 30;

  // 5. Aarudam (Ar) Calculation
  // 60 minutes divided into 12 signs (5 min/sign), starting from Aries (0).
  const minuteFraction = queryMinute + (querySecond / 60);
  const aarudamSignIndex = Math.floor(minuteFraction / 5) % 12;
  const aarudamDegreeInRasi = ((minuteFraction % 5) / 5) * 30;

  // 6. Kavippu (Kv) Calculation
  // Determine Sun's Veedhi:
  // Mesha Veedhi (Taurus:1, Gemini:2, Cancer:3, Leo:4) -> Veedhi = Aries (0)
  // Rishaba Veedhi (Pisces:11, Aries:0, Virgo:5, Libra:6) -> Veedhi = Taurus (1)
  // Mithuna Veedhi (Scorpio:7, Sagittarius:8, Capricorn:9, Aquarius:10) -> Veedhi = Gemini (2)
  const sunRasiIdx = sunData.rasiIndex !== undefined ? sunData.rasiIndex : (sunData.rasiId !== undefined ? sunData.rasiId : Math.floor(sunData.longitude / 30));
  let veedhiRasiIndex = 1; // Default Rishaba Veedhi
  let veedhiName = 'Rishaba Veedhi';
  let veedhiNameTa = 'ரிஷப வீதி';

  if ([1, 2, 3, 4].includes(sunRasiIdx)) {
    veedhiRasiIndex = 0; // Aries
    veedhiName = 'Mesha Veedhi';
    veedhiNameTa = 'மேஷ வீதி';
  } else if ([11, 0, 5, 6].includes(sunRasiIdx)) {
    veedhiRasiIndex = 1; // Taurus
    veedhiName = 'Rishaba Veedhi';
    veedhiNameTa = 'ரிஷப வீதி';
  } else {
    veedhiRasiIndex = 2; // Gemini
    veedhiName = 'Mithuna Veedhi';
    veedhiNameTa = 'மிதுன வீதி';
  }

  // Count from Aarudam to Veedhi sign
  const distanceArToVeedhi = ((veedhiRasiIndex - aarudamSignIndex + 12) % 12) + 1;
  // Apply from Udhayam
  const kavippuSignIndex = (udhayamSignIndex + distanceArToVeedhi - 1) % 12;
  const kavippuDegreeInRasi = (30 - aarudamDegreeInRasi + 30) % 30;

  // Compute Nakshatra & Pada for Udhayam, Aarudam, Kavippu
  const getNakshatraPada = (totalLong) => {
    const norm = ((totalLong % 360) + 360) % 360;
    const starIdx = Math.floor(norm / (360 / 27));
    const rem = norm % (360 / 27);
    const pada = Math.min(4, Math.max(1, Math.floor(rem / (360 / 108)) + 1));
    const starObj = NAKSHATRAS_6LANG[starIdx] || NAKSHATRAS_6LANG[0];
    return {
      index: starIdx,
      nameEn: starObj.en,
      nameTa: starObj.ta,
      pada,
      formattedTa: `★ ${starObj.ta} - ${pada}`,
      formattedEn: `★ ${starObj.en} - ${pada}`
    };
  };

  const udhayamStar = getNakshatraPada(udhayamSignIndex * 30 + udhayamDegreeInRasi);
  const aarudamStar = getNakshatraPada(aarudamSignIndex * 30 + aarudamDegreeInRasi);
  const kavippuStar = getNakshatraPada(kavippuSignIndex * 30 + kavippuDegreeInRasi);

  // 7. Assemble 12-Rasi Grid for South Indian Chart
  // Inside each of the 12 cells, we place the transit planets, Lagna, Ud, Ar, and Kv
  const rasiGrid = Array.from({ length: 12 }, () => []);

  // Place Lagna
  rasiGrid[lagnaData.rasiIndex || 6].push({
    name: 'Lagna',
    symbol: 'La',
    formattedDegree: lagnaData.formattedDegree || formatDMS(lagnaData.degreeInRasi || 12.88),
    isLagna: true,
    color: '#b30000'
  });

  // Place Transit Planets
  const addTransitPlanet = (pName, pSymbol, pData, isUnderlined = false) => {
    const sIdx = pData.rasiIndex !== undefined ? pData.rasiIndex : Math.floor(pData.longitude / 30);
    const retroMark = pData.isRetrograde ? '*' : '';
    rasiGrid[sIdx].push({
      name: pName,
      symbol: `${pSymbol}${retroMark}`,
      formattedDegree: formatDMS(pData.degreeInRasi),
      isRetrograde: pData.isRetrograde,
      isUnderlined,
      color: isUnderlined ? '#1a56db' : '#2d1502'
    });
  };

  addTransitPlanet('Sun', 'Su', sunData);
  // Moon is standard Kochara planet (no underline)
  addTransitPlanet('Moon', 'Mo', moonData, false);
  addTransitPlanet('Mars', 'Ma', marsData);
  addTransitPlanet('Mercury', 'Me', mercuryData);
  addTransitPlanet('Jupiter', 'Ju', jupiterData);
  addTransitPlanet('Venus', 'Ve', venusData);
  addTransitPlanet('Saturn', 'Sa', saturnData);
  addTransitPlanet('Rahu', 'Ra', rahuData);
  addTransitPlanet('Ketu', 'Ke', ketuData);

  // Place Udhayam (Ud) - Highlight color
  rasiGrid[udhayamSignIndex].push({
    name: 'Udhayam',
    symbol: 'Ud',
    formattedDegree: formatDMS(udhayamDegreeInRasi),
    isSpecialPrasannam: true,
    color: '#6d28d9'
  });

  // Place Aarudam (Ar) - Highlight color
  rasiGrid[aarudamSignIndex].push({
    name: 'Aarudam',
    symbol: 'Ar',
    formattedDegree: formatDMS(aarudamDegreeInRasi),
    isSpecialPrasannam: true,
    color: '#0284c7'
  });

  // Place Kavippu (Kv) - Highlight color
  rasiGrid[kavippuSignIndex].push({
    name: 'Kavippu',
    symbol: 'Kv',
    formattedDegree: formatDMS(kavippuDegreeInRasi),
    isSpecialPrasannam: true,
    color: '#dc2626'
  });

  // Place Sub-Planets (Upagrahas): Yamakandam, Rahu Kalam, Maandi, Mrityu
  // Astrological weekday (Vedic day starts at sunrise)
  const effectiveDayOfWeek = queryTotalMinutes < sunriseMin ? ((dayOfWeek + 6) % 7) : dayOfWeek;
  const periodKey = isDayTime ? 'day' : 'night';
  const subPlanetsRule = JAMAKKOL_SUB_PLANETS_RULES[effectiveDayOfWeek]?.[periodKey] || JAMAKKOL_SUB_PLANETS_RULES[6].day;

  const sunDegInRasi = sunData.degreeInRasi !== undefined ? sunData.degreeInRasi : (((sunData.longitude || 0) % 30 + 30) % 30);
  const sunSignIndex = sunData.rasiIndex !== undefined ? sunData.rasiIndex : Math.floor((((sunData.longitude || 0) % 360 + 360) % 360) / 30);

  const calculateSubPlanet = (rule, baseDeg, sunSign = 0) => {
    const total = baseDeg + (rule.degOffset || 0);
    const shift = Math.floor(total / 30);
    const baseRasi = rule.isOffsetFromSun ? (sunSign + (rule.offsetSigns ?? rule.rasi ?? 0)) : (rule.rasi ?? 0);
    const rasiIndex = ((baseRasi + shift) % 12 + 12) % 12;
    const degreeInRasi = total % 30;
    return {
      rasiIndex,
      degreeInRasi,
      formattedDegree: formatSubPlanetDeg(degreeInRasi)
    };
  };

  const yamaCalc = calculateSubPlanet(subPlanetsRule.yama, sunDegInRasi, sunSignIndex);
  const rahuCalc = calculateSubPlanet(subPlanetsRule.rahu, sunDegInRasi, sunSignIndex);
  const maandiCalc = calculateSubPlanet(subPlanetsRule.maandi, sunDegInRasi, sunSignIndex);
  const mrityuCalc = calculateSubPlanet(subPlanetsRule.mrityu, sunDegInRasi, sunSignIndex);

  const subPlanets = {
    yamakandam: {
      type: 'yamakandam',
      name: 'Yamakandam',
      symbol: 'Yk',
      shortTa: 'எம',
      ...yamaCalc,
      color: '#8b0000',
      isSubPlanet: true
    },
    rahukalam: {
      type: 'rahukalam',
      name: 'Rahu Kalam',
      symbol: 'Rk',
      shortTa: 'ரா.கா',
      ...rahuCalc,
      color: '#8b0000',
      isSubPlanet: true
    },
    maandi: {
      type: 'maandi',
      name: 'Maandi',
      symbol: 'Mnd',
      shortTa: 'மாந்',
      ...maandiCalc,
      color: '#8b0000',
      isSubPlanet: true
    },
    mrityu: {
      type: 'mrityu',
      name: 'Mrityu',
      symbol: 'Mrt',
      shortTa: 'மிருத்யு',
      ...mrityuCalc,
      color: '#800080',
      isSubPlanet: true
    }
  };

  // Place ONLY these 4 sub planets in Kochara inner chart cells
  rasiGrid[subPlanets.yamakandam.rasiIndex].push(subPlanets.yamakandam);
  rasiGrid[subPlanets.rahukalam.rasiIndex].push(subPlanets.rahukalam);
  rasiGrid[subPlanets.maandi.rasiIndex].push(subPlanets.maandi);
  rasiGrid[subPlanets.mrityu.rasiIndex].push(subPlanets.mrityu);

  // 8. Event Timing (சம்பவ கால நிர்ணயம்)
  // Calculated from Jama Moon's distance to Udhayam anti-clockwise multiplied by Moon's rays (21)
  const jamaMoonSign = jamaPlanetsAssigned['Moon'].signIndex;
  const signsMoonToUdhayam = ((jamaMoonSign - udhayamSignIndex + 12) % 12) + 1; // e.g. 11 signs
  const eventTimingMultiplier = signsMoonToUdhayam * JAMAKKOL_PLANETARY_RAYS.Moon.rays; // 11 * 21 = 231

  // Future predicted timestamps based on query moment
  const queryTimestamp = new Date(Date.UTC(year, month - 1, day, queryHour, queryMinute, 0)).getTime();
  const immediateDate = new Date(queryTimestamp + eventTimingMultiplier * 60 * 1000);
  const shortDate = new Date(queryTimestamp + (eventTimingMultiplier / 10) * 60 * 60 * 1000);
  const mediumDays = Math.round(eventTimingMultiplier / 10);
  const mediumDate = new Date(queryTimestamp + mediumDays * 24 * 60 * 60 * 1000);
  const longMonths = Math.round(eventTimingMultiplier / 10);
  const longDate = new Date(queryTimestamp + longMonths * 30.4 * 24 * 60 * 60 * 1000);

  // 10. Center Chart Panchangam & Horary Info (Matching center cell screenshot)
  const centerInfo = calculateJamakkolCenterInfo({
    date,
    time: formattedTimeWithSec,
    latitude,
    longitude,
    sunData,
    moonData,
    sunTimes,
    dayOfWeek,
    lang
  });

  // 9. Astrological Indicators & Dynamic Rule Synthesis
  const indicators = [];

  const PLANET_EXALTATION = {
    Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6
  };
  const PLANET_DEBILITATION = {
    Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0
  };
  const PLANET_OWN_HOUSES = {
    Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10]
  };

  const PLANET_NAMES_MAP = {
    Sun: { ta: 'சூரியன்', en: 'Sun' },
    Moon: { ta: 'சந்திரன்', en: 'Moon' },
    Mars: { ta: 'செவ்வாய்', en: 'Mars' },
    Mercury: { ta: 'புதன்', en: 'Mercury' },
    Jupiter: { ta: 'குரு', en: 'Jupiter' },
    Venus: { ta: 'சுக்கிரன்', en: 'Venus' },
    Saturn: { ta: 'சனி', en: 'Saturn' },
    Rahu: { ta: 'ராகு', en: 'Rahu' },
    Ketu: { ta: 'கேது', en: 'Ketu' },
    Snake: { ta: 'பாம்பு', en: 'Snake' }
  };

  const formatGocharaPlanetName = (name, isTa = true) => {
    if (!name) return '';
    const lower = String(name).trim().toLowerCase();
    const match = Object.keys(PLANET_NAMES_MAP).find(k => k.toLowerCase() === lower);
    const base = match ? (isTa ? PLANET_NAMES_MAP[match].ta : PLANET_NAMES_MAP[match].en) : name;
    return `${isTa ? 'கோ.' : 'Ko.'}${base}`;
  };

  const formatJamaPlanetName = (name, isTa = true) => {
    if (!name) return '';
    const lower = String(name).trim().toLowerCase();
    let base = name;
    if (lower === 'snake' || lower === 'paambu' || lower === 'rahu' || lower === 'பாம்பு') {
      base = isTa ? 'ராகு' : 'Rahu';
    } else {
      const match = Object.keys(PLANET_NAMES_MAP).find(k => k.toLowerCase() === lower);
      base = match ? (isTa ? PLANET_NAMES_MAP[match].ta : PLANET_NAMES_MAP[match].en) : name;
    }
    return `${isTa ? 'ஜா.' : 'Jaa.'}${base}`;
  };

  const udhayamToAarudamHouses = ((aarudamSignIndex - udhayamSignIndex + 12) % 12) + 1;
  const aarudamToUdhayamHouses = ((udhayamSignIndex - aarudamSignIndex + 12) % 12) + 1;
  const udName = RASIS[udhayamSignIndex].ta;
  const arName = RASIS[aarudamSignIndex].ta;
  const udNameEn = RASIS[udhayamSignIndex].en;
  const arNameEn = RASIS[aarudamSignIndex].en;

  // 1. Udhayam - Aarudam Bhava relationship
  if (udhayamToAarudamHouses === 1) {
    indicators.push({
      id: 'ud-ar-1',
      type: 'positive',
      symbol: '🌟',
      category: 'ud-ar',
      categoryLabel: 'உதயம் - ஆருடம்',
      title: 'உதயத்திலேயே ஆருடம் (1-ஆம் பாவம் - உடனடி வெற்றி)',
      textEn: 'Aarudam on Udhayam (1st House - Immediate Success)',
      textTa: 'உதயத்திலேயே ஆருடம் (1-ஆம் பாவம் - உடனடி வெற்றி)',
      desc: `உதயமும் ஆருடமும் ${udName} ராசியில் இணைந்துள்ளன. நினைத்த காரியம் எவ்விதத் தடையுமின்றி உடனடியாக நிறைவேறும்.`,
      rationale: `உதயம் & ஆருடம்: ${udName} (1-ஆம் பாவம்).`,
      weight: 3
    });
  } else if (udhayamToAarudamHouses === 2) {
    indicators.push({
      id: 'ud-ar-2',
      type: 'warning',
      symbol: '⚠️',
      category: 'ud-ar',
      categoryLabel: 'உதயம் - ஆருடம்',
      title: 'உதயத்திற்கு 2-ல் ஆருடம் (துவிதுவாதசம் - ஆரம்பத் தடை)',
      textEn: 'Aarudam in 2nd House (2-12 Axis - Initial Delay)',
      textTa: 'உதயத்திற்கு 2-ல் ஆருடம் (துவிதுவாதசம் - ஆரம்பத் தடை)',
      desc: `ஆருடம் உதயத்திற்கு 2-ஆம் வீட்டில் (${arName}) உள்ளது. பண வரவு வாய்ப்பு இருப்பினும் ஆரம்பத் தடைகளும் இழுபறியும் ஏற்படும்.`,
      rationale: `உதயம்: ${udName}, ஆருடம்: ${arName} (2-ஆம் இடம்).`,
      weight: -2
    });
  } else if (udhayamToAarudamHouses === 3 || udhayamToAarudamHouses === 11) {
    indicators.push({
      id: `ud-ar-${udhayamToAarudamHouses}`,
      type: 'positive',
      symbol: '✅',
      category: 'ud-ar',
      categoryLabel: 'உதயம் - ஆருடம்',
      title: `உதயத்திற்கு ${udhayamToAarudamHouses}-ல் ஆருடம் (${udhayamToAarudamHouses === 3 ? 'தைரிய வீரியம்' : 'லாப ஸ்தானம்'} - வெற்றி நிச்சயம்)`,
      textEn: `Aarudam in ${udhayamToAarudamHouses}th House (${udhayamToAarudamHouses === 3 ? 'Courage' : 'Gains'} - High Success)`,
      textTa: `உதயத்திற்கு ${udhayamToAarudamHouses}-ல் ஆருடம் (${udhayamToAarudamHouses === 3 ? 'தைரிய வீரியம்' : 'லாப ஸ்தானம்'} - வெற்றி நிச்சயம்)`,
      desc: `ஆருடம் உதயத்திற்கு ${udhayamToAarudamHouses}-ஆம் வீட்டில் (${arName}) அமைந்துள்ளது. விடாமுயற்சியால் காரியம் முழு வெற்றி பெறும்.`,
      rationale: `உதயம்: ${udName}, ஆருடம்: ${arName} (${udhayamToAarudamHouses}-ஆம் உபசய ஸ்தானம்).`,
      weight: 2
    });
  } else if (udhayamToAarudamHouses === 4 || udhayamToAarudamHouses === 10) {
    indicators.push({
      id: `ud-ar-${udhayamToAarudamHouses}`,
      type: 'positive',
      symbol: '✅',
      category: 'ud-ar',
      categoryLabel: 'உதயம் - ஆருடம்',
      title: `உதயத்திற்கு ${udhayamToAarudamHouses}-ல் ஆருடம் (கேந்திர சுபம் - சாதகமான சூழல்)`,
      textEn: `Aarudam in ${udhayamToAarudamHouses}th House (Kendra - Favorable Support)`,
      textTa: `உதயத்திற்கு ${udhayamToAarudamHouses}-ல் ஆருடம் (கேந்திர சுபம் - சாதகமான சூழல்)`,
      desc: `ஆருடம் கேந்திர ஸ்தானத்தில் அமைந்திருப்பதால் நலம் விளையும்; காரியத்தில் முன்னேற்றம் இருக்கும்.`,
      rationale: `உதயம்: ${udName}, ஆருடம்: ${arName} (${udhayamToAarudamHouses}-ஆம் கேந்திரம்).`,
      weight: 2
    });
  } else if (udhayamToAarudamHouses === 5 || udhayamToAarudamHouses === 9) {
    indicators.push({
      id: `ud-ar-${udhayamToAarudamHouses}`,
      type: 'positive',
      symbol: '🌟',
      category: 'ud-ar',
      categoryLabel: 'உதயம் - ஆருடம்',
      title: `உதயத்திற்கு ${udhayamToAarudamHouses}-ல் ஆருடம் (பூர்வ புண்ணிய திரிகோணம் - அதிர்ஷ்ட வெற்றி)`,
      textEn: `Aarudam in ${udhayamToAarudamHouses}th House (Trikona - Divine Grace & High Fortune)`,
      textTa: `உதயத்திற்கு ${udhayamToAarudamHouses}-ல் ஆருடம் (பூர்வ புண்ணிய திரிகோணம் - அதிர்ஷ்ட வெற்றி)`,
      desc: `ஆருடம் தர்ம திரிகோணத்தில் இருப்பதால் தெய்வ அனுகூலமும் எதிர்பாராத அதிர்ஷ்டமும் கிடைத்து காரியம் இனிதே முடியும்.`,
      rationale: `உதயம்: ${udName}, ஆருடம்: ${arName} (${udhayamToAarudamHouses}-ஆம் திரிகோணம்).`,
      weight: 3
    });
  } else if (udhayamToAarudamHouses === 6 || udhayamToAarudamHouses === 8 || udhayamToAarudamHouses === 12) {
    indicators.push({
      id: `ud-ar-${udhayamToAarudamHouses}`,
      type: 'negative',
      symbol: '❌',
      category: 'ud-ar',
      categoryLabel: 'உதயம் - ஆருடம்',
      title: `உதயத்திற்கு ${udhayamToAarudamHouses}-ல் ஆருடம் (${udhayamToAarudamHouses === 6 ? 'எதிர்ப்பு/கடன்' : udhayamToAarudamHouses === 8 ? 'தடை/அவமானம்' : 'விரயம்'} - மறைவு ஸ்தானம்)`,
      textEn: `Aarudam in ${udhayamToAarudamHouses}th House (Dusthana - Severe Obstacle / Loss)`,
      textTa: `உதயத்திற்கு ${udhayamToAarudamHouses}-ல் ஆருடம் (${udhayamToAarudamHouses === 6 ? 'எதிர்ப்பு/கடன்' : udhayamToAarudamHouses === 8 ? 'தடை/அவமானம்' : 'விரயம்'} - மறைவு ஸ்தானம்)`,
      desc: `ஆருடம் மறைவு ஸ்தானத்தில் சிக்கியுள்ளதால் காரியத்தில் கடும் சோதனைகள் மற்றும் விரயங்கள் நேரலாம்; விழிப்புணர்வு தேவை.`,
      rationale: `உதயம்: ${udName}, ஆருடம்: ${arName} (${udhayamToAarudamHouses}-ஆம் மறைவிடம்).`,
      weight: -3
    });
  } else if (udhayamToAarudamHouses === 7) {
    indicators.push({
      id: 'ud-ar-7',
      type: 'positive',
      symbol: '⚖️',
      category: 'ud-ar',
      categoryLabel: 'உதயம் - ஆருடம்',
      title: 'உதயத்திற்கு 7-ல் ஆருடம் (சமசப்தமம் - இருதரப்பு உடன்படிக்கை)',
      textEn: 'Aarudam in 7th House (Direct Aspect - Balanced Negotiations)',
      textTa: 'உதயத்திற்கு 7-ல் ஆருடம் (சமசப்தமம் - இருதரப்பு உடன்படிக்கை)',
      desc: `ஆருடம் நேரெதிரே இருப்பதால் கூட்டுத் தொழில், திருமணம் மற்றும் பேச்சுவார்த்தைகள் சமரச உடன்படிக்கையுடன் முடியும்.`,
      rationale: `உதயம்: ${udName}, ஆருடம்: ${arName} (7-ஆம் சமசப்தம பார்வை).`,
      weight: 1
    });
  }

  // 2. Kavippu Obstacle Verification
  const kvName = RASIS[kavippuSignIndex].ta;
  if (kavippuSignIndex === udhayamSignIndex) {
    indicators.push({
      id: 'kv-on-ud',
      type: 'negative',
      symbol: '❌',
      category: 'kavippu',
      categoryLabel: 'கவிப்புத் தடை',
      title: 'உதயத்தின் மீதே கவிப்பு (கேட்பவருக்கு முழுத் தடை & மனக்குழப்பம்)',
      textEn: 'Kavippu Directly on Udhayam (Affliction on Querent)',
      textTa: 'உதயத்தின் மீதே கவிப்பு (கேட்பவருக்கு முழுத் தடை & மனக்குழப்பம்)',
      desc: `கவிப்பு உதய ராசியிலேயே (${kvName}) உள்ளதால் திட்டமிட்ட செயல்களில் பெரிய தடை, கண் திருஷ்டி அல்லது ஆபத்து நேரலாம்.`,
      rationale: `கவிப்பு ${kvName} ராசியில் (உதயம் மீது).`,
      weight: -3
    });
  } else if (kavippuSignIndex === aarudamSignIndex) {
    indicators.push({
      id: 'kv-on-ar',
      type: 'negative',
      symbol: '❌',
      category: 'kavippu',
      categoryLabel: 'கவிப்புத் தடை',
      title: 'ஆருடத்தின் மீதே கவிப்பு (காரியத் தோல்வி / ஸ்தம்பிக்கும் நிலை)',
      textEn: 'Kavippu Directly on Aarudam (Affliction on Query Outcome)',
      textTa: 'ஆருடத்தின் மீதே கவிப்பு (காரியத் தோல்வி / ஸ்தம்பிக்கும் நிலை)',
      desc: `கவிப்பு ஆருட ராசியில் (${kvName}) அமர்ந்திருப்பதால் கேட்கப்பட்ட காரியம் கைநழுவலாம்; புதிய முடிவுகளைத் தவிர்க்கவும்.`,
      rationale: `கவிப்பு ${kvName} ராசியில் (ஆருடம் மீது).`,
      weight: -3
    });
  } else {
    indicators.push({
      id: 'kv-free',
      type: 'positive',
      symbol: '✅',
      category: 'kavippu',
      categoryLabel: 'கவிப்புத் தடை',
      title: `உதயம் மற்றும் ஆருடம் கவிப்புத் தடையின்றி விடுபட்டுள்ளன (${kvName}-ல் கவிப்பு)`,
      textEn: `Udhayam & Aarudam Free from Kavippu (Kavippu in ${RASIS[kavippuSignIndex].en})`,
      textTa: `உதயம் மற்றும் ஆருடம் கவிப்புத் தடையின்றி விடுபட்டுள்ளன (${kvName}-ல் கவிப்பு)`,
      desc: 'கவிப்பு முக்கியமான உதயம் மற்றும் ஆருட ராசிகளை பாதிக்கவில்லை. காரியப் பாதையில் முட்டுக்கட்டைகள் இல்லை.',
      rationale: `கவிப்பு: ${kvName} (${RASIS[kavippuSignIndex].en}).`,
      weight: 2
    });
  }

  // 3. Kavippu Trapped Planets (Both Gochara 9 planets and 8 Jama Grahas)
  const gocharaInKv = (rasiGrid[kavippuSignIndex] || []).filter(p => {
    const n = (p.name || '').toLowerCase();
    const t = (p.type || '').toLowerCase();
    const isSpecial = ['lagna', 'udhayam', 'aarudam', 'kavippu'].includes(n) || ['lagna', 'udhayam', 'aarudam', 'kavippu'].includes(t);
    const isSub = p.isSubPlanet || ['yamakandam', 'rahukalam', 'maandi', 'mrityu'].includes(n);
    return !isSpecial && !isSub;
  });

  const jamaInKv = Object.values(jamaPlanetsAssigned || {}).filter(jp => jp && jp.signIndex === kavippuSignIndex);

  const trappedListTa = [
    ...jamaInKv.map(jp => formatJamaPlanetName(jp.key || jp.name, true)),
    ...gocharaInKv.map(p => formatGocharaPlanetName(p.name, true))
  ].join(', ');

  const trappedListEn = [
    ...jamaInKv.map(jp => formatJamaPlanetName(jp.key || jp.name, false)),
    ...gocharaInKv.map(p => formatGocharaPlanetName(p.name, false))
  ].join(', ');

  if (trappedListTa.length > 0) {
    indicators.push({
      id: 'kv-trapped',
      type: 'negative',
      symbol: '❌',
      category: 'kavippu',
      categoryLabel: 'கவிப்புத் தடை',
      title: `கவிப்பில் கிரகங்கள் சேர்க்கை: ${trappedListTa}`,
      textEn: `Planets Trapped in Kavippu: ${trappedListEn}`,
      textTa: `கவிப்பில் கிரகங்கள் சேர்க்கை: ${trappedListTa}`,
      desc: `கவிப்பு இருக்கும் ${kvName} ராசியில் உள்ள கிரகங்கள் (${trappedListTa}) சார்ந்த காரகங்களில் இழப்பு அல்லது ஏமாற்றம் வரலாம்.`,
      rationale: `கவிப்பு ராசியில் கிரகங்கள்: ${trappedListTa}.`,
      weight: -2
    });
  }

  // 4. Udhaya Lord Strength (கோட்சார உதயாதிபதி)
  const udhayaLord = RASIS[udhayamSignIndex].lord;
  const udLordKoTa = formatGocharaPlanetName(udhayaLord, true);
  const udLordKoEn = formatGocharaPlanetName(udhayaLord, false);

  let udLordPlanetData = null;
  for (let s = 0; s < 12; s++) {
    const match = (rasiGrid[s] || []).find(p => (p.name || '').toLowerCase() === udhayaLord.toLowerCase());
    if (match) {
      udLordPlanetData = { ...match, signIndex: s };
      break;
    }
  }

  if (udLordPlanetData) {
    const sIdx = udLordPlanetData.signIndex;
    const isExalted = PLANET_EXALTATION[udhayaLord] === sIdx;
    const isOwnHouse = (PLANET_OWN_HOUSES[udhayaLord] || []).includes(sIdx);
    const isDebilitated = PLANET_DEBILITATION[udhayaLord] === sIdx;
    const isInKavippu = sIdx === kavippuSignIndex;
    const bhavaFromUd = ((sIdx - udhayamSignIndex + 12) % 12) + 1;
    const isInDusthana = bhavaFromUd === 6 || bhavaFromUd === 8 || bhavaFromUd === 12;

    if (isInKavippu) {
      indicators.push({
        id: 'ud-lord-kavippu',
        type: 'negative',
        symbol: '❌',
        category: 'lord',
        categoryLabel: 'உதய அதிபதி',
        title: `உதயாதிபதி (${udLordKoTa}) கவிப்பில் சிக்கியுள்ளார்`,
        textEn: `Udhaya Lord (${udLordKoEn}) Trapped in Kavippu`,
        textTa: `உதயாதிபதி (${udLordKoTa}) கவிப்பில் சிக்கியுள்ளார்`,
        desc: 'உதயாதிபதி கவிப்பில் இருப்பதால் கேட்பவருக்கு ஆற்றல் குறைவு, உடல்நலக் கோளாறு அல்லது செயல்திறன் முடக்கம் உண்டாகலாம்.',
        rationale: `உதயாதிபதி ${udLordKoTa} கவிப்பு நின்ற ${kvName} ராசியில்.`,
        weight: -3
      });
    } else if (isDebilitated) {
      indicators.push({
        id: 'ud-lord-debilitated',
        type: 'negative',
        symbol: '❌',
        category: 'lord',
        categoryLabel: 'உதய அதிபதி',
        title: `உதயாதிபதி (${udLordKoTa}) ${RASIS[sIdx].ta}-ல் நீசமடைந்துள்ளார்`,
        textEn: `Udhaya Lord (${udLordKoEn}) is Debilitated in ${RASIS[sIdx].en}`,
        textTa: `உதயாதிபதி (${udLordKoTa}) ${RASIS[sIdx].ta}-ல் நீசமடைந்துள்ளார்`,
        desc: 'உதயாதிபதி நீச பலவீனமடைந்திருப்பதால் காரியத்தை முன்னின்று நடத்தும் வல்லமை குறையும்; மற்றவர்களின் உதவி தேவைப்படும்.',
        rationale: `உதயாதிபதி ${udLordKoTa} நீச ராசியில் (${RASIS[sIdx].ta}).`,
        weight: -2
      });
    } else if (isInDusthana) {
      indicators.push({
        id: 'ud-lord-dusthana',
        type: 'warning',
        symbol: '⚠️',
        category: 'lord',
        categoryLabel: 'உதய அதிபதி',
        title: `உதயாதிபதி (${udLordKoTa}) ${bhavaFromUd}-ஆம் மறைவிடத்தில் உள்ளார்`,
        textEn: `Udhaya Lord (${udLordKoEn}) in ${bhavaFromUd}th House (Dusthana)`,
        textTa: `உதயாதிபதி (${udLordKoTa}) ${bhavaFromUd}-ஆம் மறைவிடத்தில் உள்ளார்`,
        desc: 'உதயாதிபதி மறைவு ஸ்தானத்தில் இருப்பதால் அலைச்சலும் தேவையற்ற செலவுகளும் நேரலாம்.',
        rationale: `உதயாதிபதி ${udLordKoTa} உதயத்திற்கு ${bhavaFromUd}-ல் (${RASIS[sIdx].ta}).`,
        weight: -1
      });
    } else if (isExalted || isOwnHouse) {
      indicators.push({
        id: 'ud-lord-strong',
        type: 'positive',
        symbol: '🌟',
        category: 'lord',
        categoryLabel: 'உதய அதிபதி',
        title: `உதயாதிபதி (${udLordKoTa}) ${isExalted ? 'உச்ச' : 'ஆட்சி'} பலத்துடன் நல்ல வலிமையுடன் உள்ளார்`,
        textEn: `Udhaya Lord (${udLordKoEn}) is Highly Dignified (${isExalted ? 'Exalted' : 'Own Sign'})`,
        textTa: `உதயாதிபதி (${udLordKoTa}) ${isExalted ? 'உச்ச' : 'ஆட்சி'} பலத்துடன் நல்ல வலிமையுடன் உள்ளார்`,
        desc: 'உதயாதிபதி உச்சம்/ஆட்சி பெற்று முழு பலத்துடன் இருப்பதால் கேட்பவரின் முயற்சி வெல்லும்; செல்வாக்கு கூடும்.',
        rationale: `உதயாதிபதி ${udLordKoTa} ${isExalted ? 'உச்சம்' : 'ஆட்சி'} (${RASIS[sIdx].ta}).`,
        weight: 3
      });
    } else {
      indicators.push({
        id: 'ud-lord-normal',
        type: 'positive',
        symbol: '✅',
        category: 'lord',
        categoryLabel: 'உதய அதிபதி',
        title: `உதயாதிபதி (${udLordKoTa}) நல்ல நிலையில் உள்ளார்`,
        textEn: `Udhaya Lord (${udLordKoEn}) in Stable Position`,
        textTa: `உதயாதிபதி (${udLordKoTa}) நல்ல நிலையில் உள்ளார்`,
        desc: 'உதயாதிபதி எவ்விதக் கடுமையான தோஷமுமின்றி இயல்பான சுப பலத்துடன் அமர்ந்துள்ளார்.',
        rationale: `உதயாதிபதி ${udLordKoTa} ${RASIS[sIdx].ta} ராசியில்.`,
        weight: 1
      });
    }
  }

  // 5. 7th House Lord (கோட்சார 7-ஆம் அதிபதி)
  const seventhSignIdx = (udhayamSignIndex + 6) % 12;
  const seventhLord = RASIS[seventhSignIdx].lord;
  const seventhLordKoTa = formatGocharaPlanetName(seventhLord, true);
  const seventhLordKoEn = formatGocharaPlanetName(seventhLord, false);

  let seventhLordPlanetData = null;
  for (let s = 0; s < 12; s++) {
    const match = (rasiGrid[s] || []).find(p => (p.name || '').toLowerCase() === seventhLord.toLowerCase());
    if (match) {
      seventhLordPlanetData = { ...match, signIndex: s };
      break;
    }
  }

  if (seventhLordPlanetData) {
    const sIdx = seventhLordPlanetData.signIndex;
    const isDeb = PLANET_DEBILITATION[seventhLord] === sIdx;
    const isKv = sIdx === kavippuSignIndex;
    if (isKv) {
      indicators.push({
        id: 'seventh-lord-kavippu',
        type: 'negative',
        symbol: '❌',
        category: 'lord',
        categoryLabel: '7-ஆம் அதிபதி',
        title: `7-ஆம் அதிபதி (${seventhLordKoTa}) கவிப்பில் சிக்கியுள்ளார்`,
        textEn: `7th Lord (${seventhLordKoEn}) Trapped in Kavippu`,
        textTa: `7-ஆம் அதிபதி (${seventhLordKoTa}) கவிப்பில் சிக்கியுள்ளார்`,
        desc: 'எதிர் தரப்பினர் ஒத்துழைக்க மாட்டார்கள் அல்லது ஏமாற்றம் தரலாம். சமரசப் பேச்சுவார்த்தைகளைத் தவிர்க்கவும்.',
        rationale: `7-ஆம் அதிபதி ${seventhLordKoTa} கவிப்பில்.`,
        weight: -2
      });
    } else if (isDeb) {
      indicators.push({
        id: 'seventh-lord-deb',
        type: 'warning',
        symbol: '⚠️',
        category: 'lord',
        categoryLabel: '7-ஆம் அதிபதி',
        title: `7-ஆம் அதிபதி (${seventhLordKoTa}) நீசமடைந்துள்ளார்`,
        textEn: `7th Lord (${seventhLordKoEn}) Debilitated`,
        textTa: `7-ஆம் அதிபதி (${seventhLordKoTa}) நீசமடைந்துள்ளார்`,
        desc: 'கூட்டாளிகள் அல்லது வாடிக்கையாளர்கள் பலவீனமாக இருப்பார்கள்; உடன்படிக்கைகளில் கூடுதல் கவனம் தேவை.',
        rationale: `7-ஆம் அதிபதி ${seventhLordKoTa} நீச ராசியில் (${RASIS[sIdx].ta}).`,
        weight: -1
      });
    } else {
      indicators.push({
        id: 'seventh-lord-good',
        type: 'positive',
        symbol: '✅',
        category: 'lord',
        categoryLabel: '7-ஆம் அதிபதி',
        title: `7-ஆம் அதிபதி (${seventhLordKoTa}) நல்ல நிலையில் உள்ளார்`,
        textEn: `7th Lord (${seventhLordKoEn}) in Favorable Dignity`,
        textTa: `7-ஆம் அதிபதி (${seventhLordKoTa}) நல்ல நிலையில் உள்ளார்`,
        desc: 'எதிர்தரப்பு மற்றும் கூட்டாளிகள் ஆதரவாக இருப்பார்கள்; ஒப்பந்தங்கள் சுபமாக முடியும்.',
        rationale: `7-ஆம் அதிபதி ${seventhLordKoTa} ${RASIS[sIdx].ta} ராசியில்.`,
        weight: 1
      });
    }
  }

  // 6. Sub-Planets (Yamakandam, Maandi, Rahu Kalam)
  const ykSign = subPlanets?.yamakandam?.rasiIndex;
  const mdSign = subPlanets?.maandi?.rasiIndex;
  const ykInUdOrAr = ykSign === udhayamSignIndex || ykSign === aarudamSignIndex;
  const mdInUdOrAr = mdSign === udhayamSignIndex || mdSign === aarudamSignIndex;

  if (ykInUdOrAr) {
    indicators.push({
      id: 'sub-yamakandam',
      type: 'negative',
      symbol: '❌',
      category: 'upagraha',
      categoryLabel: 'உபகிரகம்',
      title: `எமகண்டம் ${ykSign === udhayamSignIndex ? 'உதயத்தில்' : 'ஆருடத்தில்'} நிற்கிறது (ஆபத்து/விரயம்)`,
      textEn: `Yamakandam in ${ykSign === udhayamSignIndex ? 'Udhayam' : 'Aarudam'} (Caution)`,
      textTa: `எமகண்டம் ${ykSign === udhayamSignIndex ? 'உதயத்தில்' : 'ஆருடத்தில்'} நிற்கிறது (ஆபத்து/விரயம்)`,
      desc: 'எமகண்டக் காலத்தில் முக்கிய பணிகளைத் தொடங்க வேண்டாம்; நிதி மற்றும் பயண விவகாரங்களில் கவனம் தேவை.',
      rationale: `எமகண்டம் ${ykSign === udhayamSignIndex ? udName : arName} ராசியில்.`,
      weight: -2
    });
  }

  if (mdInUdOrAr) {
    indicators.push({
      id: 'sub-maandi',
      type: 'negative',
      symbol: '❌',
      category: 'upagraha',
      categoryLabel: 'உபகிரகம்',
      title: `மாந்தி ${mdSign === udhayamSignIndex ? 'உதயத்தில்' : 'ஆருடத்தில்'} நிற்கிறது (தாமதம் & மந்தம்)`,
      textEn: `Maandi in ${mdSign === udhayamSignIndex ? 'Udhayam' : 'Aarudam'} (Affliction)`,
      textTa: `மாந்தி ${mdSign === udhayamSignIndex ? 'உதயத்தில்' : 'ஆருடத்தில்'} நிற்கிறது (தாமதம் & மந்தம்)`,
      desc: 'மாந்தியின் சேர்க்கையால் காரியத்தில் மந்தம், வீண் அலைச்சல் மற்றும் மன உளைச்சல் உண்டாகலாம்.',
      rationale: `மாந்தி ${mdSign === udhayamSignIndex ? udName : arName} ராசியில்.`,
      weight: -2
    });
  }

  if (!ykInUdOrAr && !mdInUdOrAr) {
    indicators.push({
      id: 'sub-clean',
      type: 'positive',
      symbol: '✅',
      category: 'upagraha',
      categoryLabel: 'உபகிரகம்',
      title: 'உதயம் மற்றும் ஆருடம் எமகண்டம், மாந்தி தாக்கமின்றி சுத்தமாக உள்ளன',
      textEn: 'Udhayam & Aarudam Free of Malefic Sub-Planets',
      textTa: 'உதயம் மற்றும் ஆருடம் எமகண்டம், மாந்தி தாக்கமின்றி சுத்தமாக உள்ளன',
      desc: 'எமகண்டம் மற்றும் மாந்தி உபகிரகங்களின் நேரடி தாக்கம் இல்லாததால் காரியப் பாதை தெளிவாக உள்ளது.',
      rationale: 'உபகிரக தோஷங்கள் இல்லை.',
      weight: 2
    });
  }

  // 7. Gowri Auspicious Period
  if (centerInfo?.gowri) {
    const isGowriAuspicious = centerInfo.gowri.isAuspicious;
    let gowriKey = centerInfo.gowri.key;
    if (!gowriKey && centerInfo.gowri.value) {
      const vClean = String(centerInfo.gowri.value).toLowerCase().trim();
      const found = Object.keys(GOWRI_METADATA).find(k =>
        k.toLowerCase() === vClean || (GOWRI_METADATA[k].ta && GOWRI_METADATA[k].ta.toLowerCase() === vClean)
      );
      if (found) gowriKey = found;
    }
    const meta = (gowriKey && GOWRI_METADATA[gowriKey]) ? GOWRI_METADATA[gowriKey] : GOWRI_METADATA.Dhanam;
    const gowriNameTa = meta?.ta || centerInfo.gowri.value || 'தனம்';
    const gowriNameEn = meta?.en || gowriKey || centerInfo.gowri.value || 'Dhanam';
    const isTa = lang === 'ta';
    const gowriName = isTa ? gowriNameTa : gowriNameEn;

    indicators.push({
      id: 'timing-gowri',
      type: isGowriAuspicious ? 'positive' : 'warning',
      symbol: isGowriAuspicious ? '✅' : '⚠️',
      category: 'timing',
      categoryLabel: isTa ? 'சுப வேளை' : 'Auspicious Time',
      title: isTa
        ? `கௌரி ${isGowriAuspicious ? 'சுப வேளை' : 'அசுப வேளை'} (${gowriNameTa})`
        : `Gowri ${isGowriAuspicious ? 'Auspicious' : 'Inauspicious'} Period (${gowriNameEn})`,
      textEn: `Gowri ${isGowriAuspicious ? 'Auspicious' : 'Inauspicious'} Period (${gowriNameEn})`,
      textTa: `கௌரி ${isGowriAuspicious ? 'சுப வேளை' : 'அசுப வேளை'} (${gowriNameTa})`,
      desc: isTa
        ? (isGowriAuspicious
            ? `தற்போதைய கௌரி வேளை (${gowriNameTa}) காரிய பேச்சுவார்த்தைகளுக்கும் புதிய தொடக்கங்களுக்கும் சாதகமான நேரமாகும்.`
            : `தற்போதைய கௌரி வேளை (${gowriNameTa}) சாதகமற்றது. முக்கிய ஒப்பந்தங்களை அடுத்த சுப வேளைக்கு ஒத்திவைப்பது நலம்.`)
        : (isGowriAuspicious
            ? `Current Gowri period (${gowriNameEn}) is highly auspicious for beginning negotiations and ventures.`
            : `Current Gowri period (${gowriNameEn}) is inauspicious. Defer crucial agreements until a favorable period.`),
      descEn: isGowriAuspicious
        ? `Current Gowri period (${gowriNameEn}) is highly auspicious for beginning negotiations and ventures.`
        : `Current Gowri period (${gowriNameEn}) is inauspicious. Defer crucial agreements until a favorable period.`,
      descTa: isGowriAuspicious
        ? `தற்போதைய கௌரி வேளை (${gowriNameTa}) காரிய பேச்சுவார்த்தைகளுக்கும் புதிய தொடக்கங்களுக்கும் சாதகமான நேரமாகும்.`
        : `தற்போதைய கௌரி வேளை (${gowriNameTa}) சாதகமற்றது. முக்கிய ஒப்பந்தங்களை அடுத்த சுப வேளைக்கு ஒத்திவைப்பது நலம்.`,
      rationale: isTa ? `கௌரி பஞ்சாங்கம்: ${gowriNameTa}.` : `Gowri period: ${gowriNameEn}.`,
      rationaleEn: `Gowri period: ${gowriNameEn}.`,
      rationaleTa: `கௌரி பஞ்சாங்கம்: ${gowriNameTa}.`,
      weight: isGowriAuspicious ? 1 : -1
    });
  }

  return {
    success: true,
    metadata: {
      date,
      time: formattedTimeWithSec,
      placeName,
      latitude,
      longitude,
      ayanamsa,
      displayDateStr: `${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}-${year}`,
      displayDateTimeStr: `${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}-${year} · ${formattedTimeWithSec}`
    },
    jamam: (() => {
      const effectiveDayInfo = DAY_LORDS.find(d => d.dayIndex === outerJamaResult.effectiveDayOfWeek) || DAY_LORDS[6];
      return {
        number: jamamNumber,
        effectiveDayOfWeek: outerJamaResult.effectiveDayOfWeek,
        isDayTime: outerJamaResult.isDay,
        periodName: outerJamaResult.isDay ? 'Day Jamam' : 'Night Jamam',
        periodNameTa: outerJamaResult.isDay ? 'பகல் ஜாமம்' : 'இரவு ஜாமம்',
        titleEn: `${effectiveDayInfo.dayEn} Jamam #${jamamNumber}`,
        titleTa: `${effectiveDayInfo.dayTa} ஜாமம் #${jamamNumber}`,
        titleHi: `${effectiveDayInfo.dayHi} जामम #${jamamNumber}`,
        titleTe: `${effectiveDayInfo.dayTe} జామం #${jamamNumber}`,
        titleKn: `${effectiveDayInfo.dayKn} ಜಾಮಂ #${jamamNumber}`,
        titleMl: `${effectiveDayInfo.dayMl} ജാമം #${jamamNumber}`,
        startTime: outerJamaResult.startTimeFormatted,
        endTime: outerJamaResult.endTimeFormatted,
        durationMinutes: 90,
        dayLord: outerJamaResult.dayLord.nameEn,
        dayLordTa: outerJamaResult.dayLord.nameTa,
        activeJamamLord: activeJamamLord.nameEn,
        activeJamamLordTa: activeJamamLord.nameTa
      };
    })(),
    sunTimes,
    pillars: {
      udhayam: {
        signIndex: udhayamSignIndex,
        rasi: RASIS[udhayamSignIndex],
        degreeInRasi: udhayamDegreeInRasi,
        formattedDegree: formatDMS(udhayamDegreeInRasi),
        fullDegreeFormatted: formatDMS(udhayamDegreeInRasi),
        star: udhayamStar
      },
      aarudam: {
        signIndex: aarudamSignIndex,
        rasi: RASIS[aarudamSignIndex],
        degreeInRasi: aarudamDegreeInRasi,
        formattedDegree: formatDMS(aarudamDegreeInRasi),
        fullDegreeFormatted: formatDMS(aarudamDegreeInRasi),
        star: aarudamStar
      },
      kavippu: {
        signIndex: kavippuSignIndex,
        rasi: RASIS[kavippuSignIndex],
        degreeInRasi: kavippuDegreeInRasi,
        formattedDegree: formatDMS(kavippuDegreeInRasi),
        fullDegreeFormatted: formatDMS(kavippuDegreeInRasi),
        star: kavippuStar,
        veedhiRasiIndex,
        veedhiName,
        veedhiNameTa,
        distanceFromAarudam: distanceArToVeedhi
      },
      udhayamToAarudamHouses,
      aarudamToUdhayamHouses
    },
    outerBoxes,
    jamaPlanets: jamaPlanetsAssigned,
    lagnaRasiIndex: lagnaData.rasiIndex ?? 6,
    lagna: lagnaData,
    subPlanets,
    centerInfo,
    panchangam: centerInfo,
    rasiGrid,
    eventTiming: {
      jamaMoonSign: RASIS[jamaMoonSign],
      udhayamSign: RASIS[udhayamSignIndex],
      distanceSigns: signsMoonToUdhayam,
      moonRays: JAMAKKOL_PLANETARY_RAYS.Moon.rays,
      totalUnits: eventTimingMultiplier,
      immediate: {
        time: immediateDate.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
        textEn: `${eventTimingMultiplier} minutes from query moment`,
        textTa: `${eventTimingMultiplier} நிமிடங்கள் (இன்றே உடனடி நிகழ்வு)`
      },
      short: {
        time: shortDate.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
        textEn: `${Math.round(eventTimingMultiplier / 10)} hours, 1 minute`,
        textTa: `${Math.round(eventTimingMultiplier / 10)} மணி நேரம் (அதி குறுகிய காலம்)`
      },
      medium: {
        time: mediumDate.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' }),
        textEn: `${mediumDays} days from query`,
        textTa: `${mediumDays} நாட்கள் (குறுகிய காலம்)`
      },
      long: {
        time: longDate.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' }),
        textEn: `${longMonths} months from query`,
        textTa: `${longMonths} மாதங்கள் (நீண்ட காலம்)`
      }
    },
    indicators,
    keyNotes: calculateJamakkolKeyNotes({
      pillars: {
        udhayam: { signIndex: udhayamSignIndex, degreeInRasi: udhayamDegreeInRasi },
        aarudam: { signIndex: aarudamSignIndex, degreeInRasi: aarudamDegreeInRasi },
        kavippu: { signIndex: kavippuSignIndex, degreeInRasi: kavippuDegreeInRasi }
      },
      rasiGrid,
      jamaPlanets: jamaPlanetsAssigned
    }, 'ta'),
    keyNotesTa: calculateJamakkolKeyNotes({
      pillars: {
        udhayam: { signIndex: udhayamSignIndex, degreeInRasi: udhayamDegreeInRasi },
        aarudam: { signIndex: aarudamSignIndex, degreeInRasi: aarudamDegreeInRasi },
        kavippu: { signIndex: kavippuSignIndex, degreeInRasi: kavippuDegreeInRasi }
      },
      rasiGrid,
      jamaPlanets: jamaPlanetsAssigned
    }, 'ta'),
    keyNotesEn: calculateJamakkolKeyNotes({
      pillars: {
        udhayam: { signIndex: udhayamSignIndex, degreeInRasi: udhayamDegreeInRasi },
        aarudam: { signIndex: aarudamSignIndex, degreeInRasi: aarudamDegreeInRasi },
        kavippu: { signIndex: kavippuSignIndex, degreeInRasi: kavippuDegreeInRasi }
      },
      rasiGrid,
      jamaPlanets: jamaPlanetsAssigned
    }, 'en'),
    masterData: JAMAKKOL_PRASANNAM_MASTER_DATA
  };
}

export default {
  calculateJamakkolPrasannam,
  calculateJamakkolKeyNotes,
  calculateJamakkolCenterInfo,
  calculateSunriseSunset,
  formatSunTime12Hour,
  calculateHora,
  calculateGowri,
  formatGeoDMS,
  formatDMS,
  formatDegShort,
  formatSubPlanetDeg,
  JAMAKKOL_SUB_PLANETS_RULES,
  JAMA_SIGNS_ORDER,
  JAMA_GRAHAS_SEQUENCE,
  DAY_LORDS,
  NAKSHATRA_LORDS,
  KARANA_LORDS,
  YOGA_LORDS,
  getLocalizedPlanetCode,
  RASIS,
  PANCHANGAM_LABELS_6LANG
};
