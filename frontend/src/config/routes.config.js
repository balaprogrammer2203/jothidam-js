/**
 * Centralized Application Routes Registry & SEO URL Mapping
 * Single source of truth for all navigation, breadcrumbs, canonical SEO URLs, and redirects.
 */

export const ROUTES = {
  // 1. Birth Chart Calculator (Home)
  HOME: '/',
  HOROSCOPE: {
    CALCULATOR: '/',
    SAVED: '/my-account',
    VIEW_ANALYZE: '/horoscope-view-analyze/:id',
    viewAnalyzePath: (id) => (id ? `/horoscope-view-analyze/${id}` : '/my-account'),
    SAVED_DETAIL: '/horoscope-view-analyze/:id',
    savedDetailPath: (id) => (id ? `/horoscope-view-analyze/${id}` : '/my-account')
  },

  // 2. Horary Prasannam Astrology
  PRASANNAM: {
    KADIKARA: '/prasannam/kadikara-clock',
    JAMAKKOL: '/prasannam/jamakol'
  },

  // 3. Zodiac Signs & Planetary Ephemeris
  ZODIAC: {
    RASIS: '/zodiac/rasis',
    NAKSHATRAS: '/zodiac/nakshatras',
    NAKSHATRA_PADAS: '/zodiac/nakshatra-padas',
    PLANETS: '/zodiac/navagraha-planets',
    PLANET_DIGNITIES: '/zodiac/planet-dignities',
    KALACHAKRAM: '/zodiac/kalachakram-360',
    PUSHKARA_NAVAMSA: '/pushkara-navamsam-padam-list',
    THARA_PALAN: '/thara-palan'
  },

  // 4. Krishnamurti Paddhati (KP) Astrology
  KP_ASTROLOGY: {
    HORARY: '/kp-astrology/horary-1-249'
  },

  // 5. Vedic Panchangam Almanac
  PANCHANGAM: {
    DAILY: '/daily-panchangam',
    TITHIS: '/panchangam/tithis',
    YOGAS: '/panchangam/yogas',
    KARANAS: '/panchangam/karanas',
    TAMIL_CALENDAR: '/panchangam/tamil-calendar'
  },

  // 6. User Authentication & Member Portal
  AUTH: {
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password'
  },
  ACCOUNT: '/my-account',

  // 7. General & Informational Pages
  ABOUT: '/about',

  // 8. Administration & System Management
  ADMIN: {
    LOGIN: '/admin/login',
    DASHBOARD: '/admin',
    TABLE: '/admin/:table',
    tablePath: (table) => `/admin/${table}`
  }
};

/**
 * Backward compatibility redirect mapping:
 * Maps previous flat URLs to the new SEO-rich hierarchical routes.
 */
export const LEGACY_ROUTE_REDIRECTS = [
  { from: '/saved', to: ROUTES.ACCOUNT },
  { from: '/saved-horoscopes', to: ROUTES.ACCOUNT },
  { from: '/saved-profiles', to: ROUTES.ACCOUNT },
  { from: '/kadikara-prasannam', to: ROUTES.PRASANNAM.KADIKARA },
  { from: '/jamakol', to: ROUTES.PRASANNAM.JAMAKKOL },
  { from: '/jamakkol', to: ROUTES.PRASANNAM.JAMAKKOL },
  { from: '/jamakol-prasannam', to: ROUTES.PRASANNAM.JAMAKKOL },
  { from: '/jamakkol-prasannam', to: ROUTES.PRASANNAM.JAMAKKOL },
  { from: '/rasis', to: ROUTES.ZODIAC.RASIS },
  { from: '/nakshatras', to: ROUTES.ZODIAC.NAKSHATRAS },
  { from: '/nakshatra-padas', to: ROUTES.ZODIAC.NAKSHATRA_PADAS },
  { from: '/planets', to: ROUTES.ZODIAC.PLANETS },
  { from: '/planet-dignities', to: ROUTES.ZODIAC.PLANET_DIGNITIES },
  { from: '/dignities', to: ROUTES.ZODIAC.PLANET_DIGNITIES },
  { from: '/kalachakram', to: ROUTES.ZODIAC.KALACHAKRAM },
  { from: '/pushkara-navamsam', to: '/pushkara-navamsam-padam-list' },
  { from: '/pushkara-navamsa', to: '/pushkara-navamsam-padam-list' },
  { from: '/pushkara-navamsa-padam-list', to: '/pushkara-navamsam-padam-list' },
  { from: '/zodiac/pushkara-navamsam-padam-list', to: '/pushkara-navamsam-padam-list' },
  { from: '/zodiac/thara-palan', to: '/thara-palan' },
  { from: '/thara-palan-list', to: '/thara-palan' },
  { from: '/tara-balam', to: '/thara-palan' },
  { from: '/navatara', to: '/thara-palan' },
  { from: '/navatara-chakra', to: '/thara-palan' },
  { from: '/kp-horary', to: ROUTES.KP_ASTROLOGY.HORARY },
  { from: '/tithis', to: ROUTES.PANCHANGAM.TITHIS },
  { from: '/yogas', to: ROUTES.PANCHANGAM.YOGAS },
  { from: '/karanas', to: ROUTES.PANCHANGAM.KARANAS },
  { from: '/tamil-calendar', to: ROUTES.PANCHANGAM.TAMIL_CALENDAR },
  { from: '/panchangam/daily', to: ROUTES.PANCHANGAM.DAILY },
  { from: '/panchangam/daily-panchangam', to: ROUTES.PANCHANGAM.DAILY },
  { from: '/panchangam', to: ROUTES.PANCHANGAM.DAILY },
  { from: '/account', to: ROUTES.ACCOUNT },
  { from: '/signin', to: ROUTES.AUTH.LOGIN },
  { from: '/signup', to: ROUTES.AUTH.LOGIN },
  { from: '/about-us', to: ROUTES.ABOUT }
];

export default ROUTES;
