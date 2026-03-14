/**
 * pipeline.js
 * Manages the 5-step pipeline indicator at the top of the app.
 * Steps: Upload → Species ID → Measurements → Weight → Health & Diet
 */

export const STEPS = {
  UPLOAD:       1,
  SPECIES:      2,
  MEASUREMENTS: 3,
  WEIGHT:       4,
  HEALTH:       5,
};

/**
 * Sets all pipeline steps up to and including `stepNumber` as active.
 * @param {number} stepNumber - 1 to 5
 */
export function setStep(stepNumber) {
  for (let i = 1; i <= 5; i++) {
    const el = document.getElementById(`step-${i}`);
    if (el) el.classList.toggle('active', i <= stepNumber);
  }
}

/**
 * Resets all pipeline steps to inactive.
 */
export function resetSteps() {
  setStep(0);
}

/**
 * Renders the pipeline HTML into a container element.
 * @param {HTMLElement} container
 */
export function renderPipeline(container) {
  const steps = [
    { id: 1, label: '📷 Upload' },
    { id: 2, label: '🔍 Species ID' },
    { id: 3, label: '📐 Measurements' },
    { id: 4, label: '⚖️ Weight' },
    { id: 5, label: '❤️ Health & Diet' },
  ];

  container.innerHTML = steps
    .map((s, i) => `
      <span class="pipeline-step" id="step-${s.id}">${s.label}</span>
      ${i < steps.length - 1 ? '<span class="pipeline-arrow">→</span>' : ''}
    `)
    .join('');
}
