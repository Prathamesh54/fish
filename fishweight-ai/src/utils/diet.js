/**
 * diet.js
 * Health assessment logic and protein diet recommendations
 * based on fish health status returned by the vision model.
 */

/**
 * Generates a list of health facts from the health_indicators object.
 *
 * @param {object} healthIndicators - From Claude Vision API response
 * @param {number} predictedWeight  - From MLR model (grams)
 * @param {string} species
 * @returns {Array<{ok: boolean, text: string}>}
 */
export function buildHealthFacts(healthIndicators, predictedWeight, species) {
  const h = healthIndicators;
  const facts = [];

  // Fin condition
  if (h.fin_condition === 'intact') {
    facts.push({ ok: true,  text: 'Fins intact — no signs of fin rot or physical damage' });
  } else {
    facts.push({ ok: false, text: 'Fin abnormality detected — possible fin rot or mechanical damage' });
  }

  // Scale condition
  if (h.scale_condition === 'normal') {
    facts.push({ ok: true,  text: 'Scale integrity appears normal' });
  } else {
    facts.push({ ok: false, text: 'Scale irregularities observed — possible parasitic infection or injury' });
  }

  // Coloration
  if (h.coloration === 'normal') {
    facts.push({ ok: true,  text: 'Body coloration within normal range for this species' });
  } else {
    facts.push({ ok: false, text: 'Abnormal coloration — may indicate stress, disease, or poor water quality' });
  }

  // Fulton's condition factor K
  const k = h.condition_factor_estimate;
  if (typeof k === 'number') {
    if (k >= 1.0 && k <= 1.8) {
      facts.push({ ok: true,  text: `Fulton's condition factor K ≈ ${k.toFixed(2)} — good body condition` });
    } else if (k < 1.0) {
      facts.push({ ok: false, text: `Fulton's K ≈ ${k.toFixed(2)} — below 1.0 suggests poor body condition` });
    } else {
      facts.push({ ok: true,  text: `Fulton's K ≈ ${k.toFixed(2)} — above average condition` });
    }
  }

  // Anomalies
  if (Array.isArray(h.anomalies) && h.anomalies.length > 0) {
    h.anomalies.forEach((anomaly) => {
      facts.push({ ok: false, text: anomaly });
    });
  }

  return facts;
}

/**
 * Returns a protein diet plan array for the given health label.
 *
 * @param {string} healthLabel - One of: Excellent, Healthy, Fair, Poor, Diseased
 * @returns {Array<{title: string, description: string}>}
 */
export function getDietPlan(healthLabel) {
  const plans = {
    Excellent: [
      {
        title: 'High-quality protein maintenance (20–25% of diet)',
        description: 'Lean white fish fillets, krill, or high-grade pellets — maintain current feeding regimen as the fish is in excellent condition.',
      },
      {
        title: 'Omega-3 enriched supplements',
        description: 'Add 5–10% fatty acid supplements to support long-term cardiovascular, brain, and immune health.',
      },
      {
        title: 'Natural live food rotation',
        description: 'Weekly inclusion of bloodworms, daphnia, or brine shrimp for behavioral enrichment and micronutrient variety.',
      },
    ],

    Healthy: [
      {
        title: 'Balanced protein diet (18–22% protein)',
        description: 'Quality commercial fish food with 40–45% protein content. Feed approximately 1–2% of body weight per day.',
      },
      {
        title: 'Vitamin-mineral supplementation',
        description: 'Ensure adequate dietary Vitamin C and E to support immune function, tissue repair, and scale integrity.',
      },
      {
        title: 'Probiotic-enriched feed',
        description: 'Include fermented or probiotic feeds weekly to maintain healthy gut flora and improve nutrient absorption.',
      },
    ],

    Fair: [
      {
        title: 'High-protein recovery diet (25–30%)',
        description: 'Switch temporarily to high-protein feeds — krill meal or fishmeal-based pellets with ≥45% protein content.',
      },
      {
        title: 'Immune-boosting supplements',
        description: 'Beta-glucan and Vitamin C (ascorbic acid) supplementation to strengthen the immune response and support recovery.',
      },
      {
        title: 'Frequent small feedings',
        description: 'Provide 4–5 small meals daily rather than 1–2 large ones to reduce digestive stress and improve absorption.',
      },
      {
        title: 'Water quality improvement',
        description: 'Check ammonia, pH, nitrite, and dissolved oxygen levels — poor health often correlates with suboptimal water conditions.',
      },
    ],

    Poor: [
      {
        title: 'Therapeutic high-protein diet',
        description: 'Use medicated or therapeutic feeds with 50%+ protein. Consult a fish health professional before changing the feeding protocol.',
      },
      {
        title: 'Amino acid supplementation',
        description: 'Direct supplementation of lysine and methionine to support tissue repair, muscle recovery, and immune rebuilding.',
      },
      {
        title: 'Antibacterial feed additives (if applicable)',
        description: 'If bacterial infection is suspected, consider antibiotic-infused feed under veterinary guidance only.',
      },
      {
        title: 'Reduce feeding stress',
        description: 'Minimize handling and environmental disturbances. Feed small amounts every 6 hours in clean, well-oxygenated water.',
      },
    ],

    Diseased: [
      {
        title: 'Immediate veterinary consultation required',
        description: 'Do not introduce new foods. Isolate the specimen immediately and consult a qualified aquatic veterinarian.',
      },
      {
        title: 'Medicated feed protocol only',
        description: 'Only use feeds prescribed or approved by a qualified fish health professional. Do not self-medicate.',
      },
      {
        title: 'Supportive electrolyte nutrition',
        description: 'If feeding is possible, use electrolyte-balanced liquid nutrition to maintain basic metabolic function during illness.',
      },
      {
        title: 'Quarantine and daily monitoring',
        description: 'Keep isolated from other fish. Monitor weight, behavior, and appearance daily. Document all changes for the vet.',
      },
    ],
  };

  return plans[healthLabel] || plans.Healthy;
}

/**
 * Returns the CSS color for the health bar based on score.
 * @param {number} score - 0 to 100
 * @returns {string} CSS color value
 */
export function getHealthBarColor(score) {
  if (score >= 75) return '#0d9e75'; // teal — good
  if (score >= 50) return '#ef9f27'; // amber — fair
  return '#e24b4a';                  // red — poor
}

/**
 * Returns the badge class for a health label.
 * @param {string} label
 * @returns {string}
 */
export function getHealthBadgeClass(label) {
  const map = {
    Excellent: 'badge-teal',
    Healthy:   'badge-green',
    Fair:      'badge-amber',
    Poor:      'badge-red',
    Diseased:  'badge-red',
  };
  return map[label] || 'badge-amber';
}
