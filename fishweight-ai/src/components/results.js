/**
 * results.js
 * Renders all result cards into the results container element.
 * Depends on: model.js, diet.js
 */

import { predictWeight, getFormulaDisplay } from '../utils/model.js';
import { buildHealthFacts, getDietPlan, getHealthBarColor, getHealthBadgeClass } from '../utils/diet.js';

/**
 * Renders the full analysis results into the given container.
 *
 * @param {HTMLElement} container - Results section element
 * @param {object} data           - Parsed Claude Vision API response
 */
export function renderResults(container, data) {
  const m = data.measurements;
  const h = data.health_indicators;

  const weight      = predictWeight(data.top_species, m);
  const healthFacts = buildHealthFacts(h, weight, data.top_species);
  const dietPlan    = getDietPlan(h.health_label);
  const barColor    = getHealthBarColor(h.health_score);
  const hBadgeClass = getHealthBadgeClass(h.health_label);

  container.innerHTML = `
    ${renderSpeciesCard(data)}
    ${renderMeasurementsCard(m, data.measurement_confidence, data.notes)}
    ${renderWeightCard(weight)}
    ${renderHealthCard(h, healthFacts, barColor, hBadgeClass)}
    ${renderDietCard(h.health_label, dietPlan)}
    <button class="btn-secondary" id="reset-btn">← Analyze Another Fish</button>
  `;
}

/* ---- Private card renderers ---- */

function renderSpeciesCard(data) {
  const barsHtml = data.species_predictions
    .map(
      (s) => `
      <div class="species-row">
        <span class="species-name">${s.species}</span>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="conf-bar-bg">
            <div class="conf-bar-fill" style="width:${Math.round(s.confidence * 100)}%"></div>
          </div>
          <span class="conf-pct">${Math.round(s.confidence * 100)}%</span>
        </div>
      </div>`
    )
    .join('');

  const featuresHtml =
    data.visible_features && data.visible_features.length
      ? `<div class="features-row">
           ${data.visible_features.map((f) => `<span class="badge badge-blue">${f}</span>`).join('')}
         </div>`
      : '';

  return `
    <div class="card">
      <div class="card-title">
        Species Identification
        <span class="badge badge-teal">${data.top_species}</span>
      </div>
      ${barsHtml}
      ${featuresHtml}
    </div>`;
}

function renderMeasurementsCard(m, confidence, notes) {
  const confBadge = {
    high:   'badge-teal',
    medium: 'badge-amber',
    low:    'badge-red',
  }[confidence] || 'badge-amber';

  const aspectRatio = (m.Height_cm / m.Length1_cm).toFixed(2);

  return `
    <div class="card">
      <div class="card-title">
        Estimated Measurements
        <span class="badge ${confBadge}">${confidence || 'medium'} confidence</span>
      </div>
      <div class="meas-grid">
        <div class="meas-cell">
          <div class="meas-label">Length 1 (vertical)</div>
          <div class="meas-value">${m.Length1_cm.toFixed(1)}<span class="meas-unit"> cm</span></div>
        </div>
        <div class="meas-cell">
          <div class="meas-label">Length 2 (diagonal)</div>
          <div class="meas-value">${m.Length2_cm.toFixed(1)}<span class="meas-unit"> cm</span></div>
        </div>
        <div class="meas-cell">
          <div class="meas-label">Length 3 (cross)</div>
          <div class="meas-value">${m.Length3_cm.toFixed(1)}<span class="meas-unit"> cm</span></div>
        </div>
        <div class="meas-cell">
          <div class="meas-label">Height (no fins)</div>
          <div class="meas-value">${m.Height_cm.toFixed(1)}<span class="meas-unit"> cm</span></div>
        </div>
        <div class="meas-cell">
          <div class="meas-label">Width (no gills)</div>
          <div class="meas-value">${m.Width_cm.toFixed(1)}<span class="meas-unit"> cm</span></div>
        </div>
        <div class="meas-cell">
          <div class="meas-label">Aspect ratio</div>
          <div class="meas-value">${aspectRatio}</div>
        </div>
      </div>
      ${notes ? `<div class="formula-note">${notes}</div>` : ''}
    </div>`;
}

function renderWeightCard(weight) {
  return `
    <div class="card">
      <div class="card-title">Weight Prediction</div>
      <div class="weight-box">
        <div class="weight-value">${weight.toLocaleString()}g</div>
        <div class="weight-label">Predicted weight via species-specific MLR model</div>
      </div>
      <div class="formula-note">
        ${getFormulaDisplay()}
        — Species-specific coefficients derived from Kaggle Fish Market Dataset
      </div>
    </div>`;
}

function renderHealthCard(h, facts, barColor, hBadgeClass) {
  const factsHtml = facts
    .map(
      (f) => `
      <div class="health-row">
        <div class="health-dot" style="background:${f.ok ? '#0d9e75' : '#e24b4a'}"></div>
        <div class="health-text">${f.text}</div>
      </div>`
    )
    .join('');

  return `
    <div class="card">
      <div class="card-title">
        Health Assessment
        <span class="badge ${hBadgeClass}">${h.health_label}</span>
        <span class="badge badge-blue">Score: ${h.health_score}/100</span>
      </div>
      <div class="health-bar-bg">
        <div class="health-bar-fill" style="width:${h.health_score}%;background:${barColor}"></div>
      </div>
      ${factsHtml}
    </div>`;
}

function renderDietCard(healthLabel, dietPlan) {
  const itemsHtml = dietPlan
    .map(
      (item) => `
      <div class="diet-item">
        <div class="diet-title">${item.title}</div>
        <div class="diet-desc">${item.description}</div>
      </div>`
    )
    .join('');

  return `
    <div class="card">
      <div class="card-title">
        Protein Diet Recommendation
        <span class="badge badge-amber">${healthLabel} Protocol</span>
      </div>
      ${itemsHtml}
    </div>`;
}
