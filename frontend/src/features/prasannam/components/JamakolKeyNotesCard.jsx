import React, { useMemo } from 'react';
import { calculateJamakkolKeyNotes } from '../../../utils/jamakkol.utils';

/**
 * Splits multi-pair standing aspect text "(A -> B, C), (D -> E)" into clean display lines
 * with Unicode arrows while preserving single values or "None / இல்லை".
 */
function renderAspectPairs(rawValue, noneLabel) {
  if (!rawValue || rawValue === noneLabel || rawValue === 'None' || rawValue === 'இல்லை') {
    return <span className="jk-kn-muted">{rawValue || noneLabel}</span>;
  }

  const formatted = String(rawValue).replace(/\s*->\s*/g, ' → ');
  const groupMatches = formatted.match(/\([^)]+\)/g);

  if (groupMatches && groupMatches.length > 0) {
    return (
      <div className="jk-kn-pair-list">
        {groupMatches.map((grp, idx) => (
          <span key={idx} className="jk-kn-pair-chip">
            {grp.replace(/^\(|\)$/g, '')}
          </span>
        ))}
      </div>
    );
  }

  return <span>{formatted}</span>;
}

/**
 * Renders comma-separated Gochara & Jama standing planets as compact styled chips.
 */
function renderStandingPlanetBadges(rawValue, noneLabel) {
  if (!rawValue || rawValue === noneLabel || rawValue === 'None' || rawValue === 'இல்லை') {
    return <span className="jk-kn-muted">{rawValue || noneLabel}</span>;
  }

  const tokens = String(rawValue)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    return <span className="jk-kn-muted">{noneLabel}</span>;
  }

  return (
    <div className="jk-kn-standing-chips">
      {tokens.map((token, idx) => {
        const isJama = /^(ஜா\.|ja\.)/i.test(token);
        return (
          <span
            key={idx}
            className={`jk-kn-planet-chip ${isJama ? 'is-jama' : 'is-gochara'}`}
          >
            {token}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Renders comma-separated planet lists or highlights None / இல்லை cleanly.
 */
function renderPlanetList(rawValue, noneLabel) {
  if (!rawValue || rawValue === noneLabel || rawValue === 'None' || rawValue === 'இல்லை') {
    return <span className="jk-kn-muted">{rawValue || noneLabel}</span>;
  }
  return <span>{rawValue}</span>;
}

/**
 * JamakolKeyNotesCard (முக்கிய பிரசன்ன குறிப்புகள்)
 * Displays the essential observation points in an optimized
 * compact tile card layout with short-form labels.
 */
export default function JamakolKeyNotesCard({ chartData, lang = 'ta' }) {
  const isTa = lang === 'ta';
  const noneLabel = isTa ? 'இல்லை' : 'None';

  const notes = useMemo(() => {
    if (!chartData) return null;
    const computed = calculateJamakkolKeyNotes(chartData, lang);
    const existing =
      (isTa && chartData.keyNotesTa?.udhayamApproachingPlanet && chartData.keyNotesTa) ||
      (!isTa && chartData.keyNotesEn?.udhayamApproachingPlanet && chartData.keyNotesEn) ||
      (chartData.keyNotes?.udhayamApproachingPlanet && chartData.keyNotes);

    if (existing) {
      return { ...computed, ...existing };
    }
    return computed;
  }, [chartData, lang, isTa]);

  if (!notes) return null;

  const pillarTiles = [
    {
      id: 'udhayam',
      themeClass: 'tile-udhayam',
      title: isTa ? 'உதயம்' : 'Udhayam',
      badge: isTa ? 'கேட்பவர்' : 'Querent',
      rows: [
        {
          label: isTa ? 'அடுத்து தொட போவது' : 'Next Touch Planet',
          fullLabel: isTa ? 'உதயம் அடுத்ததாக தொட இருக்கும் கிரகம்' : 'Next planet Udhayam will touch',
          valClass: 'jk-val-touch',
          content: renderPlanetList(notes.udhayamNextTouch, noneLabel)
        },
        {
          label: isTa ? 'நோக்கி வருவது' : 'Approaching Jama Planet',
          fullLabel: isTa ? 'உதயத்தை நோக்கி வரும் ஜாம கிரகம்' : 'Jama Planet approaching Udhayam',
          valClass: 'jk-val-touch',
          content: renderPlanetList(notes.udhayamApproachingPlanet, noneLabel)
        },
        {
          label: isTa ? 'நின்ற கிரகங்கள்' : 'Standing Planets',
          fullLabel: isTa
            ? 'உதயத்தில் நின்ற / இருக்கும் கோச்சார மற்றும் ஜாம கிரகங்கள்'
            : 'Gochara & Jama planets located in Udhayam',
          valClass: 'jk-val-standing',
          content: renderStandingPlanetBadges(notes.udhayamStandingPlanets, noneLabel)
        },
        {
          label: isTa ? 'பார்க்கும் கிரகங்கள்' : 'Aspecting',
          fullLabel: isTa ? 'உதயத்தை பார்க்கும் கிரகங்கள்' : 'Planets aspecting Udhayam',
          valClass: 'jk-val-aspects',
          content: renderPlanetList(notes.udhayamAspectingPlanets, noneLabel)
        },
        {
          label: isTa ? 'நின்ற கிரக பார்வை' : 'Standing Aspects',
          fullLabel: isTa ? 'உதயத்தில் நின்ற கிரகம் பார்க்கும் கிரகங்கள்' : 'Planets in Udhayam aspecting',
          valClass: 'jk-val-pairs',
          isBlock: true,
          content: renderAspectPairs(notes.udhayamStandingAspects, noneLabel)
        }
      ]
    },
    {
      id: 'aarudam',
      themeClass: 'tile-aarudam',
      title: isTa ? 'ஆருடம்' : 'Aarudam',
      badge: isTa ? 'காரியம்' : 'Outcome',
      rows: [
        {
          label: isTa ? 'அடுத்து தொட போவது' : 'Next Touch Planet',
          fullLabel: isTa ? 'ஆருடம் அடுத்ததாக தொட இருக்கும் கிரகம்' : 'Next planet Aarudam will touch',
          valClass: 'jk-val-touch',
          content: renderPlanetList(notes.aarudamNextTouch, noneLabel)
        },
        {
          label: isTa ? 'நோக்கி வருவது' : 'Approaching Jama Planet',
          fullLabel: isTa ? 'ஆரூடத்தை நோக்கி வரும் ஜாம கிரகம்' : 'Jama Planet approaching Aarudam',
          valClass: 'jk-val-touch',
          content: renderPlanetList(notes.aarudamApproachingPlanet, noneLabel)
        },
        {
          label: isTa ? 'நின்ற கிரகங்கள்' : 'Standing Planets',
          fullLabel: isTa
            ? 'ஆருடத்தில் நின்ற / இருக்கும் கோச்சார மற்றும் ஜாம கிரகங்கள்'
            : 'Gochara & Jama planets located in Aarudam',
          valClass: 'jk-val-standing',
          content: renderStandingPlanetBadges(notes.aarudamStandingPlanets, noneLabel)
        },
        {
          label: isTa ? 'பார்க்கும் கிரகங்கள்' : 'Aspecting',
          fullLabel: isTa ? 'ஆருடத்தை பார்க்கும் கிரகங்கள்' : 'Planets aspecting Aarudam',
          valClass: 'jk-val-aspects',
          content: renderPlanetList(notes.aarudamAspectingPlanets, noneLabel)
        },
        {
          label: isTa ? 'நின்ற கிரக பார்வை' : 'Standing Aspects',
          fullLabel: isTa ? 'ஆருடத்தில் நின்ற கிரகம் பார்க்கும் கிரகங்கள்' : 'Planets in Aarudam aspecting',
          valClass: 'jk-val-pairs',
          isBlock: true,
          content: renderAspectPairs(notes.aarudamStandingAspects, noneLabel)
        }
      ]
    },
    {
      id: 'kavippu',
      themeClass: 'tile-kavippu',
      title: isTa ? 'கவிப்பு' : 'Kavippu',
      badge: isTa ? 'தடை' : 'Obstacle',
      rows: [
        {
          label: isTa ? 'அடுத்து தொட போவது' : 'Next Touch Planet',
          fullLabel: isTa ? 'கவிப்பு அடுத்ததாக தொட இருக்கும் கிரகம்' : 'Next planet Kavippu will touch',
          valClass: 'jk-val-touch',
          content: notes.kavippuNextTouchPlanet ? (
            <span className="jk-kn-touch-wrap">
              <span>{notes.kavippuNextTouchPlanet} {notes.kavippuNextTouchDegree}</span>
              {notes.kavippuNextTouchRetro && (
                <span className="jk-kn-retro-badge">{notes.kavippuNextTouchRetro}</span>
              )}
            </span>
          ) : (
            renderPlanetList(notes.kavippuNextTouch, noneLabel)
          )
        },
        {
          label: isTa ? 'நோக்கி வருவது' : 'Approaching Jama Planet',
          fullLabel: isTa ? 'கவிப்பை நோக்கி வரும் ஜாம கிரகம்' : 'Jama Planet approaching Kavippu',
          valClass: 'jk-val-touch',
          content: renderPlanetList(notes.kavippuApproachingPlanet, noneLabel)
        },
        {
          label: isTa ? 'நின்ற கிரகங்கள்' : 'Standing Planets',
          fullLabel: isTa
            ? 'கவிப்பில் நின்ற / இருக்கும் கோச்சார மற்றும் ஜாம கிரகங்கள்'
            : 'Gochara & Jama planets located in Kavippu',
          valClass: 'jk-val-standing',
          content: renderStandingPlanetBadges(notes.kavippuStandingPlanets, noneLabel)
        },
        {
          label: isTa ? 'பார்க்கும் கிரகங்கள்' : 'Aspecting',
          fullLabel: isTa ? 'கவிப்பை பார்க்கும் கிரகங்கள்' : 'Planets aspecting Kavippu',
          valClass: 'jk-val-aspects',
          content: renderPlanetList(notes.kavippuAspectingPlanets, noneLabel)
        },
        {
          label: isTa ? 'நின்ற கிரக பார்வை' : 'Standing Aspects',
          fullLabel: isTa ? 'கவிப்பில் நின்ற கிரகம் பார்க்கும் கிரகங்கள்' : 'Planets in Kavippu aspecting',
          valClass: 'jk-val-pairs',
          isBlock: true,
          content: renderAspectPairs(notes.kavippuStandingAspects, noneLabel)
        }
      ]
    }
  ];

  return (
    <div className="jk-key-notes-card">
      <div className="jk-key-notes-header">
        <span className="jk-key-notes-icon">📖</span>
        <h3 className="jk-key-notes-title">
          {isTa ? 'முக்கிய பிரசன்ன குறிப்புகள்' : 'Key Prasanna Notes'}
        </h3>
      </div>

      <div className="jk-key-notes-content">
        {/* 2x2 Tile Cards Grid: Row 1 [1. Distance, 2. Udhayam], Row 2 [3. Aarudam, 4. Kavippu] */}
        <div className="jk-kn-tiles-grid">
          {/* Tile 1: House Distance */}
          <div className="jk-kn-tile tile-distance">
            <div className="jk-kn-tile-header">
              <span className="jk-kn-tile-title">
                {isTa ? 'பாவக இடைவெளி' : 'House Distance'}
              </span>
              <span className="jk-kn-tile-badge">
                {isTa ? 'உதயம் ↔ ஆருடம்' : 'Udhayam ↔ Aarudam'}
              </span>
            </div>

            <div className="jk-kn-tile-body jk-kn-dist-body">
              <div
                className="jk-kn-item jk-kn-dist-item"
                title={isTa ? 'உதயத்திலிருந்து ஆருடம் உள்ள இடம்' : 'House of Aarudam from Udhayam'}
              >
                <span className="jk-kn-label">
                  {isTa ? 'உதயம் → ஆருடம்' : 'Udhayam → Aarudam'}
                </span>
                <span className="jk-kn-dist-num">{notes.arudamFromUdhayam}</span>
              </div>

              <div
                className="jk-kn-item jk-kn-dist-item"
                title={isTa ? 'ஆருடத்திலிருந்து உதயம் உள்ள இடம்' : 'House of Udhayam from Aarudam'}
              >
                <span className="jk-kn-label">
                  {isTa ? 'ஆருடம் → உதயம்' : 'Aarudam → Udhayam'}
                </span>
                <span className="jk-kn-dist-num">{notes.udhayamFromArudam}</span>
              </div>
            </div>
          </div>

          {/* Tiles 2-4: Udhayam, Aarudam & Kavippu */}
          {pillarTiles.map((tile) => (
            <div key={tile.id} className={`jk-kn-tile ${tile.themeClass}`}>
              <div className="jk-kn-tile-header">
                <span className="jk-kn-tile-title">{tile.title}</span>
                <span className="jk-kn-tile-badge">{tile.badge}</span>
              </div>

              <div className="jk-kn-tile-body">
                {tile.rows.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className={`jk-kn-item ${row.isBlock ? 'is-block' : ''}`}
                    title={row.fullLabel}
                  >
                    <span className="jk-kn-label">{row.label}</span>
                    <div className={`jk-kn-val ${row.valClass}`}>
                      {row.content}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
