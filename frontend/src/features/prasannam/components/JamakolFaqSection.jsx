import React, { useState } from 'react';
import { JAMAKOL_FAQ_ITEMS as FAQ_ITEMS } from '../constants/jamakol.constants';

/**
 * JamakolFaqSection
 * Classical Principles & FAQs Accordion
 */
export default function JamakolFaqSection({ lang = 'ta' }) {
  const currentLang = lang;
  const [activeFaq, setActiveFaq] = useState(null);

  return (
    <div className="jk-faq-section">
      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#431407', margin: '0 0 1rem 0' }}>
        <span>📖</span>{' '}
        {currentLang === 'ta'
          ? 'ஜாமக்கோள் பிரசன்ன சாஸ்திர ரகசியங்கள்'
          : 'Classical Jamakkol Principles & FAQs'}
      </h3>

      {FAQ_ITEMS.map((item) => {
        const isOpen = activeFaq === item.id;
        return (
          <div key={item.id} className="jk-faq-item">
            <button
              type="button"
              className="jk-faq-btn"
              onClick={() => setActiveFaq(isOpen ? null : item.id)}
            >
              <span>{currentLang === 'ta' ? item.qTa : item.qEn}</span>
              <span style={{ fontSize: '1.2rem', color: '#b45309' }}>{isOpen ? '−' : '+'}</span>
            </button>
            {isOpen && (
              <div className="jk-faq-ans">
                {currentLang === 'ta' ? item.aTa : item.aEn}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
