import React, { useState } from 'react';
import { JAMAKOL_DEFAULT_QUESTIONS as DEFAULT_QUESTIONS } from '../constants/jamakol.constants';

/**
 * JamakolQuestionsSection
 * 70+ Questions Advisor Section with dynamic filtering & verdicts
 */
export default function JamakolQuestionsSection({ lang = 'ta' }) {
  const currentLang = lang;
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');

  // Filter questions
  const filteredQuestions = DEFAULT_QUESTIONS.filter((q) => {
    const matchesCat = activeCategory === 'all' || q.category === activeCategory;
    const kw = searchKeyword.toLowerCase().trim();
    if (!kw) return matchesCat;
    const matchesKw =
      q.titleEn.toLowerCase().includes(kw) ||
      q.titleTa.toLowerCase().includes(kw) ||
      q.explanationEn.toLowerCase().includes(kw) ||
      q.explanationTa.toLowerCase().includes(kw);
    return matchesCat && matchesKw;
  });

  return (
    <div className="jk-questions-section">
      <div className="jk-questions-header">
        <h3>
          <span>📋</span>{' '}
          {currentLang === 'ta'
            ? '70+ பிரசன்ன கேள்விகள் மற்றும் உடனடி தீர்ப்புகள்'
            : '70+ Classical Questions & Instant Verdicts'}
        </h3>
        <p style={{ margin: 0, fontSize: '0.88rem', color: '#78716c' }}>
          {currentLang === 'ta'
            ? 'உங்கள் கேள்விக்கான துறையைத் தேர்ந்தெடுத்து, தற்போதைய ஜாமக்கோள் கிரக அமைப்புகளின் அடிப்படையிலான உடனடி பலனைக் காண்க.'
            : 'Select your inquiry category to inspect automated classical verdicts synthesized against the active Jamakkol chart.'}
        </p>
      </div>

      {/* Category Pills & Search */}
      <div className="jk-questions-filter-row">
        <input
          type="text"
          className="jk-search-input"
          placeholder={
            currentLang === 'ta'
              ? 'கேள்வியைத் தேடவும் (எ.கா: திருமணம், வேலை, பணம்)...'
              : 'Search question (e.g. marriage, job, travel)...'
          }
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
        />

        <button
          type="button"
          className={`jk-category-pill ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          {currentLang === 'ta' ? 'அனைத்தும் (All)' : 'All Questions'}
        </button>
        <button
          type="button"
          className={`jk-category-pill ${activeCategory === 'marriage' ? 'active' : ''}`}
          onClick={() => setActiveCategory('marriage')}
        >
          {currentLang === 'ta' ? '💍 திருமணம்' : 'Marriage'}
        </button>
        <button
          type="button"
          className={`jk-category-pill ${activeCategory === 'career' ? 'active' : ''}`}
          onClick={() => setActiveCategory('career')}
        >
          {currentLang === 'ta' ? '💼 தொழில் / வேலை' : 'Career / Job'}
        </button>
        <button
          type="button"
          className={`jk-category-pill ${activeCategory === 'finance' ? 'active' : ''}`}
          onClick={() => setActiveCategory('finance')}
        >
          {currentLang === 'ta' ? '💰 தனம் / பணம்' : 'Finance'}
        </button>
        <button
          type="button"
          className={`jk-category-pill ${activeCategory === 'health' ? 'active' : ''}`}
          onClick={() => setActiveCategory('health')}
        >
          {currentLang === 'ta' ? '🩺 உடல்நலம்' : 'Health'}
        </button>
        <button
          type="button"
          className={`jk-category-pill ${activeCategory === 'lost_items' ? 'active' : ''}`}
          onClick={() => setActiveCategory('lost_items')}
        >
          {currentLang === 'ta' ? '🔑 காணாமல் போனவை' : 'Lost Items'}
        </button>
        <button
          type="button"
          className={`jk-category-pill ${activeCategory === 'travel' ? 'active' : ''}`}
          onClick={() => setActiveCategory('travel')}
        >
          {currentLang === 'ta' ? '✈️ பயணம்' : 'Travel'}
        </button>
        <button
          type="button"
          className={`jk-category-pill ${activeCategory === 'court' ? 'active' : ''}`}
          onClick={() => setActiveCategory('court')}
        >
          {currentLang === 'ta' ? '⚖️ வழக்கு' : 'Litigation'}
        </button>
      </div>

      {/* Questions Grid */}
      <div className="jk-questions-grid">
        {filteredQuestions.map((q) => {
          const verdictCls =
            q.verdict === 'favorable'
              ? 'jk-verdict-favorable'
              : q.verdict === 'unfavorable'
              ? 'jk-verdict-unfavorable'
              : q.verdict === 'delayed'
              ? 'jk-verdict-delayed'
              : 'jk-verdict-neutral';

          const verdictText =
            q.verdict === 'favorable'
              ? currentLang === 'ta' ? 'சாதகம் (Favorable)' : 'Favorable'
              : q.verdict === 'unfavorable'
              ? currentLang === 'ta' ? 'பாதகம் (Unfavorable)' : 'Unfavorable'
              : q.verdict === 'delayed'
              ? currentLang === 'ta' ? 'தாமதம் (Delayed)' : 'Delayed'
              : currentLang === 'ta' ? 'மத்திமம் (Neutral)' : 'Neutral';

          return (
            <div key={q.id} className="jk-question-card">
              <div>
                <div className="jk-q-top">
                  <span className="jk-q-number">Q#{q.id}</span>
                  <span className={`jk-verdict-tag ${verdictCls}`}>{verdictText}</span>
                </div>
                <h4 className="jk-q-title">
                  {currentLang === 'ta' ? q.titleTa : q.titleEn}
                </h4>
                <div className="jk-q-condition">
                  <strong>{currentLang === 'ta' ? 'காரக கிரகம்: ' : 'Significator: '}</strong>
                  {currentLang === 'ta' ? q.karakaTa : q.karaka} (பாவம் {q.house})
                </div>
                <div className="jk-q-explanation">
                  {currentLang === 'ta' ? q.explanationTa : q.explanationEn}
                </div>
              </div>
              <div
                style={{
                  marginTop: '0.75rem',
                  paddingTop: '0.5rem',
                  borderTop: '1px dashed #e7e5e4',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  color: '#78716c'
                }}
              >
                <span>{currentLang === 'ta' ? 'வெற்றி சாத்தியக்கூறு' : 'Probability'}:</span>
                <strong style={{ color: q.successPct > 70 ? '#166534' : q.successPct > 50 ? '#b45309' : '#991b1b' }}>
                  {q.successPct}%
                </strong>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
