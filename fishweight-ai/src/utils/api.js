/**
 * api.js
 * Handles all communication with the Anthropic Claude API.
 * Uses Claude claude-sonnet-4-20250514 with vision capability to analyze fish images.
 */

const API_URL    = 'https://api.anthropic.com/v1/messages';
const API_MODEL  = 'claude-sonnet-4-20250514';
const MAX_TOKENS = 1200;

const VISION_PROMPT = `You are a marine biologist and fish morphometrics expert. Analyze this fish image carefully.

IMPORTANT: Respond with ONLY a raw JSON object. No markdown fences, no explanation, no preamble. Start your response with { and end with }.

Required JSON structure:
{
  "species_predictions": [
    {"species": "Bream", "confidence": 0.82},
    {"species": "Perch", "confidence": 0.12},
    {"species": "Roach", "confidence": 0.06}
  ],
  "top_species": "Bream",
  "measurements": {
    "Length1_cm": 28.5,
    "Length2_cm": 31.2,
    "Length3_cm": 33.8,
    "Height_cm": 10.4,
    "Width_cm": 4.2
  },
  "measurement_confidence": "medium",
  "visible_features": ["scales visible", "lateral line present", "dorsal fin intact"],
  "health_indicators": {
    "health_label": "Healthy",
    "condition_factor_estimate": 1.35,
    "fin_condition": "intact",
    "scale_condition": "normal",
    "coloration": "normal",
    "anomalies": []
  },
  "health_score": 78,
  "notes": "Side-on view allows reliable length estimation. Width estimated from body depth ratio typical for this species."
}

Rules:
- species_predictions: exactly 3 entries from [Bream, Roach, Perch, Pike, Smelt, Parkki, Whitefish, Other]
- confidence values in species_predictions must sum to exactly 1.0
- measurements: realistic values in cm — if no scale reference visible, estimate from species-typical proportions
- measurement_confidence: one of "high", "medium", "low"
- health_label: exactly one of: Excellent, Healthy, Fair, Poor, Diseased
- health_score: integer 0–100
- condition_factor_estimate: Fulton's K factor, typically 0.8–2.0 for healthy fish
- anomalies: array of strings describing visible issues, or empty array []
- If the image does not contain a fish: set top_species to "Unknown" and measurements to null
- Output raw JSON only. Do NOT wrap in markdown code fences.`;

/**
 * Sends a fish image to the Claude Vision API and returns structured analysis data.
 *
 * @param {string} apiKey   - Anthropic API key (sk-ant-...)
 * @param {string} base64   - Base64-encoded image data
 * @param {string} mimeType - MIME type of the image (e.g. "image/jpeg")
 * @returns {Promise<object>} Parsed analysis object from the model
 * @throws {Error} On network failure, API error, or JSON parse failure
 */
export async function analyzeFishImage(apiKey, base64, mimeType) {
  const body = {
    model: API_MODEL,
    max_tokens: MAX_TOKENS,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mimeType,
              data: base64,
            },
          },
          {
            type: 'text',
            text: VISION_PROMPT,
          },
        ],
      },
    ],
  };

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(body),
  });

  const responseText = await response.text();

  if (!response.ok) {
    let message = `API error ${response.status}`;
    try {
      const errJson = JSON.parse(responseText);
      message = errJson.error?.message || message;
    } catch (_) {}
    throw new Error(message);
  }

  let data;
  try {
    data = JSON.parse(responseText);
  } catch (_) {
    throw new Error('Failed to parse API response.');
  }

  // Extract text content from response
  const rawText = (data.content || [])
    .map((block) => block.text || '')
    .join('');

  // Strip any accidental markdown fences
  let jsonStr = rawText
    .trim()
    .replace(/^```json\s*/, '')
    .replace(/^```\s*/, '')
    .replace(/\s*```$/, '')
    .trim();

  // Extract first complete JSON object if surrounded by extra text
  const firstBrace = jsonStr.indexOf('{');
  const lastBrace  = jsonStr.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1) {
    jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(jsonStr);
  } catch (_) {
    throw new Error(
      `Could not parse model output as JSON.\n\nRaw output:\n${rawText.substring(0, 400)}`
    );
  }
}
