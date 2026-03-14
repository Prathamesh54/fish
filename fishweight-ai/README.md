# 🐟 FishWeight AI

> Upload a fish photo → AI identifies the species, estimates all morphological measurements, predicts weight using a regression model, assesses health, and recommends a protein diet plan.

![FishWeight AI Demo](public/demo-preview.png)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔍 Species Detection | Identifies fish from [Bream, Roach, Perch, Pike, Smelt, Parkki, Whitefish] with confidence scores |
| 📐 Auto Measurements | Estimates Length1, Length2, Length3, Height, Width from image using Claude Vision |
| ⚖️ Weight Prediction | Species-specific Multiple Linear Regression model trained on Fish Market dataset |
| ❤️ Health Assessment | Fulton's K factor, fin/scale/coloration analysis, health score 0–100 |
| 🥗 Diet Recommendation | Tailored protein diet plan based on health status |

---

## 🧠 How It Works

```
Fish Image
    │
    ▼
Claude Vision API
    ├── Species Identification (top-3 with confidence)
    ├── Morphological Measurement Estimation
    │     ├── Length1 — vertical length (cm)
    │     ├── Length2 — diagonal length (cm)
    │     ├── Length3 — cross length (cm)
    │     ├── Height  — without fins (cm)
    │     └── Width   — without gills (cm)
    └── Health Indicators
          ├── Fin condition
          ├── Scale condition
          ├── Coloration
          ├── Anomalies
          └── Fulton's K factor estimate
    │
    ▼
Species-Specific MLR Weight Model
    W = β₀ + β₁·L1 + β₂·L2 + β₃·L3 + β₄·H + β₅·Width
    (Coefficients derived from Kaggle Fish Market Dataset)
    │
    ▼
Health Score + Protein Diet Plan
```

---

## 🗂️ Project Structure

```
fishweight-ai/
├── index.html              # Main entry point (open this in browser)
├── README.md
├── .gitignore
│
├── src/
│   ├── components/
│   │   ├── uploader.js     # File upload + drag-drop logic
│   │   ├── results.js      # Results rendering
│   │   └── pipeline.js     # Pipeline step indicator
│   │
│   ├── utils/
│   │   ├── api.js          # Anthropic API call
│   │   ├── model.js        # MLR weight prediction model
│   │   └── diet.js         # Health + diet recommendation logic
│   │
│   └── styles/
│       └── main.css        # All styles
│
├── model/
│   └── coefficients.json   # MLR regression coefficients per species
│
└── public/
    └── demo-preview.png    # Screenshot for README (add manually)
```

---

## 🚀 Getting Started

### Option 1 — Open directly (simplest)
```bash
# Just double-click index.html in Chrome or Edge
# No install needed
```

### Option 2 — Local server (recommended, avoids browser restrictions)
```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/fishweight-ai.git
cd fishweight-ai

# Start a local server (Python)
python -m http.server 8080
# or
python3 -m http.server 8080

# Open in browser
# http://localhost:8080
```

### Option 3 — Node.js server
```bash
npx serve .
# Open http://localhost:3000
```

---

## 🔑 API Key Setup

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign in → **Settings → API Keys → Create Key**
3. Copy the key (starts with `sk-ant-`)
4. Paste it into the app — it stays in your browser only, never stored

> **Cost**: Each fish analysis uses Claude claude-sonnet-4-20250514 vision — approximately **$0.003–0.005 per image**.

---

## 📊 Dataset

The weight prediction model uses the **Fish Market Dataset** from Kaggle:

- 📎 [Kaggle: Fish Market Dataset](https://www.kaggle.com/datasets/aungpyaeap/fish-market)
- 159 records, 7 species, 6 features
- Species-specific MLR coefficients are stored in `model/coefficients.json`

---

## 🧪 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Vanilla HTML, CSS, JavaScript (no framework) |
| Vision AI | Claude claude-sonnet-4-20250514 (Anthropic) |
| Weight Model | Multiple Linear Regression (species-specific) |
| Dataset | Kaggle Fish Market Dataset |

---

## 📸 Best Photo Tips

- Side-on view of the fish (not top-down)
- Good lighting, no heavy shadows
- Fish fills most of the frame
- Plain or contrasting background helps

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 🙏 Acknowledgements

- [Kaggle Fish Market Dataset](https://www.kaggle.com/datasets/aungpyaeap/fish-market) by Aung Pyae Ap
- [Anthropic Claude API](https://anthropic.com) for vision and AI capabilities
