import React from 'react';
import { GOWRI_METADATA, getLocalizedPlanetCode } from '../../../utils/jamakkol.utils';
import { GOWRI_STATUS_CARD_TEXT } from '../constants/jamakol.constants';

/**
 * JamakolGowriStatusCard
 * Displays the current Gowri Panchangam status banner card above the Jamakol chart card.
 */
export default function JamakolGowriStatusCard({ gowri, lang = 'ta' }) {
  if (!gowri || !gowri.value) return null;

  const activeLang = (lang || 'ta').split('-')[0].toLowerCase();
  const titleText = GOWRI_STATUS_CARD_TEXT.title[activeLang] || GOWRI_STATUS_CARD_TEXT.title.ta;

  const isAuspicious = Boolean(gowri.isAuspicious);
  const qualityKey = isAuspicious ? 'good' : (gowri.key === 'Uthi' ? 'moderate' : 'bad');
  const qualityMap = GOWRI_STATUS_CARD_TEXT.qualities[qualityKey] || GOWRI_STATUS_CARD_TEXT.qualities.bad;
  const qualityText = qualityMap[activeLang] || qualityMap.ta;

  const lordKey = gowri.lord || GOWRI_METADATA[gowri.key]?.lord || '';
  const lordShort = gowri.lordShort || (lordKey ? getLocalizedPlanetCode(lordKey, activeLang) : '');

  const statusIcon = isAuspicious ? '✅' : '❌';
  const statusClass = isAuspicious ? 'is-auspicious' : 'is-inauspicious';

  return (
    <div className={`jk-gowri-status-card ${statusClass}`} role="status" aria-live="polite">
      <span className="jk-gowri-status-label">{titleText}</span>
      <span className="jk-gowri-status-value">
        <span className="jk-gowri-status-icon" aria-hidden="true">{statusIcon}</span>
        <span>{gowri.value} ({qualityText})</span>
        {lordShort && <span className="jk-gowri-status-lord">({lordShort})</span>}
      </span>
    </div>
  );
}
