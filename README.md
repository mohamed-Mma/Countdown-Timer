<div align="center">

<img src="assets/countdown-animation.svg" alt="Animated TickTick countdown artwork" width="100%" />

# ✳ TICKTICK — Countdown Timer

**Make every minute matter.** A bold, colorful countdown timer built with vanilla HTML, CSS, and JavaScript.

[![Deploy to GitHub Pages](https://github.com/mohamed-Mma/Countdown-Timer/actions/workflows/deploy.yml/badge.svg)](https://github.com/mohamed-Mma/Countdown-Timer/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-171717.svg)](LICENSE)
[![No dependencies](https://img.shields.io/badge/dependencies-zero-ff6b9d.svg)](#-built-with)
[![Responsive](https://img.shields.io/badge/layout-responsive-77d9ff.svg)](#-features)

### ⏳ [Open the Countdown Timer](https://mohamed-mma.github.io/Countdown-Timer/)

</div>

---

## ✳ Overview

TICKTICK turns a simple countdown into a playful focus tool. Set a custom duration or choose a quick preset, start the clock, and get a visual and audible alert when time is up. The app stays lightweight: no framework, build step, package manager, or runtime JavaScript dependency.

## 🚀 Features

| Feature | Description |
| --- | --- |
| ⏱️ Custom countdown | Set hours, minutes, and seconds. |
| ⚡ Quick presets | Start from 1, 5, 10, 25, or 60 minutes. |
| ▶️ Start / Pause / Resume | Pause without losing the remaining time, then continue. |
| ↻ Reset | Restore the currently selected duration. |
| 🔔 Completion alert | Visual completion message and a short browser-generated sound. |
| 📊 Progress bar | See how much of the countdown has elapsed. |
| ⌨️ Keyboard controls | Space to start/pause; `R` to reset while paused. |
| 📱 Responsive design | Works on desktop, tablet, and mobile screens. |
| ♿ Accessibility | Semantic controls, labels, status announcements, focus states, and reduced-motion support. |
| 🎨 Animated SVG | Original lightweight vector artwork with motion. |
| ⚡ Dependency-free | Browser-native HTML, CSS, JavaScript, and SVG. |

## 🖥️ Preview

<div align="center"><img src="assets/countdown-animation.svg" alt="TICKTICK countdown timer artwork" width="85%" /></div>

## 🧭 Getting started

### Run locally

1. Clone the repository:
   ```bash
   git clone https://github.com/mohamed-Mma/Countdown-Timer.git
   cd Countdown-Timer
   ```
2. Open `index.html` in a modern browser.
3. Choose a preset or enter a custom duration, then press **START TIMER**.

No installation or build command is required. If you prefer a local server, run `python -m http.server 8000` and open `http://localhost:8000`.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Start, pause, or resume |
| `R` | Reset while paused |

## 🌍 Publish with GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`.

1. Push the project to the `main` branch of `mohamed-Mma/Countdown-Timer`.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Open the **Actions** tab and wait for **Deploy Countdown Timer to GitHub Pages** to finish.
5. The site will be available at **https://mohamed-mma.github.io/Countdown-Timer/**.

Every push to `main` or `master` triggers deployment. GitHub Pages must be enabled in repository settings before the first deployment. See GitHub's [Pages deployment guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## 🧰 Built with

- **HTML5** — accessible page structure and controls.
- **CSS3** — responsive New Brutalism design, layout, and motion.
- **Vanilla JavaScript** — countdown state, timing, keyboard shortcuts, and completion alert.
- **SVG** — scalable animated artwork and favicon.
- **GitHub Actions** — automated GitHub Pages deployment.

## 📁 Project structure

```text
Countdown-Timer/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   └── bug_report.yml
│   └── workflows/
│       └── deploy.yml
├── assets/
│   ├── countdown-animation.svg
│   └── favicon.svg
├── index.html
├── style.css
├── script.js
├── README.md
├── LICENSE
├── NOTICE
├── THIRD_PARTY_NOTICES.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── SECURITY.md
```

## 🤝 Contributing

Contributions and bug reports are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and follow the community standards in [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## 🔐 Security

Please do not disclose security issues in public. See [SECURITY.md](SECURITY.md) for the reporting process.

## 📜 License & attribution

The project code and original artwork are offered under the [MIT License](LICENSE). `NOTICE` and `THIRD_PARTY_NOTICES.md` explain scope, external font loading, and GitHub Actions dependencies. A collection of unrelated licenses is not required and can create conflicting terms; use the license that actually applies to each component.

---

<div align="center">

Made with ✳ and JavaScript · **TICKTICK**

</div>
