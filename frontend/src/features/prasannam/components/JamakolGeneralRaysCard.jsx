import React from 'react';
import { JAMAKKOL_RASIS } from '../../../utils/jamakkol.utils';
import {
  GENERAL_RASI_RAYS,
  GENERAL_PLANET_RAYS,
  GENERAL_RAYS_UI_TEXT as UI_TEXT
} from '../constants/jamakol.constants';

/**
 * JamakolGeneralRaysCard
 * Displays General Rasi Kathir and Giraha Kathir in table format in a box container
 * Positioned right below the 3 Pillars banner (Udhayam, Aarudam, Kavippu).
 */
export default function JamakolGeneralRaysCard({ chartData, lang = 'ta' }) {
  const safeLang = (lang || 'ta').split('-')[0].toLowerCase();
  const text = UI_TEXT[safeLang] || UI_TEXT.ta;

  // Total sums
  const totalRasiRays = GENERAL_RASI_RAYS.reduce((acc, r) => acc + r.rays, 0); // 96
  const totalPlanetRays = GENERAL_PLANET_RAYS.reduce((acc, p) => acc + p.rays, 0); // 103

  // Current prasannam house identifiers
  const pillars = chartData?.pillars || {};
  const udhayamSign = pillars.udhayam?.signIndex !== undefined ? pillars.udhayam.signIndex : (chartData?.udhayam?.signIndex ?? -1);
  const aarudamSign = pillars.aarudam?.signIndex !== undefined ? pillars.aarudam.signIndex : (chartData?.aarudam?.signIndex ?? -1);
  const kavippuSign = pillars.kavippu?.signIndex !== undefined ? pillars.kavippu.signIndex : (chartData?.kavippu?.signIndex ?? -1);

  return (
    <div className="jk-general-rays-card" aria-label={text.cardTitle}>
      {/* Card Header */}
      <div className="jk-general-rays-header">
        <div className="jk-general-rays-title-group">
          <span className="jk-general-rays-icon">✨</span>
          <h3 className="jk-general-rays-title">{text.cardTitle}</h3>
        </div>
        <span className="jk-general-rays-badge">{text.cardBadge}</span>
      </div>

      {/* Dual Table Grid */}
      <div className="jk-general-rays-grid">
        {/* Table 1: General Rasi Kathir */}
        <div className="jk-general-rays-col">
          <div className="jk-general-rays-table-header">
            <h4 className="jk-general-rays-table-title">
              <span>♈</span> {text.rasiTableTitle}
            </h4>
            <span className="jk-general-rays-count-badge">
              {totalRasiRays} {text.raysUnit}
            </span>
          </div>

          <div className="jk-general-rays-table-wrap">
            <table className="jk-general-rays-table">
              <thead>
                <tr>
                  <th style={{ width: '36px' }}>{text.colNo}</th>
                  <th>{text.colRasi}</th>
                  <th>{text.colLord}</th>
                  <th style={{ width: '80px', textAlign: 'center' }}>{text.colRays}</th>
                </tr>
              </thead>
              <tbody>
                {GENERAL_RASI_RAYS.map((item, index) => {
                  const rasiMeta = JAMAKKOL_RASIS[item.id] || {};
                  const rasiName = rasiMeta[safeLang] || rasiMeta.ta || rasiMeta.en || '';
                  const lordName = safeLang === 'ta' ? (rasiMeta.lordTa || rasiMeta.lord) : (rasiMeta.lord || rasiMeta.lordTa || '');

                  const isUdhayam = item.id === udhayamSign;
                  const isAarudam = item.id === aarudamSign;
                  const isKavippu = item.id === kavippuSign;

                  return (
                    <tr
                      key={item.id}
                      className={isUdhayam ? 'row-udhayam' : isAarudam ? 'row-aarudam' : isKavippu ? 'row-kavippu' : ''}
                    >
                      <td className="jk-col-num">{index + 1}</td>
                      <td className="jk-col-name">
                        <span className="jk-name-main">{rasiName}</span>
                        {isUdhayam && <span className="jk-tag-pill tag-ud">{text.udhayamBadge}</span>}
                        {isAarudam && <span className="jk-tag-pill tag-ar">{text.aarudamBadge}</span>}
                        {isKavippu && <span className="jk-tag-pill tag-kv">{text.kavippuBadge}</span>}
                      </td>
                      <td className="jk-col-lord">{lordName}</td>
                      <td className="jk-col-ray">
                        <span className="jk-ray-pill">{item.rays}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="3" className="jk-total-label">{text.totalText}</td>
                  <td className="jk-total-val">
                    <span className="jk-ray-pill-total">{totalRasiRays}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Table 2: General Giraha Kathir */}
        <div className="jk-general-rays-col">
          <div className="jk-general-rays-table-header">
            <h4 className="jk-general-rays-table-title">
              <span>🪐</span> {text.planetTableTitle}
            </h4>
            <span className="jk-general-rays-count-badge">
              {totalPlanetRays} {text.raysUnit}
            </span>
          </div>

          <div className="jk-general-rays-table-wrap">
            <table className="jk-general-rays-table">
              <thead>
                <tr>
                  <th style={{ width: '36px' }}>{text.colNo}</th>
                  <th>{text.colPlanet}</th>
                  <th>{text.colCode}</th>
                  <th style={{ width: '80px', textAlign: 'center' }}>{text.colRays}</th>
                </tr>
              </thead>
              <tbody>
                {GENERAL_PLANET_RAYS.map((planet, index) => {
                  const pName = planet.names[safeLang] || planet.names.ta || planet.names.en;
                  const pCode = planet.shortCodes[safeLang] || planet.shortCodes.ta || planet.shortCodes.en;

                  return (
                    <tr
                      key={planet.key}
                      className={planet.isTimingPlanet ? 'row-timing' : ''}
                    >
                      <td className="jk-col-num">{index + 1}</td>
                      <td className="jk-col-name">
                        <span className="jk-name-main">{pName}</span>
                        {planet.isTimingPlanet && (
                          <span className="jk-tag-pill tag-time">{text.timingBadge}</span>
                        )}
                      </td>
                      <td className="jk-col-code">{pCode}</td>
                      <td className="jk-col-ray">
                        <span className={`jk-ray-pill ${planet.isTimingPlanet ? 'ray-time' : ''}`}>
                          {planet.rays}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="3" className="jk-total-label">{text.totalText}</td>
                  <td className="jk-total-val">
                    <span className="jk-ray-pill-total">{totalPlanetRays}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Quick Informational Box */}
          <div className="jk-general-rays-note">
            <div className="jk-note-title">
              <span>💡</span> <strong>{text.infoTitle}</strong>
            </div>
            <ul className="jk-note-list">
              <li>{text.infoPoint1}</li>
              <li>{text.infoPoint2}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
