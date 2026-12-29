import React, { useMemo } from 'react';
import { JAMAKKOL_RASIS } from '../../../utils/jamakkol.utils';
import {
  SIGN_LORDS,
  EXALTATIONS,
  DEBILITATIONS,
  OWN_SIGNS,
  normalizePlanetKey,
  getPlanetDisplayName as getPlanetName
} from '../constants/jamakol.constants';

// Helper: Get localized Rasi sign name
function getRasiName(signIndex, lang = 'ta') {
  if (signIndex === undefined || signIndex === null || signIndex < 0 || signIndex > 11) return '-';
  const r = JAMAKKOL_RASIS[signIndex];
  if (!r) return '-';
  return r[lang] || r.ta || r.en || `Rasi ${signIndex + 1}`;
}

// Calculate dignities (ஆட்சி / உச்சம் / நீசம் / வக்ரம் / திக்பலம்)
function calculateDignity(planetRaw, signIndex, isRetrograde = false, udhayamSignIndex = null, lang = 'ta') {
  const isTa = lang === 'ta';
  const key = normalizePlanetKey(planetRaw);
  if (!key || signIndex === undefined || signIndex === null) return '-';

  const dignities = [];

  // Exaltation (உச்சம்)
  if (EXALTATIONS[key] === signIndex) {
    dignities.push(isTa ? 'உச்சம்' : 'Exalted');
  }
  // Debilitation (நீசம்)
  else if (DEBILITATIONS[key] === signIndex) {
    dignities.push(isTa ? 'நீசம்' : 'Debilitated');
  }
  // Moolatrikona (மூலத்திரிகோணம்) for Sun in Leo
  else if (key === 'sun' && signIndex === 4) {
    dignities.push(isTa ? 'மூலத்திரிகோணம்' : 'Moolatrikona');
  }
  // Own sign (ஆட்சி)
  else if (OWN_SIGNS[key] && OWN_SIGNS[key].includes(signIndex)) {
    dignities.push(isTa ? 'ஆட்சி' : 'Own');
  }

  // Digbala (திக்பலம்) relative to Udhayam:
  // 1st house (Udhayam): Jupiter (குரு), Mercury (புதன்)
  // 4th house from Udhayam: Moon (சந்திரன்), Venus (சுக்கிரன்)
  // 7th house from Udhayam: Saturn (சனி)
  // 10th house from Udhayam: Sun (சூரியன்), Mars (செவ்வாய்)
  if (udhayamSignIndex !== null && udhayamSignIndex !== undefined) {
    const houseFromUdhayam = ((signIndex - udhayamSignIndex + 12) % 12) + 1;
    if (houseFromUdhayam === 1 && ['jupiter', 'mercury'].includes(key)) {
      dignities.push(isTa ? 'திக்பலம்' : 'Digbala');
    } else if (houseFromUdhayam === 4 && ['moon', 'venus'].includes(key)) {
      dignities.push(isTa ? 'திக்பலம்' : 'Digbala');
    } else if (houseFromUdhayam === 7 && key === 'saturn') {
      dignities.push(isTa ? 'திக்பலம்' : 'Digbala');
    } else if (houseFromUdhayam === 10 && ['sun', 'mars'].includes(key)) {
      dignities.push(isTa ? 'திக்பலம்' : 'Digbala');
    }
  }

  // Retrograde (வக்ரம்)
  if (isRetrograde) {
    dignities.push(isTa ? 'வக்ரம்' : 'Retrograde');
  }

  return dignities.length > 0 ? dignities.join(', ') : '-';
}

/**
 * JamakolPlanetaryStatusTables
 * Displays:
 * Table 1: உதயம், ஆரூடம், கவிப்பு வீடுகளில் நின்ற கிரகங்களின் நிலை
 * Table 2: உதய, ஆரூட, கவிப்பு அதிபதிகளின் நிலை
 */
export default function JamakolPlanetaryStatusTables({ chartData, lang = 'ta' }) {
  const isTa = lang === 'ta';

  const tableData = useMemo(() => {
    if (!chartData) return { table1Rows: [], table2Rows: [] };

    const pillars = chartData.pillars || {};
    const udhayam = pillars.udhayam || {};
    const aarudam = pillars.aarudam || {};
    const kavippu = pillars.kavippu || {};
    const rasiGrid = chartData.rasiGrid || [];
    const jamaPlanets = chartData.jamaPlanets || {};

    const udhayamSign = udhayam.signIndex !== undefined ? udhayam.signIndex : 3;
    const aarudamSign = aarudam.signIndex !== undefined ? aarudam.signIndex : 7;
    const kavippuSign = kavippu.signIndex !== undefined ? kavippu.signIndex : 9;

    // Helper to find Gochara placement of a planet
    const findGochara = (targetKey) => {
      const cleanTarget = normalizePlanetKey(targetKey);
      for (let s = 0; s < 12; s++) {
        const cell = rasiGrid[s] || [];
        for (const p of cell) {
          if (p.isSubPlanet || p.isSpecialPrasannam || p.isLagna) continue;
          const pKey = normalizePlanetKey(p.name);
          if (pKey === cleanTarget) {
            return {
              signIndex: s,
              isRetrograde: Boolean(p.isRetrograde || p.symbol?.includes('*')),
              raw: p
            };
          }
        }
      }
      return null;
    };

    // Helper to find Jama placement of a planet
    const findJama = (targetKey) => {
      const cleanTarget = normalizePlanetKey(targetKey);
      const list = Object.values(jamaPlanets || {});
      for (const jp of list) {
        const jpKey = normalizePlanetKey(jp.name || jp.key);
        if (jpKey === cleanTarget) {
          const s = jp.signIndex !== undefined ? jp.signIndex : jp.sign;
          return {
            signIndex: s,
            isRetrograde: false,
            raw: jp
          };
        }
      }
      return null;
    };

    // -------------------------------------------------------------
    // Table 1: Planets in Udhayam, Aarudam, Kavippu signs
    // -------------------------------------------------------------
    const pillarList = [
      {
        key: 'udhayam',
        signIndex: udhayamSign,
        label: isTa ? `உதயம் (${getRasiName(udhayamSign, lang)})` : `Udhayam (${getRasiName(udhayamSign, lang)})`
      },
      {
        key: 'aarudam',
        signIndex: aarudamSign,
        label: isTa ? `ஆரூடம் (${getRasiName(aarudamSign, lang)})` : `Aarudam (${getRasiName(aarudamSign, lang)})`
      },
      {
        key: 'kavippu',
        signIndex: kavippuSign,
        label: isTa ? `கவிப்பு (${getRasiName(kavippuSign, lang)})` : `Kavippu (${getRasiName(kavippuSign, lang)})`
      }
    ];

    const table1Rows = [];

    pillarList.forEach((pillar) => {
      const s = pillar.signIndex;

      // 1. Gochara planets in this sign
      const gocharaInSign = (rasiGrid[s] || []).filter(
        (p) => !p.isSubPlanet && !p.isSpecialPrasannam && !p.isLagna
      );

      // 2. Jama planets in this sign
      const jamaInSign = Object.values(jamaPlanets || {}).filter(
        (jp) => (jp.signIndex !== undefined ? jp.signIndex : jp.sign) === s
      );

      if (gocharaInSign.length === 0 && jamaInSign.length === 0) {
        table1Rows.push({
          pillarText: pillar.label,
          planetText: '-',
          typeText: '-',
          dignityText: '-'
        });
      } else {
        // Gochara planets first
        gocharaInSign.forEach((gp) => {
          const isRetro = Boolean(gp.isRetrograde || gp.symbol?.includes('*'));
          const dig = calculateDignity(gp.name, s, isRetro, udhayamSign, lang);
          table1Rows.push({
            pillarText: pillar.label,
            planetText: getPlanetName(gp.name, lang),
            typeText: isTa ? 'கோச்சாரம்' : 'Transit',
            dignityText: dig
          });
        });

        // Jama planets second
        jamaInSign.forEach((jp) => {
          const dig = calculateDignity(jp.name || jp.key, s, false, udhayamSign, lang);
          table1Rows.push({
            pillarText: pillar.label,
            planetText: getPlanetName(jp.name || jp.key, lang),
            typeText: isTa ? 'ஜாமம்' : 'Jamam',
            dignityText: dig
          });
        });
      }
    });

    // -------------------------------------------------------------
    // Table 2: Status of Udhayam, Aarudam, Kavippu Sign Lords
    // -------------------------------------------------------------
    const table2Rows = [];

    const lordTargets = [
      {
        titleTa: 'உதயம் அதிபதி',
        titleEn: 'Udhayam Lord',
        signIndex: udhayamSign
      },
      {
        titleTa: 'ஆரூடம் அதிபதி',
        titleEn: 'Aarudam Lord',
        signIndex: aarudamSign
      },
      {
        titleTa: 'கவிப்பு அதிபதி',
        titleEn: 'Kavippu Lord',
        signIndex: kavippuSign
      }
    ];

    lordTargets.forEach((t) => {
      const lordPlanetKey = SIGN_LORDS[t.signIndex] || 'mars';
      const lordDisplayName = getPlanetName(lordPlanetKey, lang);
      const rowTitle = isTa ? t.titleTa : t.titleEn;

      // 1. Gochara row
      const gPos = findGochara(lordPlanetKey);
      const gSign = gPos ? gPos.signIndex : null;
      const gSignName = gSign !== null ? getRasiName(gSign, lang) : '-';
      const gDig = gSign !== null ? calculateDignity(lordPlanetKey, gSign, gPos?.isRetrograde, udhayamSign, lang) : '-';

      table2Rows.push({
        lordTitle: rowTitle,
        planetName: lordDisplayName,
        signName: gSignName,
        typeText: isTa ? 'கோச்சாரம்' : 'Transit',
        dignityText: gDig
      });

      // 2. Jama row
      const jPos = findJama(lordPlanetKey);
      const jSign = jPos ? jPos.signIndex : null;
      const jSignName = jSign !== null ? getRasiName(jSign, lang) : '-';
      const jDig = jSign !== null ? calculateDignity(lordPlanetKey, jSign, false, udhayamSign, lang) : '-';

      table2Rows.push({
        lordTitle: rowTitle,
        planetName: lordDisplayName,
        signName: jSignName,
        typeText: isTa ? 'ஜாமம்' : 'Jamam',
        dignityText: jDig
      });
    });

    return { table1Rows, table2Rows };
  }, [chartData, lang, isTa]);

  if (!chartData) return null;

  return (
    <div className="jk-planetary-status-section">
      {/* ========================================================
          Card 1: உதயம், ஆரூடம், கவிப்பு வீடுகளில் நின்ற கிரகங்களின் நிலை
          ======================================================== */}
      <div className="jk-status-card">
        <h3 className="jk-status-card-title">
          {isTa
            ? 'உதயம், ஆரூடம், கவிப்பு வீடுகளில் நின்ற கிரகங்களின் நிலை'
            : 'Status of Planets in Udhayam, Aarudam, Kavippu Signs'}
        </h3>
        <div className="jk-status-table-wrap">
          <table className="jk-status-table jk-table-t1">
            <thead>
              <tr>
                <th>{isTa ? 'புள்ளி' : 'Point / Pillar'}</th>
                <th>{isTa ? 'கிரகம்' : 'Planet'}</th>
                <th>{isTa ? 'கோச்சாரம் / ஜாமம்' : 'Transit / Jamam'}</th>
                <th>{isTa ? 'நிலைகள் (ஆட்சி/உச்சம்/வக்ரம்...)' : 'Dignity (Own/Exalted/Retro...)'}</th>
              </tr>
            </thead>
            <tbody>
              {tableData.table1Rows.map((row, idx) => {
                const isDash = row.dignityText === '-';
                return (
                  <tr key={idx}>
                    <td className="jk-cell-pillar">{row.pillarText}</td>
                    <td className="jk-cell-planet">{row.planetText}</td>
                    <td className="jk-cell-type">{row.typeText}</td>
                    <td className={`jk-cell-dignity-t1 ${isDash ? 'dash' : ''}`}>
                      {row.dignityText}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================
          Card 2: உதய, ஆரூட, கவிப்பு அதிபதிகளின் நிலை
          ======================================================== */}
      <div className="jk-status-card">
        <h3 className="jk-status-card-title">
          {isTa
            ? 'உதய, ஆரூட, கவிப்பு அதிபதிகளின் நிலை'
            : 'Status of Udhayam, Aarudam, Kavippu Sign Lords'}
        </h3>
        <div className="jk-status-table-wrap">
          <table className="jk-status-table jk-table-t2">
            <thead>
              <tr>
                <th>{isTa ? 'அதிபதி' : 'Sign Lord'}</th>
                <th>{isTa ? 'கிரகம்' : 'Planet'}</th>
                <th>{isTa ? 'நின்ற ராசி' : 'Posited Sign'}</th>
                <th>{isTa ? 'கோச்சாரம் / ஜாமம்' : 'Transit / Jamam'}</th>
                <th>{isTa ? 'நிலைகள்' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {tableData.table2Rows.map((row, idx) => {
                const isDash = row.dignityText === '-';
                return (
                  <tr key={idx}>
                    <td className="jk-cell-pillar">{row.lordTitle}</td>
                    <td className="jk-cell-planet">{row.planetName}</td>
                    <td className="jk-cell-sign">{row.signName}</td>
                    <td className="jk-cell-type">{row.typeText}</td>
                    <td className={`jk-cell-dignity-t2 ${isDash ? 'dash' : ''}`}>
                      {row.dignityText}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
