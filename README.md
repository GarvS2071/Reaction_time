# ⚡ Reaction Time — VRT & ART Testing

A premium web application to test your **Visual Reaction Time (VRT)** and **Auditory Reaction Time (ART)** with precision timing.

> 🌐 **[Try it live →](https://GarvS2071.github.io/Reaction_time/)**

---

## 🧪 Tests

### 👁️ Visual Reaction Time (VRT)
Inspired by [Human Benchmark](https://humanbenchmark.com/tests/reactiontime). Wait for the screen to turn green, then click as fast as you can. After 5 attempts, your average is calculated.

- Full-screen color transitions (red → green)
- `performance.now()` for sub-millisecond precision
- Too-soon click detection
- Score ratings from *Incredible* (<180 ms) to *Keep Practicing* (>400 ms)

### 🎧 Auditory Reaction Time (ART)
Based on standard audiometric methodology. Hear pure tones at 10 frequencies across both ears and click as fast as you can.

- **10 frequencies** tested per ear: 250 Hz – 8 kHz
- Each ear tested separately using stereo panning
- Web Audio API for precise tone generation
- Anticipatory filter (discards responses <100 ms)
- Miss detection (no response within 2 seconds)
- Results with median RT, consistency (SD), and per-frequency breakdown

---

## ✨ Features

- 🎨 **Premium dark theme** with neon green/cyan glassmorphism design
- 🌌 **Anti-gravity particle effect** on the home page (particles push away from your cursor)
- 📊 **Detailed score page** with progress bars, frequency tables, and bar charts
- 👤 **Profile** showing total sessions and best scores
- 💾 **localStorage** persistence — scores survive page refreshes
- 📱 **Responsive** — works on desktop, tablet, and mobile
- 🚀 **Zero dependencies** — pure HTML, CSS, and JavaScript

---

## 🏗️ Project Structure

```
Reaction_time/
├── index.html          # Single-page app (all pages)
├── css/
│   ├── index.css       # Design system, navbar, home, score, modals
│   ├── vrt.css         # VRT test styles & state backgrounds
│   └── art.css         # ART test styles, sound wave, charts
├── js/
│   ├── storage.js      # localStorage wrapper & utility functions
│   ├── particles.js    # Anti-gravity particle system & card tilt
│   ├── vrt.js          # VRT state machine (5 attempts)
│   ├── art.js          # ART engine (Web Audio API, 10 freq × 2 ears)
│   ├── score.js        # Score page rendering
│   └── app.js          # SPA router, navigation, modals
└── README.md
```

---

## 🚀 Getting Started

### Option 1: Open directly
Just open `index.html` in any modern browser — no server needed!

### Option 2: Local server
```bash
# Using npx (Node.js required)
npx -y http-server . -p 8080

# Then open http://localhost:8080
```

---

## 🎧 ART Test — Important Notes

- **Use wired headphones** — Bluetooth adds 30–200 ms latency
- Set volume to a comfortable level before starting
- Test in a quiet environment for accurate results

### Scoring benchmarks (Auditory RT)

| Rating        | Range       |
|---------------|-------------|
| Excellent     | < 150 ms    |
| Good          | 150–180 ms  |
| Average       | 180–220 ms  |
| Below Average | 220–300 ms  |
| Poor          | > 300 ms    |

---

## 🛠️ Tech Stack

- **HTML5** — semantic structure
- **CSS3** — glassmorphism, gradients, animations, responsive grid
- **Vanilla JavaScript** — no frameworks, zero dependencies
- **Web Audio API** — pure tone generation with `OscillatorNode`
- **localStorage** — score persistence

---

## 📄 License

MIT License — feel free to use, modify, and share.
