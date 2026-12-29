/**
 * Jothidam Portal Mega Menu Navigation Configuration
 * Multilingual Main Categories & Multi-Column Subcategories with SEO-Optimized URLs
 */

import { ROUTES } from './routes.config';

export const PORTAL_NAVIGATION_TREE = [
  {
    id: 'horoscopes',
    key: 'horoscopes',
    title: {
      en: 'Horoscope',
      ta: 'ஜாதகம்',
      hi: 'कुंडली',
      te: 'జాతకం',
      kn: 'ಜಾತಕ',
      ml: 'ജാതകം'
    },
    icon: '🕉️',
    hasDropdown: true,
    columns: [
      {
        heading: { en: 'Horoscope Services', ta: 'ஜாதகக் கணிப்புகள்' },
        items: [
          {
            id: 'birth-chart',
            title: { en: 'Birth Chart Calculator (Kundli)', ta: 'ஜாதகக் கணிப்பு (D1 & D9)' },
            desc: { en: 'Precision birth chart with Navamsa', ta: 'ராசி மற்றும் நவாம்ச கட்டங்கள்' },
            path: ROUTES.HOME,
            badge: 'Popular',
            icon: '📄'
          },
          {
            id: 'saved-profiles',
            title: { en: 'My Saved Charts', ta: 'சேமித்த ஜாதகங்கள்' },
            desc: { en: 'View and analyze saved kundli & prasannam charts', ta: 'கணக்கில் சேமித்த ஜாதகம் மற்றும் பிரசன்னங்கள்' },
            path: ROUTES.ACCOUNT,
            badge: 'Account',
            icon: '⭐'
          },
          {
            id: 'menu-kadikara-prasannam',
            title: { en: 'Kadikara Prasannam (Clock)', ta: 'கடிகார பிரசன்னம்' },
            desc: { en: 'Instant clock time horary with South Indian chart', ta: 'தென்னிந்திய ராசி சக்கரத்துடன் கூடிய பிரசன்னம்' },
            path: ROUTES.PRASANNAM.KADIKARA,
            badge: 'Clock',
            icon: '🕰️'
          },
          {
            id: 'menu-jamakol-prasannam',
            title: { en: 'Jamakol Prasannam (Aarudam)', ta: 'ஜாமக்கோள் பிரசன்னம்' },
            desc: { en: 'Udhayam, Aarudam, Kavippu with South Indian Chart', ta: 'உதயம், ஆரூடம், கவிப்பு மற்றும் 8 ஜாம கிரகங்கள்' },
            path: ROUTES.PRASANNAM.JAMAKKOL,
            badge: 'New',
            icon: '🧭'
          }
        ]
      }
    ]
  },
  {
    id: 'prasannam',
    key: 'prasannam',
    title: {
      en: 'Prasannam',
      ta: 'பிரசன்னம்',
      hi: 'प्रश्न ज्योतिष',
      te: 'ప్రశ్న శాస్త్రం',
      kn: 'ಪ್ರಶ್ನ ಜ್ಯೋತಿಷ್ಯ',
      ml: 'പ്രശ്നം'
    },
    icon: '🕰️',
    hasDropdown: true,
    columns: [
      {
        heading: { en: 'Horary Astrology', ta: 'பிரசன்ன ஜோதிடம்' },
        items: [
          {
            id: 'kadikara-prasannam',
            title: {
              en: 'Kadikara Prasannam (Clock Horary)',
              ta: 'கடிகார பிரசன்னம்',
              hi: 'घड़ी प्रश्न कुंडली',
              te: 'గడియార ప్రశ్న శాస్త్రం',
              kn: 'ಗಡಿಯಾರ ಪ್ರಶ್ನ ಜ್ಯೋತಿಷ್ಯ',
              ml: 'ഘടികാര പ്രശ്നം'
            },
            desc: {
              en: 'Instant clock time horary with South Indian chart',
              ta: 'மணி & நிமிடம் வைத்து காரிய வெற்றி அறியும் பிரசன்னம்',
              hi: 'समय और मिनट से त्वरित प्रश्न फल',
              te: 'గంట మరియు నిమిషాల ఆధారంగా ప్రశ్న ఫలితం',
              kn: 'ಘಂಟೆ ಮತ್ತು ನಿಮಿಷಗಳಿಂದ ಫಲಿತಾಂಶ',
              ml: 'മണിയും മിനിറ്റും ഉപയോഗിച്ചുള്ള പ്രശ്ന ഫലം'
            },
            path: ROUTES.PRASANNAM.KADIKARA,
            badge: 'Clock',
            icon: '🕰️'
          },
          {
            id: 'jamakol-prasannam',
            title: {
              en: 'Jamakol Prasannam (Aarudam)',
              ta: 'ஜாமக்கோள் பிரசன்னம்',
              hi: 'जामाकोल प्रश्न कुंडली',
              te: 'జామకోల్ ప్రశ్న శాస్త్రం',
              kn: 'ಜಾಮಕೋಲ್ ಪ್ರಶ್ನ ಜ್ಯೋತಿಷ್ಯ',
              ml: 'ജാമക്കോൾ പ്രശ്നം'
            },
            desc: {
              en: 'Instant Udhayam, Aarudam, Kavippu & 8 Outer Jama Grahas',
              ta: 'உதயம், ஆரூடம், கவிப்பு மற்றும் 8 ஜாம கிரகங்களுடன் கூடிய துல்லிய பிரசன்னம்',
              hi: 'उदय, आरूढ़, कविप्पु और 8 जामा ग्रहों से सटीक प्रश्न फल',
              te: 'ఉదయం, ఆరూఢం, కవిప్పు మరియు 8 జామా గ్రహాలతో ఖచ్చితమైన ప్రశ్న ఫలం',
              kn: 'ಉದಯ, ಆರೂಢ, ಕವಿಪ್ಪು ಮತ್ತು 8 ಜಾಮಾ ಗ್ರಹಗಳೊಂದಿಗೆ ಫಲಿತಾಂಶ',
              ml: 'ഉദയം, ആരൂഢം, കവിപ്പു, 8 ജാമ ഗ്രഹങ്ങൾ എന്നിവയോടുകൂടിയ കൃത്യമായ ഫലം'
            },
            path: ROUTES.PRASANNAM.JAMAKKOL,
            badge: 'New',
            icon: '🧭'
          }
        ]
      }
    ]
  },
  {
    id: 'zodiac_grahas',
    key: 'zodiacGrahas',
    title: {
      en: 'Zodiac & Planets',
      ta: 'ராசிகள் & கிரகங்கள்',
      hi: 'राशि & ग्रह',
      te: 'రాశులు & గ్రహాలు',
      kn: 'ರಾಶಿ & ಗ್ರಹ',
      ml: 'രാശി & ഗ്രഹം'
    },
    icon: '🪐',
    hasDropdown: true,
    columns: [
      {
        heading: { en: 'Signs & Stars', ta: 'ராசிகள் & நட்சத்திரங்கள்' },
        items: [
          {
            id: 'rasis',
            title: { en: '12 Zodiac Signs (Rasis)', ta: '12 ராசிகள் முழு விவரம்' },
            desc: { en: 'Elements, ruling lords, and attributes', ta: 'பூதம், குணம், அதிபதி விவரங்கள்' },
            path: ROUTES.ZODIAC.RASIS,
            icon: '♈'
          },
          {
            id: 'nakshatras',
            title: { en: '27 Vedic Nakshatras', ta: '27 நட்சத்திரங்கள் & பாதங்கள்' },
            desc: { en: '108 Padas, deities, and ganas', ta: 'அதிபதி, தேவதை, கணங்கள்' },
            path: ROUTES.ZODIAC.NAKSHATRAS,
            icon: '✨'
          },
          {
            id: 'nakshatra-padas',
            title: { en: '108 Nakshatra Padas (Mandalam)', ta: '108 நட்சத்திர பாதங்கள் (மண்டலம்)' },
            desc: { en: 'South Indian Chart wheel & pada degrees', ta: 'ராசி சக்கரம் & பாதங்கள் பாகை விவரம்' },
            path: ROUTES.ZODIAC.NAKSHATRA_PADAS,
            badge: '108 Padas',
            icon: '🧭'
          },
          {
            id: 'pushkara-navamsam',
            title: {
              en: '24 Pushkara Navamsa Padas',
              ta: '24 புஷ்கர நவாம்ச பாதங்கள்',
              hi: '24 पुष्कर नवांश पद',
              te: '24 పుష్కర నవాంశ పాదాలు',
              kn: '24 ಪುಷ್ಕರ ನವಾಂಶ ಪಾದಗಳು',
              ml: '24 പുഷ്കര നവാംശ പാദങ്ങൾ'
            },
            desc: {
              en: '18 Nakshatras & 24 Auspicious Navamsa Padas',
              ta: '18 நட்சத்திரங்கள் & 24 சுப நவாம்ச பாதங்களின் பட்டியல்',
              hi: '18 नक्षत्र और 24 शुभ नवांश पद',
              te: '18 నక్షత్రాలు మరియు 24 శుభ నవాంశ పాదాల జాబితా',
              kn: '18 ನಕ್ಷತ್ರಗಳು ಮತ್ತು 24 ಶುಭ ನವಾಂಶ ಪಾದಗಳ ಪಟ್ಟಿ',
              ml: '18 നക്ഷത്രങ്ങളും 24 ശുഭ നവാംശ പാദങ്ങളുടെ പട്ടിക'
            },
            path: '/pushkara-navamsam-padam-list',
            badge: '24 Padas',
            icon: '🌟'
          },
          {
            id: 'thara-palan',
            title: {
              en: '27 Nakshatra Thara Palan (Navatara)',
              ta: '27 நட்சத்திர தாரா பலன் (நவதாரா)',
              hi: '27 नक्षत्र तारा फल (नव तारा)',
              te: '27 నక్షత్ర తారా బలం (నవతార)',
              kn: '27 ನಕ್ಷತ್ರ ತಾರಾ ಬಲ (ನವತಾರಾ)',
              ml: '27 നക്ഷത്ര താരാ ഫലം (നവതാര)'
            },
            desc: {
              en: '9 Navataras & 3 Cycles Tara Balam calculation and reference',
              ta: 'ஜன்மம், சம்பத்து முதல் பரம மைத்ரம் வரை 9 தாரை பலன்கள்',
              hi: 'जन्म, सम्पत् से परम मित्र तक 9 तारा फल व चक्र',
              te: 'జన్మ, సంపత్ నుండి పరమ మిత్ర వరకు 9 తారల ఫలితాలు',
              kn: 'ಜನ್ಮ, ಸಂಪತ್ ಇಂದ ಪರಮ ಮಿತ್ರ ವರೆಗೆ 9 ತಾರಾ ಫಲಗಳು',
              ml: 'ജന്മം, സമ്പത്ത് മുതൽ പരമ മിത്രം വരെയുള്ള 9 താര ഫലങ്ങൾ'
            },
            path: ROUTES.ZODIAC.THARA_PALAN,
            badge: 'Navatara',
            icon: '🔮'
          }
        ]
      },
      {
        heading: { en: 'Planets & Ephemeris', ta: 'கிரகங்கள் & சக்கரம்' },
        items: [
          {
            id: 'planets',
            title: { en: '9 Navagrahas & Lords', ta: 'நவக்கிரகங்கள் & அதிபதிகள்' },
            desc: { en: 'Exaltation, debilitation & relations', ta: 'உச்சம், நீசம், ஆட்சி விவரங்கள்' },
            path: ROUTES.ZODIAC.PLANETS,
            icon: '🪐'
          },
          {
            id: 'planet-dignities',
            title: {
              en: 'Planetary Dignities (Aatchi/Ucham)',
              ta: 'கிரக ஆட்சி, உச்ச, நீச அட்டவணை',
              hi: 'ग्रह उच्च नीच शत्रु मित्र स्थिति',
              te: 'గ్రహ ఉచ్ఛ నీచ శత్రు మిత్ర స్థితులు',
              kn: 'ಗ್ರಹ ಉಚ್ಛ ನೀಚ ಶತ್ರು ಮಿತ್ರ ಸ್ಥಿತಿಗಳು',
              ml: 'ഗ്രഹ ഉച്ച നീച ശത്രു മിത്ര സ്ഥിതികൾ'
            },
            desc: {
              en: '12 Signs × 9 Planets dignities & Panchadha Maitri',
              ta: '12 ராசி கட்டங்கள், 9 கிரக நிலைகள் & பஞ்சதா மைத்ரி',
              hi: '12 राशि × 9 ग्रह स्थिति एवं पंचधा मैत्री',
              te: '12 రాశులు × 9 గ్రహాల స్థితులు మరియు పంచధా మైత్రి',
              kn: '12 ರಾಶಿ × 9 ಗ್ರಹಗಳ ಸ್ಥಿತಿ ಮತ್ತು ಪಂಚಧಾ ಮೈತ್ರಿ',
              ml: '12 രാശി × 9 ഗ്രഹങ്ങളുടെ അവസ്ഥകളും പഞ്ചധാ മൈത്രിയും'
            },
            path: ROUTES.ZODIAC.PLANET_DIGNITIES,
            badge: 'Chart',
            icon: '👑'
          },
          {
            id: 'kalachakram',
            title: {
              en: '360° Kalachakram Wheel',
              ta: 'காலச்சக்கரம் 360° பாகை',
              hi: '360° कालचक्र चक्र',
              te: '360° కాలచక్రం సూచిక',
              kn: '360° ಕಾಲಚಕ್ರ ಕೋಷ್ಟಕ',
              ml: '360° കാലചക്രം ഡയറക്ടറി'
            },
            desc: {
              en: 'Degree-by-degree zodiac lookup',
              ta: 'ஒவ்வொரு பாகைக்கான சக்கரம்',
              hi: 'प्रत्येक डिग्री का सूक्ष्म राशि व नक्षत्र विवरण',
              te: 'ప్రతి డిగ్రీకి రాశి మరియు నక్షత్ర వివరాలు',
              kn: 'ಪ್ರತಿ ಅಂಶದ ರಾಶಿ ಮತ್ತು ನಕ್ಷತ್ರ ವಿವರಗಳು',
              ml: 'ഓരോ ഡിഗ്രിയിലെയും രാശി, നക്ഷത്ര വിവരങ്ങൾ'
            },
            path: ROUTES.ZODIAC.KALACHAKRAM,
            icon: '🎡'
          }
        ]
      }
    ]
  },
  {
    id: 'kp_astrology',
    key: 'kpAstrology',
    title: {
      en: 'KP Astrology',
      ta: 'KP ஜோதிடம்',
      hi: 'केपी ज्योतिष',
      te: 'కేపీ జ్యోతిష్యం',
      kn: 'ಕೆಪಿ ಜ್ಯೋತಿಷ್ಯ',
      ml: 'കെ.പി ജ്യോതിഷം'
    },
    icon: '🔮',
    hasDropdown: true,
    columns: [
      {
        heading: { en: 'Krishnamurti Paddhati Tables', ta: 'KP முறை அட்டவணைகள்' },
        items: [
          {
            id: 'kp-horary',
            title: { en: 'KP Horary Numbers 1-249', ta: 'KP ஹோரரி 1-249 அட்டவணை' },
            desc: { en: 'Authentic 249 sub-lord reference table', ta: '249 உப அதிபதி முழு விவரம்' },
            path: ROUTES.KP_ASTROLOGY.HORARY,
            badge: 'KP 249',
            icon: '🔮'
          },
          {
            id: 'kp-sublords',
            title: { en: 'Sub-Lord Longitudes (From/To)', ta: 'உப அதிபதி பாகை எல்லைகள்' },
            desc: { en: 'Exact degree, minute, second limits', ta: 'துல்லிய பாகை/கலை/விகலை அளவுகள்' },
            path: ROUTES.KP_ASTROLOGY.HORARY,
            icon: '📐'
          },
          {
            id: 'kp-boundaries',
            title: { en: 'Sign Boundary Splits', ta: 'ராசி எல்லைப் பிரிவுகள்' },
            desc: { en: 'Sign transition sub-lord divisions', ta: '30° ராசி மாறுதல் பிரிவுகள்' },
            path: ROUTES.KP_ASTROLOGY.HORARY,
            icon: '⚖️'
          }
        ]
      }
    ]
  },
  {
    id: 'panchangam',
    key: 'panchangam',
    title: {
      en: 'Panchangam',
      ta: 'பஞ்சாங்கம்',
      hi: 'पंचांग',
      te: 'పంచాంగం',
      kn: 'ಪಂಚಾಂಗ',
      ml: 'പഞ്ചാംഗം'
    },
    icon: '🌕',
    hasDropdown: true,
    columns: [
      {
        heading: { en: 'Daily Almanac', ta: 'இன்றைய பஞ்சாங்கம்' },
        items: [
          {
            id: 'daily-panchangam',
            title: {
              en: 'Daily Panchangam',
              ta: 'இன்றைய பஞ்சாங்கம்',
              hi: 'आज का पंचांग',
              te: 'నేటి పంచాంగం',
              kn: 'ಇಂದಿನ ಪಂಚಾಂಗ',
              ml: 'ഇന്നത്തെ പഞ്ചാംഗം'
            },
            desc: {
              en: 'Tithi, Nakshatram, Yogam, Karanam, Nalla Neram, Rahu Kalam & Horai',
              ta: 'திதி, நட்சத்திரம், யோகம், கரணம், நல்ல நேரம், ராகு காலம் & ஹோரை',
              hi: 'तिथि, नक्षत्र, योग, करण, शुभ मुहूर्त, राहुकाल एवं होरा',
              te: 'తిథి, నక్షత్రం, యోగం, కరణం, మంచి సమయం, రాహుకాలం',
              kn: 'ತಿಥಿ, ನಕ್ಷತ್ರ, ಯೋಗ, ಕರಣ, ಶುಭ ಸಮಯ, ರಾಹುಕಾಲ',
              ml: 'തിഥി, നക്ഷത്രം, യോഗം, കരണം, നല്ല സമയം, രാഹുകാലം'
            },
            path: ROUTES.PANCHANGAM.DAILY,
            badge: 'Today',
            icon: '📅'
          }
        ]
      },
      {
        heading: { en: 'Lunar Elements', ta: 'திதிகள் & யோகங்கள்' },
        items: [
          {
            id: 'tithis',
            title: { en: '30 Lunar Tithis', ta: '30 திதிகள் அட்டவணை' },
            desc: { en: 'Shukla & Krishna paksha deities', ta: 'வளர்பிறை & தேய்பிறை திதிகள்' },
            path: ROUTES.PANCHANGAM.TITHIS,
            icon: '🌕'
          },
          {
            id: 'yogas',
            title: { en: '27 Nithya Yogas', ta: '27 நித்திய யோகங்கள்' },
            desc: { en: 'Auspicious & inauspicious yogas', ta: 'சுப & அசுப யோக பலன்கள்' },
            path: ROUTES.PANCHANGAM.YOGAS,
            icon: '🌀'
          }
        ]
      },
      {
        heading: { en: 'Karanas & Calendar', ta: 'கரணங்கள் & காலண்டர்' },
        items: [
          {
            id: 'karanas',
            title: { en: '11 Vedic Karanas', ta: '11 கரணங்கள் அட்டவணை' },
            desc: { en: '7 Movable and 4 Fixed karanas', ta: 'சர & ஸ்திர கரண விவரங்கள்' },
            path: ROUTES.PANCHANGAM.KARANAS,
            icon: '⏳'
          },
          {
            id: 'tamil-calendar',
            title: { en: 'Tamil Calendar (60 Years)', ta: '60 தமிழ் வருடங்கள் & மாதங்கள்' },
            desc: { en: '60 cycle years and solar months', ta: 'பிரபவ முதல் அட்சய வரை & 12 மாதங்கள்' },
            path: ROUTES.PANCHANGAM.TAMIL_CALENDAR,
            icon: '📆'
          }
        ]
      }
    ]
  },
  {
    id: 'about',
    key: 'about',
    title: {
      en: 'About',
      ta: 'எங்களைப் பற்றி',
      hi: 'परिचय',
      te: 'మా గురించి',
      kn: 'ನಮ್ಮ ಬಗ್ಗೆ',
      ml: 'ഞങ്ങളെക്കുറിച്ച്'
    },
    icon: 'ℹ️',
    hasDropdown: false,
    path: ROUTES.ABOUT
  },
  {
    id: 'admin',
    key: 'admin',
    title: {
      en: 'Admin',
      ta: 'நிர்வாகம்',
      hi: 'प्रशासन',
      te: 'పరిపాలన',
      kn: 'ಆಡಳಿತ',
      ml: 'ഭരണവിഭാഗം'
    },
    icon: '⚙️',
    hasDropdown: true,
    columns: [
      {
        heading: { en: 'System Administration', ta: 'நிர்வாக கட்டுப்பாட்டு பலகை' },
        items: [
          {
            id: 'admin-panel',
            title: { en: 'Master Tables Administration', ta: 'அட்டவணைகள் நிர்வாகம்' },
            desc: { en: 'CRUD management for 11 master collections', ta: '11 அட்டவணைகளின் தரவு மேலாண்மை' },
            path: ROUTES.ADMIN.DASHBOARD,
            badge: 'Admin',
            icon: '⚙️'
          },
          {
            id: 'admin-login',
            title: { en: 'Admin Portal Login', ta: 'நிர்வாக நுழைவு (Login)' },
            desc: { en: 'Secure JWT role-based credentials', ta: 'பாதுகாப்பான நிர்வாகி உள்நுழைவு' },
            path: ROUTES.ADMIN.LOGIN,
            icon: '🔐'
          }
        ]
      }
    ]
  }
];

export default PORTAL_NAVIGATION_TREE;
