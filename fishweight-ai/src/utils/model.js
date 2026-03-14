/**
 * model.js
 * Species-specific Multiple Linear Regression model for fish weight prediction.
 *
 * Formula: W = β₀ + β₁·L1 + β₂·L2 + β₃·L3 + β₄·H + β₅·Width
 *
 * Coefficients derived from Kaggle Fish Market Dataset:
 * https://www.kaggle.com/datasets/aungpyaeap/fish-market
 *
 * Features:
 *   L1 = Length1 — vertical length (cm)
 *   L2 = Length2 — diagonal/horizontal length (cm)
 *   L3 = Length3 — cross length (cm)
 *   H  = Height — vertical length without fins (cm)
 *   W  = Width — width without gills (cm)
 */

/** @type {Record<string, {b0:number, b1:number, b2:number, b3:number, b4:number, b5:number}>} */
const COEFFICIENTS = {
  Bream:     { b0: -568.4, b1:  -6.57, b2:  31.8, b3:  19.8, b4: 32.4,  b5:  81.2  },
  Roach:     { b0: -228.6, b1:   0.00, b2: -31.2, b3:  68.8, b4: 14.3,  b5:  70.1  },
  Perch:     { b0: -382.1, b1:  36.80, b2: -46.7, b3:  24.5, b4: 18.9,  b5: 113.6  },
  Pike:      { b0: -810.0, b1:   6.30, b2: -30.6, b3:  64.8, b4: -8.5,  b5: 114.8  },
  Smelt:     { b0:  -24.1, b1:   6.40, b2: -14.1, b3:  11.8, b4: 22.1,  b5:  28.4  },
  Parkki:    { b0: -411.6, b1: -14.70, b2:  27.8, b3:  24.1, b4: 46.2,  b5:  67.5  },
  Whitefish: { b0: -614.2, b1:  -4.50, b2:  11.2, b3:  41.8, b4: 38.6,  b5:  91.4  },
  Other:     { b0: -450.0, b1:  10.00, b2:   5.0, b3:  25.0, b4: 20.0,  b5:  80.0  },
};

const MIN_WEIGHT_GRAMS = 10;

/**
 * Predicts fish weight using species-specific MLR coefficients.
 *
 * @param {string} species   - Fish species name (must match a key in COEFFICIENTS)
 * @param {object} measurements
 * @param {number} measurements.Length1_cm
 * @param {number} measurements.Length2_cm
 * @param {number} measurements.Length3_cm
 * @param {number} measurements.Height_cm
 * @param {number} measurements.Width_cm
 * @returns {number} Predicted weight in grams (integer, minimum 10g)
 */
export function predictWeight(species, measurements) {
  const coeff = COEFFICIENTS[species] || COEFFICIENTS.Other;
  const { Length1_cm: l1, Length2_cm: l2, Length3_cm: l3, Height_cm: h, Width_cm: w } = measurements;

  const predicted =
    coeff.b0 +
    coeff.b1 * l1 +
    coeff.b2 * l2 +
    coeff.b3 * l3 +
    coeff.b4 * h  +
    coeff.b5 * w;

  return Math.max(MIN_WEIGHT_GRAMS, Math.round(predicted));
}

/**
 * Returns the typical weight range for a given species (in grams).
 * Used for contextual health assessment.
 *
 * @param {string} species
 * @returns {{ min: number, max: number, typical: [number, number] }}
 */
export function getTypicalWeightRange(species) {
  const ranges = {
    Bream:     { min:  100, max:  2000, typical: [ 200, 1500] },
    Roach:     { min:   50, max:   800, typical: [ 100,  600] },
    Perch:     { min:   20, max:  1000, typical: [ 100,  800] },
    Pike:      { min:  200, max: 15000, typical: [ 500, 8000] },
    Smelt:     { min:    5, max:    50, typical: [   8,   40] },
    Parkki:    { min:   50, max:   600, typical: [ 100,  400] },
    Whitefish: { min:  100, max:  2000, typical: [ 300, 1500] },
    Other:     { min:   50, max:  2000, typical: [ 100, 1500] },
  };
  return ranges[species] || ranges.Other;
}

/**
 * Returns the formula string for display purposes.
 * @returns {string}
 */
export function getFormulaDisplay() {
  return 'W = β₀ + β₁·L1 + β₂·L2 + β₃·L3 + β₄·H + β₅·Width';
}
