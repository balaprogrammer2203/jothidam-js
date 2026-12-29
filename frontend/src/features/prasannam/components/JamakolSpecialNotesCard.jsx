import React, { useMemo } from 'react';
import {
  SIGN_LORDS,
  EXALTATIONS,
  DEBILITATIONS,
  PHYSICAL_PLANETS,
  normalizePlanetKey,
  getPlanetDisplayName as getPlanetName
} from '../constants/jamakol.constants';

/**
 * JamakolSpecialNotesCard (★ சிறப்புக் குறிப்புகள்)
 * Renders mutual receptions (Parivartana) and exalted/debilitated Jama Grahas
 * as a dedicated tile card section.
 */
export default function JamakolSpecialNotesCard({ chartData, lang = 'ta' }) {
  const safeLang = (lang || 'ta').split('-')[0].toLowerCase();
  const isTa = safeLang === 'ta';

  const specialNoteTiles = useMemo(() => {
    if (!chartData) return [];

    const rasiGrid = chartData.rasiGrid || [];
    const jamaPlanets = chartData.jamaPlanets || {};

    const findParivartanaPairs = (placements) => {
      const pairs = [];
      const checked = new Set();

      PHYSICAL_PLANETS.forEach((pA) => {
        const signA = placements[pA];
        if (signA === undefined) return;
        const lordA = SIGN_LORDS[signA];

        if (lordA && lordA !== pA && PHYSICAL_PLANETS.includes(lordA)) {
          const signB = placements[lordA];
          if (signB !== undefined) {
            const lordB = SIGN_LORDS[signB];
            if (lordB === pA) {
              const pairKey = [pA, lordA].sort().join('_');
              if (!checked.has(pairKey)) {
                checked.add(pairKey);
                const nameA = getPlanetName(pA, safeLang);
                const nameB = getPlanetName(lordA, safeLang);
                pairs.push(`${nameA} & ${nameB}`);
              }
            }
          }
        }
      });
      return pairs;
    };

    // 1. Gochara Parivartana (Transit Planets)
    const gocharaPlacements = {};
    for (let s = 0; s < 12; s++) {
      const cell = rasiGrid[s] || [];
      for (const p of cell) {
        if (p.isSubPlanet || p.isSpecialPrasannam || p.isLagna) continue;
        const pKey = normalizePlanetKey(p.name);
        if (PHYSICAL_PLANETS.includes(pKey) && gocharaPlacements[pKey] === undefined) {
          gocharaPlacements[pKey] = s;
        }
      }
    }
    const gocharaPairs = findParivartanaPairs(gocharaPlacements);
    const gocharaParivartana = gocharaPairs.length > 0 ? gocharaPairs.join(', ') : null;

    // 2. Jama Parivartana (Jama Planets in mutual reception)
    const jamaPlacements = {};
    const jamaList = Object.values(jamaPlanets || {});
    jamaList.forEach((jp) => {
      const key = normalizePlanetKey(jp.name || jp.key);
      const s = jp.signIndex !== undefined ? jp.signIndex : jp.sign;
      if (s !== undefined && s !== null && s >= 0 && PHYSICAL_PLANETS.includes(key)) {
        jamaPlacements[key] = s;
      }
    });
    const jamaPairs = findParivartanaPairs(jamaPlacements);
    const jamaParivartana = jamaPairs.length > 0 ? jamaPairs.join(', ') : null;

    // 3. Jama Exalted & Debilitated Planets in this Jamam
    const exaltedJama = [];
    const debilitatedJama = [];

    jamaList.forEach((jp) => {
      const key = normalizePlanetKey(jp.name || jp.key);
      const s = jp.signIndex !== undefined ? jp.signIndex : jp.sign;
      if (s === undefined || s === null || s < 0) return;

      const lookupKey = key === 'rahu' ? 'snake' : key;
      if (EXALTATIONS[lookupKey] === s || EXALTATIONS[key] === s) {
        const name = getPlanetName(key, safeLang);
        if (!exaltedJama.includes(name)) exaltedJama.push(name);
      } else if (DEBILITATIONS[lookupKey] === s || DEBILITATIONS[key] === s) {
        const name = getPlanetName(key, safeLang);
        if (!debilitatedJama.includes(name)) debilitatedJama.push(name);
      }
    });

    const exaltedJamaText = exaltedJama.length > 0 ? exaltedJama.join(', ') : null;
    const debilitatedJamaText = debilitatedJama.length > 0 ? debilitatedJama.join(', ') : null;

    const items = [];
    if (gocharaParivartana) {
      items.push({
        id: 'gochara-parivartana',
        variant: 'is-parivartana',
        icon: '⇄',
        label: isTa ? 'கோச்சார கிரக பரிவர்த்தனை' : 'Transit Planets in Parivarthana',
        value: gocharaParivartana
      });
    }
    if (jamaParivartana) {
      items.push({
        id: 'jama-parivartana',
        variant: 'is-parivartana',
        icon: '⇄',
        label: isTa ? 'ஜாம கிரக பரிவர்த்தனை' : 'Jama Planets in Parivarthana',
        value: jamaParivartana
      });
    }
    if (exaltedJamaText) {
      items.push({
        id: 'exalted-jama',
        variant: 'is-exalted',
        icon: '↑',
        label: isTa ? 'இந்த ஜாமத்தில் உச்சமடைந்த ஜாம கிரகங்கள்' : 'Jama Planets Exalted in this Jamam',
        value: exaltedJamaText
      });
    }
    if (debilitatedJamaText) {
      items.push({
        id: 'debilitated-jama',
        variant: 'is-debilitated',
        icon: '↓',
        label: isTa ? 'இந்த ஜாமத்தில் நீசமடைந்த ஜாம கிரகங்கள்' : 'Jama Planets Debilitated in this Jamam',
        value: debilitatedJamaText
      });
    }

    return items;
  }, [chartData, safeLang, isTa]);

  if (!chartData || specialNoteTiles.length === 0) return null;

  return (
    <div className="jk-status-card jk-special-notes-card">
      <div className="jk-special-notes-header">
        <span className="jk-special-notes-star">★</span>
        <h3 className="jk-status-card-title jk-special-notes-title">
          {isTa ? 'சிறப்புக் குறிப்புகள்' : 'Special Observations'}
        </h3>
      </div>

      <div className="jk-sn-tiles-grid">
        {specialNoteTiles.map((item) => (
          <div key={item.id} className={`jk-sn-tile ${item.variant}`}>
            <div className="jk-sn-tile-head">
              <span className="jk-sn-tile-icon">{item.icon}</span>
              <span className="jk-sn-tile-label">{item.label}</span>
            </div>
            <div className="jk-sn-tile-val">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
