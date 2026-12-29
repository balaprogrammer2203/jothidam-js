import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import masterDataService from '../../../services/masterData.service';
import SEOHead from '../../../components/common/SEOHead';
import Breadcrumbs from '../../../components/common/Breadcrumbs';
import { ROUTES } from '../../../config/routes.config';
import { NAKSHATRAS_6LANG } from '../../../utils/astrologyLocalization';
import { calculateTharaPalan } from '../../../utils/kadikaraPrasannam';
import {
  NAVATARA_DEFINITIONS,
  CYCLE_DEFINITIONS,
  THARA_PALAN_27_MASTER,
  THARA_PALAN_GUIDELINES
} from '../data/tharaPalanData';
import '../../../styles/tharaPalan.css';

export default function TharaPalanPage() {
  const { i18n } = useTranslation();
  const currentLang = (i18n.language || 'ta').split('-')[0].toLowerCase();

  const [masterList, setMasterList] = useState(THARA_PALAN_27_MASTER);
  const [navataraDefs, setNavataraDefs] = useState(NAVATARA_DEFINITIONS);
  const [cycleDefs, setCycleDefs] = useState(CYCLE_DEFINITIONS);
  const [loading, setLoading] = useState(false);

  // Calculator states
  const [fromStarIdx, setFromStarIdx] = useState(0); // Ashwini default
  const [toStarIdx, setToStarIdx] = useState(1); // Bharani default

  // Views & Filters
  const [activeTab, setActiveTab] = useState('cards'); // 'cards' | 'table' | 'guidelines'
  const [tableCycleFilter, setTableCycleFilter] = useState('ALL'); // 'ALL' | 1 | 2 | 3
  const [tableStatusFilter, setTableStatusFilter] = useState('ALL'); // 'ALL' | 'good' | 'bad' | 'moderate'
  const [tableSearch, setTableSearch] = useState('');

  useEffect(() => {
    fetchTharaPalanData();
  }, [currentLang]);

  const fetchTharaPalanData = async () => {
    try {
      setLoading(true);
      const res = await masterDataService.getTharaPalan({ lang: currentLang });
      if (res && res.data && res.data.length > 0) {
        setMasterList(res.data);
      }
      if (res && res.navataraDefs) {
        setNavataraDefs(res.navataraDefs);
      }
      if (res && res.cycleDefs) {
        setCycleDefs(res.cycleDefs);
      }
    } catch (err) {
      console.warn('Using local fallback for Thara Palan:', err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to extract localized text
  const getLocalized = (obj, fallback = '') => {
    if (!obj) return fallback;
    if (typeof obj === 'string') return obj;
    if (currentLang === 'ta') return obj.nameTa || obj.ta || obj.name || obj.en || fallback;
    if (currentLang === 'hi') return obj.nameHi || obj.hi || obj.name || obj.en || fallback;
    if (currentLang === 'te') return obj.nameTe || obj.te || obj.name || obj.en || fallback;
    if (currentLang === 'kn') return obj.nameKn || obj.kn || obj.name || obj.en || fallback;
    if (currentLang === 'ml') return obj.nameMl || obj.ml || obj.name || obj.en || fallback;
    return obj.name || obj.en || obj.nameTa || obj.ta || fallback;
  };

  // Helper for Nakshatra name in active language
  const getStarName = (idx) => {
    const star = NAKSHATRAS_6LANG[idx];
    if (!star) return `Star ${idx + 1}`;
    return star[currentLang] || star.ta || star.en;
  };

  // Live Thara Palan Calculation between chosen From & To stars
  const liveResult = useMemo(() => {
    return calculateTharaPalan(fromStarIdx, toStarIdx, currentLang);
  }, [fromStarIdx, toStarIdx, currentLang]);

  const liveMasterItem = useMemo(() => {
    return (
      masterList.find((item) => item.order === liveResult.count) ||
      THARA_PALAN_27_MASTER[liveResult.count - 1] ||
      THARA_PALAN_27_MASTER[0]
    );
  }, [liveResult.count, masterList]);

  // Swap From & To stars
  const handleSwapStars = () => {
    const temp = fromStarIdx;
    setFromStarIdx(toStarIdx);
    setToStarIdx(temp);
  };

  // Generate 27-Star Matrix for chosen fromStarIdx across 3 Cycles
  const matrixCycles = useMemo(() => {
    const cycles = [
      { cycleNum: 1, title: getLocalized(cycleDefs[1], 'Cycle 1 (Janma Mandalam)'), range: '1 - 9', items: [] },
      { cycleNum: 2, title: getLocalized(cycleDefs[2], 'Cycle 2 (Karma Mandalam)'), range: '10 - 18', items: [] },
      { cycleNum: 3, title: getLocalized(cycleDefs[3], 'Cycle 3 (Adhana Mandalam)'), range: '19 - 27', items: [] }
    ];

    for (let d = 1; d <= 27; d++) {
      const targetStarIdx = (fromStarIdx + (d - 1)) % 27;
      const taraNum = ((d - 1) % 9) + 1;
      const cycleIdx = Math.floor((d - 1) / 9);
      const def = navataraDefs[taraNum] || NAVATARA_DEFINITIONS[taraNum];
      const starName = getStarName(targetStarIdx);
      const taraName = getLocalized(def?.taraName, def?.names?.[currentLang] || 'Tara');
      const status = getLocalized(def?.status, def?.status?.[currentLang] || 'Status');

      cycles[cycleIdx].items.push({
        count: d,
        starIdx: targetStarIdx,
        starName,
        taraNum,
        taraName,
        status,
        type: def?.ratingType || def?.type || 'moderate',
        isSelected: targetStarIdx === toStarIdx
      });
    }

    return cycles;
  }, [fromStarIdx, toStarIdx, currentLang, navataraDefs, cycleDefs]);

  // Filtered 27 Table records
  const filteredTableList = useMemo(() => {
    return masterList.filter((item) => {
      // Cycle Filter
      if (tableCycleFilter !== 'ALL' && item.cycle !== Number(tableCycleFilter)) {
        return false;
      }
      // Status Filter
      if (tableStatusFilter !== 'ALL' && item.ratingType !== tableStatusFilter) {
        return false;
      }
      // Search Term
      if (tableSearch.trim()) {
        const q = tableSearch.trim().toLowerCase();
        const tName = getLocalized(item.taraName, '').toLowerCase();
        const tStatus = getLocalized(item.status, '').toLowerCase();
        const tPalan = getLocalized(item.palan, '').toLowerCase();
        const orderStr = String(item.order);
        if (!tName.includes(q) && !tStatus.includes(q) && !tPalan.includes(q) && !orderStr.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [masterList, tableCycleFilter, tableStatusFilter, tableSearch, currentLang]);

  // Breadcrumbs items
  const breadcrumbs = [
    { label: currentLang === 'ta' ? 'முகப்பு' : 'Home', link: '/' },
    { label: currentLang === 'ta' ? 'ராசிகள் & நட்சத்திரங்கள்' : 'Signs & Stars', link: ROUTES.ZODIAC.RASIS },
    {
      label: currentLang === 'ta' ? '27 நட்சத்திர தாரா பலன்' : '27 Nakshatra Thara Palan',
      active: true
    }
  ];

  return (
    <div className="thara-palan-page-container">
      <SEOHead
        pageKey="thara-palan"
        title={
          currentLang === 'ta'
            ? '27 நட்சத்திர தாரா பலன் | நவதாரா சக்கரம் & தாரா பலம் அட்டவணை'
            : '27 Nakshatra Thara Palan | Navatara Chakra & Tara Balam Calculator'
        }
        description={
          currentLang === 'ta'
            ? '27 நட்சத்திரங்களுக்கான நவதாரா பலன், 3 சுற்றுகள் (ஜன்ம, கர்ம, ஆதான மண்டலங்கள்), சுப மற்றும் அசுப தாரைகள், பரிகாரங்கள் மற்றும் உடனடி தாரா பலம் கணிப்பு.'
            : 'Comprehensive 27 Nakshatra Thara Palan (Navatara Chakra) guide. Calculate Tara Balam between Janma and transit nakshatras across 3 cycles with auspiciousness ratings and remedies.'
        }
      />

      <Breadcrumbs items={breadcrumbs} />

      {/* Hero Header */}
      <div className="thara-hero-card">
        <span className="thara-hero-badge">
          🔮 {currentLang === 'ta' ? 'நவதாரா சக்கரம்' : 'Navatara Chakra'}
        </span>
        <h1 className="thara-hero-title">
          {currentLang === 'ta'
            ? '27 நட்சத்திர தாரா பலன் (நவதாரா அட்டவணை)'
            : '27 Nakshatra Thara Palan (Navatara Directory)'}
        </h1>
        <p className="thara-hero-subtitle">
          {currentLang === 'ta'
            ? 'ஜன்ம அல்லது உதயம் நட்சத்திரத்திலிருந்து எண்ணி வரும் தூரத்தைக் கொண்டு சுப, அசுப பலன்களைத் தீர்மானிக்கும் வேத ஜோதிட நவதாரா முறை. 9 தாரைகள் மற்றும் 3 பரியாயங்கள் (சுற்றுகள்) கொண்ட முழு வழிகாட்டி.'
            : 'Vedic astrology Navatara system determines auspiciousness of transits, muhurthas, and horary inquiries by counting the nakshatra distance from the reference star across 3 cycles.'}
        </p>

        <div className="thara-hero-stats">
          <div className="thara-stat-pill">
            <span>✨</span>
            <span>27 {currentLang === 'ta' ? 'நட்சத்திர நிலைகள்' : 'Star Counts'}</span>
          </div>
          <div className="thara-stat-pill">
            <span>🧭</span>
            <span>9 {currentLang === 'ta' ? 'நவதாரைகள்' : 'Navataras'}</span>
          </div>
          <div className="thara-stat-pill">
            <span>🔄</span>
            <span>3 {currentLang === 'ta' ? 'பரியாயங்கள் (சுற்றுகள்)' : 'Cycles (Paryayas)'}</span>
          </div>
          <div className="thara-stat-pill auspicious">
            <span>✓</span>
            <span>5 {currentLang === 'ta' ? 'சுப தாரைகள் (சம்பத்து, க்ஷேமம், சாதகம், மைத்ரம், பரம மைத்ரம்)' : 'Auspicious Taras (2, 4, 6, 8, 9)'}</span>
          </div>
          <div className="thara-stat-pill inauspicious">
            <span>✗</span>
            <span>3 {currentLang === 'ta' ? 'அசுப தாரைகள் (விபத்து, பிரத்யக்கு, வதை)' : 'Inauspicious Taras (3, 5, 7)'}</span>
          </div>
        </div>
      </div>

      {/* Interactive Tara Balam Calculator */}
      <div className="thara-calc-card">
        <div className="thara-calc-header">
          <div>
            <h2 className="thara-calc-title">
              <span>⚡</span>
              {currentLang === 'ta' ? 'உடனடி தாரா பலம் கணிப்பான்' : 'Instant Tara Balam Calculator'}
            </h2>
            <p className="thara-calc-desc">
              {currentLang === 'ta'
                ? 'உங்கள் ஜன்ம அல்லது உதயம் நட்சத்திரத்தையும், அன்றைய அல்லது ஆரூட நட்சத்திரத்தையும் தேர்ந்தெடுத்து தாரா பலனை அறியவும்.'
                : 'Select your reference (Janma / Udhayam) and target (Transit / Aarudam) star to compute instant Tara Balam.'}
            </p>
          </div>
        </div>

        <div className="thara-calc-controls">
          {/* From Star */}
          <div className="thara-select-group">
            <label className="thara-select-label" htmlFor="from-star-select">
              <span>{currentLang === 'ta' ? 'ஆரம்ப நட்சத்திரம் (ஜன்மம் / உதயம்)' : 'Reference Star (Janma / Udhayam)'}</span>
              <span className="label-tag">{fromStarIdx + 1}/27</span>
            </label>
            <select
              id="from-star-select"
              className="thara-select-input"
              value={fromStarIdx}
              onChange={(e) => setFromStarIdx(parseInt(e.target.value, 10))}
            >
              {NAKSHATRAS_6LANG.map((star, i) => (
                <option key={i} value={i}>
                  {i + 1}. {star[currentLang] || star.ta || star.en}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <button
            type="button"
            className="thara-swap-btn"
            onClick={handleSwapStars}
            title={currentLang === 'ta' ? 'நட்சத்திரங்களை இடமாற்று' : 'Swap Stars'}
            aria-label="Swap Stars"
          >
            ⇄
          </button>

          {/* To Star */}
          <div className="thara-select-group">
            <label className="thara-select-label" htmlFor="to-star-select">
              <span>{currentLang === 'ta' ? 'சேரும் நட்சத்திரம் (கோச்சாரம் / ஆருடம்)' : 'Target Star (Transit / Aarudam)'}</span>
              <span className="label-tag">{toStarIdx + 1}/27</span>
            </label>
            <select
              id="to-star-select"
              className="thara-select-input"
              value={toStarIdx}
              onChange={(e) => setToStarIdx(parseInt(e.target.value, 10))}
            >
              {NAKSHATRAS_6LANG.map((star, i) => (
                <option key={i} value={i}>
                  {i + 1}. {star[currentLang] || star.ta || star.en}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Result Box */}
        <div className="thara-calc-result-box">
          <div className="thara-calc-result-top">
            <div className="thara-calc-formula">
              <span>{liveResult.formulaLabel} =</span>
              <span className="thara-calc-count-badge">{liveResult.count}</span>
            </div>

            <div className="thara-calc-stars-line">
              <span className="thara-calc-star-pill">({getStarName(fromStarIdx)})</span>
              <span className="thara-calc-arrow">→</span>
              <span className="thara-calc-star-pill">({getStarName(toStarIdx)})</span>
            </div>
          </div>

          <div className="thara-calc-result-mid">
            <div className="thara-calc-tara-title">
              <span className="thara-calc-tara-icon">{liveMasterItem.icon || '⭐'}</span>
              <span className={`thara-calc-tara-name ${liveResult.type}`}>
                {liveResult.tharaTitle}: {liveResult.taraName}
              </span>
              <span className={`thara-status-tag ${liveResult.type}`}>
                ({liveResult.taraStatus})
              </span>
            </div>

            <span className="thara-cycle-pill">
              🔄 {getLocalized(liveMasterItem.cycleDef || cycleDefs[liveResult.cycle], `Cycle ${liveResult.cycle}`)}
            </span>
          </div>

          <p className="thara-calc-palan-text">
            {getLocalized(liveMasterItem.palan, liveResult.taraDesc)}
          </p>

          <div className="thara-calc-extra-info">
            {liveMasterItem.goodFor && (
              <div className="thara-extra-item">
                <strong>✓ {currentLang === 'ta' ? 'செய்யத்தக்கவை:' : 'Favorable For:'}</strong>
                <span>{getLocalized(liveMasterItem.goodFor)}</span>
              </div>
            )}
            {liveMasterItem.avoidFor && (
              <div className="thara-extra-item">
                <strong>✗ {currentLang === 'ta' ? 'தவிர்க்க வேண்டியவை:' : 'Avoid:'}</strong>
                <span>{getLocalized(liveMasterItem.avoidFor)}</span>
              </div>
            )}
            {liveMasterItem.remedy && (
              <div className="thara-extra-item">
                <strong>🕊️ {currentLang === 'ta' ? 'பரிகாரம்:' : 'Remedy:'}</strong>
                <span>{getLocalized(liveMasterItem.remedy)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 27-Star Navatara Matrix (3 Cycles) */}
      <div className="thara-matrix-section">
        <h2 className="thara-section-title">
          <span>📊</span>
          {currentLang === 'ta'
            ? `(${getStarName(fromStarIdx)}) நட்சத்திரத்திற்கான 27 நட்சதிர நவதாரா சக்கரம்`
            : `27-Star Navatara Matrix relative to (${getStarName(fromStarIdx)})`}
        </h2>
        <p className="thara-section-desc">
          {currentLang === 'ta'
            ? 'தேர்ந்தெடுத்த ஆரம்ப நட்சத்திரத்தை அடிப்படையாகக் கொண்டு 3 சுற்றுகளிலும் அமையும் 27 நட்சத்திரங்களின் தாரா பலன் நிலை. ஏதேனும் ஒரு நட்சத்திரத்தைக் கிளிக் செய்து அதன் பலன்களை அறியலாம்.'
            : 'Click on any star below to calculate its precise Tara Balam relative to your reference star.'}
        </p>

        <div className="thara-matrix-grid">
          {matrixCycles.map((cycle) => (
            <div key={cycle.cycleNum} className="thara-cycle-column">
              <div className="thara-cycle-col-header">
                <h3 className="thara-cycle-col-title">{cycle.title}</h3>
                <span className="thara-cycle-col-sub">
                  {currentLang === 'ta' ? 'தூரம்:' : 'Distance:'} {cycle.range}
                </span>
              </div>

              <div className="thara-cycle-stars-list">
                {cycle.items.map((item) => (
                  <div
                    key={item.count}
                    className={`thara-matrix-star-row ${item.isSelected ? 'active-selected' : ''}`}
                    onClick={() => setToStarIdx(item.starIdx)}
                    title={currentLang === 'ta' ? `${item.count}. ${item.starName} → ${item.taraName} (${item.status})` : `Count ${item.count}: ${item.starName} -> ${item.taraName}`}
                  >
                    <div className="matrix-star-left">
                      <span className="matrix-star-count">{item.count}</span>
                      <span className="matrix-star-name">{item.starName}</span>
                    </div>

                    <div className="matrix-star-right">
                      <span className={`matrix-tara-badge ${item.type}`}>
                        {item.taraName}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabbed Navigation */}
      <div className="thara-tabs-nav" role="tablist">
        <button
          type="button"
          className={`thara-tab-btn ${activeTab === 'cards' ? 'active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          <span>🃏</span>
          <span>{currentLang === 'ta' ? '9 நவதாரா கார்டுகள்' : '9 Navataras Guide'}</span>
          <span className="thara-tab-count">9</span>
        </button>

        <button
          type="button"
          className={`thara-tab-btn ${activeTab === 'table' ? 'active' : ''}`}
          onClick={() => setActiveTab('table')}
        >
          <span>📋</span>
          <span>{currentLang === 'ta' ? '27 தாரா பலன் முழு அட்டவணை' : '27 Counts Master Table'}</span>
          <span className="thara-tab-count">27</span>
        </button>

        <button
          type="button"
          className={`thara-tab-btn ${activeTab === 'guidelines' ? 'active' : ''}`}
          onClick={() => setActiveTab('guidelines')}
        >
          <span>📖</span>
          <span>{currentLang === 'ta' ? 'விதிகள் & விளக்கங்கள்' : 'Rules & Guidelines'}</span>
        </button>
      </div>

      {/* Tab 1: 9 Navataras Reference Cards Grid */}
      {activeTab === 'cards' && (
        <div className="thara-9cards-grid">
          {Object.values(navataraDefs).map((def) => {
            const taraName = getLocalized(def.taraName, def.names?.[currentLang] || def.key);
            const status = getLocalized(def.status, def.status?.[currentLang] || 'Status');
            const palan = getLocalized(def.palan, def.desc?.[currentLang] || '');
            const deity = getLocalized(def.deity, '');
            const goodFor = getLocalized(def.goodFor, '');
            const avoidFor = getLocalized(def.avoidFor, '');
            const remedy = getLocalized(def.remedy, '');

            return (
              <div key={def.taraNumber} className={`thara-card-item ${def.ratingType || def.type || 'moderate'}`}>
                <div>
                  <div className="thara-card-header">
                    <div className="thara-card-num-box">
                      <span className={`thara-card-num ${def.ratingType || def.type || 'moderate'}`}>
                        {def.taraNumber}
                      </span>
                      <h3 className="thara-card-name">
                        {def.icon || '⭐'} {taraName}
                      </h3>
                    </div>

                    <span className={`thara-status-tag ${def.ratingType || def.type || 'moderate'}`}>
                      {status}
                    </span>
                  </div>

                  <p className="thara-card-palan">{palan}</p>

                  <div className="thara-card-meta">
                    {deity && (
                      <div className="thara-card-meta-line">
                        <strong>🕉️ {currentLang === 'ta' ? 'அதிதேவதை:' : 'Deity:'}</strong>
                        <span>{deity}</span>
                      </div>
                    )}
                    {goodFor && (
                      <div className="thara-card-meta-line">
                        <strong>✓ {currentLang === 'ta' ? 'உகந்தது:' : 'Good for:'}</strong>
                        <span>{goodFor}</span>
                      </div>
                    )}
                    {avoidFor && (
                      <div className="thara-card-meta-line">
                        <strong>✗ {currentLang === 'ta' ? 'தவிர்க்க:' : 'Avoid:'}</strong>
                        <span>{avoidFor}</span>
                      </div>
                    )}
                  </div>
                </div>

                {remedy && (
                  <div className="thara-card-remedy">
                    <strong>🕊️ {currentLang === 'ta' ? 'பரிகாரம்:' : 'Remedy:'}</strong> {remedy}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: 27 Counts Master Table */}
      {activeTab === 'table' && (
        <div className="thara-table-section">
          <div className="thara-table-filter-bar">
            <div className="thara-filter-pills">
              <button
                type="button"
                className={`thara-filter-pill ${tableCycleFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setTableCycleFilter('ALL')}
              >
                {currentLang === 'ta' ? 'அனைத்து சுற்றுகள்' : 'All Cycles'}
              </button>
              <button
                type="button"
                className={`thara-filter-pill ${tableCycleFilter === '1' ? 'active' : ''}`}
                onClick={() => setTableCycleFilter('1')}
              >
                {currentLang === 'ta' ? 'சுற்று 1 (1-9)' : 'Cycle 1 (1-9)'}
              </button>
              <button
                type="button"
                className={`thara-filter-pill ${tableCycleFilter === '2' ? 'active' : ''}`}
                onClick={() => setTableCycleFilter('2')}
              >
                {currentLang === 'ta' ? 'சுற்று 2 (10-18)' : 'Cycle 2 (10-18)'}
              </button>
              <button
                type="button"
                className={`thara-filter-pill ${tableCycleFilter === '3' ? 'active' : ''}`}
                onClick={() => setTableCycleFilter('3')}
              >
                {currentLang === 'ta' ? 'சுற்று 3 (19-27)' : 'Cycle 3 (19-27)'}
              </button>
            </div>

            <div className="thara-filter-pills">
              <button
                type="button"
                className={`thara-filter-pill ${tableStatusFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setTableStatusFilter('ALL')}
              >
                {currentLang === 'ta' ? 'அனைத்து நிலைகள்' : 'All Status'}
              </button>
              <button
                type="button"
                className={`thara-filter-pill ${tableStatusFilter === 'good' ? 'active' : ''}`}
                onClick={() => setTableStatusFilter('good')}
              >
                ✓ {currentLang === 'ta' ? 'சுபம் மட்டும்' : 'Auspicious Only'}
              </button>
              <button
                type="button"
                className={`thara-filter-pill ${tableStatusFilter === 'bad' ? 'active' : ''}`}
                onClick={() => setTableStatusFilter('bad')}
              >
                ✗ {currentLang === 'ta' ? 'அசுபம் மட்டும்' : 'Inauspicious Only'}
              </button>
            </div>

            <input
              type="text"
              className="thara-search-input"
              placeholder={currentLang === 'ta' ? 'தேடுக (எண், தாரை, பலன்)...' : 'Search by count, name...'}
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
            />
          </div>

          <div className="thara-table-wrap">
            <table className="thara-data-table">
              <thead>
                <tr>
                  <th>{currentLang === 'ta' ? 'எண் (தூரம்)' : 'Count'}</th>
                  <th>{currentLang === 'ta' ? 'சுற்று (மண்டலம்)' : 'Cycle'}</th>
                  <th>{currentLang === 'ta' ? 'தாரை எண்' : 'Tara #'}</th>
                  <th>{currentLang === 'ta' ? 'தாரை பெயர்' : 'Tara Name'}</th>
                  <th>{currentLang === 'ta' ? 'தன்மை' : 'Status'}</th>
                  <th>{currentLang === 'ta' ? 'விவரமான பலன்கள் & வழிகாட்டுதல்' : 'Interpretation & Significance'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredTableList.map((item) => {
                  const taraName = getLocalized(item.taraName);
                  const status = getLocalized(item.status);
                  const palan = getLocalized(item.palan);
                  const cycleName = getLocalized(item.cycleDef || cycleDefs[item.cycle]);

                  return (
                    <tr key={item.order}>
                      <td>
                        <span className="thara-table-count-badge">{item.order}</span>
                      </td>
                      <td>
                        <span className="thara-cycle-pill">{cycleName}</span>
                      </td>
                      <td>
                        <strong>{item.taraNumber}</strong>
                      </td>
                      <td>
                        <strong>{item.icon || '⭐'} {taraName}</strong>
                      </td>
                      <td>
                        <span className={`thara-status-tag ${item.ratingType}`}>
                          {status}
                        </span>
                      </td>
                      <td>
                        <div>{palan}</div>
                        {item.remedy && (
                          <div style={{ marginTop: '0.3rem', fontSize: '0.8rem', color: '#c2410c' }}>
                            🕊️ <strong>{currentLang === 'ta' ? 'பரிகாரம்:' : 'Remedy:'}</strong> {getLocalized(item.remedy)}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Guidelines & FAQs */}
      {activeTab === 'guidelines' && (
        <div className="thara-guidelines-list">
          {THARA_PALAN_GUIDELINES.map((guide) => (
            <div key={guide.id} className="thara-guide-item">
              <h3 className="thara-guide-title">
                💡 {getLocalized(guide.title)}
              </h3>
              <p className="thara-guide-desc">
                {getLocalized(guide.desc)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

