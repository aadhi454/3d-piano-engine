<div align="center">

# 🎹 Nocturne Studio — 3D Piano Engine

**A cinematic, physically-based 3D piano instrument that runs entirely in the browser.**

[![Three.js](https://img.shields.io/badge/Three.js-v0.160.0-black?style=flat-square&logo=threedotjs)](https://threejs.org)
[![Tone.js](https://img.shields.io/badge/Tone.js-v14.7.7-blueviolet?style=flat-square)](https://tonejs.github.io)
[![WebGL](https://img.shields.io/badge/Renderer-WebGL2-00d4ff?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![Status](https://img.shields.io/badge/Status-Production--Ready-brightgreen?style=flat-square)]()

<br/>

> *A single-file, zero-build, production-grade 3D instrument — built with raw WebGL, physically-based rendering, and a professional DSP audio chain.*

</div>

---

## ✨ Features

| Category | Detail |
|---|---|
| 🎨 **Rendering** | ACESFilmic tone-mapping, PCF soft shadows, PMREM environment, SRGBColorSpace output |
| 💡 **Lighting** | Cinematic tungsten spot · blue-steel rim · hemisphere fill — a real 3-point rig |
| 🪞 **Materials** | `MeshPhysicalMaterial` with clearcoat, metalness, reflectivity and emissive glow |
| 📷 **Camera** | Procedural breathing animation — subtle sinusoidal drift gives the scene life |
| 🎵 **Audio** | `Tone.Sampler` → `FeedbackDelay` → `Reverb` → `Limiter` professional DSP chain |
| ⌨️ **Input** | Full keyboard mapping, key-repeat guard, async audio unlock gate |
| 🌊 **Animation** | Spring-damped key depression, lerp-driven emissive bloom, timed glow decay |
| 🖥️ **Performance** | 60 fps target, `devicePixelRatio` cap at 2×, minimal draw-call budget |

---

## 🎬 Demo

> Open `index.html` locally in any modern browser — **no build step required**.

```bash
# Serve with any static file server, e.g.:
npx serve .
# or
python3 -m http.server 8080
```

Then visit `http://localhost:8080` and press any mapped key to begin.

> **Note:** Audio is gated behind the first user interaction (browser autoplay policy). Press any key or click once to unlock.

---

## 🎹 Keyboard Map

The piano covers **one full chromatic octave** — C4 through B4 (12 notes).

| Physical Key | Note | MIDI |
|:---:|:---:|:---:|
| `A` | C | C4 |
| `W` | C♯ | C#4 |
| `S` | D | D4 |
| `E` | E♭ | D#4 |
| `D` | E | E4 |
| `F` | F | F4 |
| `T` | F♯ | F#4 |
| `G` | G | G4 |
| `Y` | G♯ | G#4 |
| `H` | A | A4 |
| `U` | B♭ | A#4 |
| `J` | B | B4 |

White keys → `A S D F G H J`  
Black keys → `W E T Y U`

---

## 🏗️ Architecture

```
Music/
├── index.html          # Minimal shell — importmap + canvas container
├── style.css           # Reset, overflow-hidden, full-viewport canvas
├── script.js           # Entire engine in 8 clearly-sectioned modules
│   ├── 1. Imports      — Three.js · RoomEnvironment · Tone.js
│   ├── 2. Constants    — Key map, NOTE_DEFS, shared state
│   ├── 3. Scene Setup  — Camera · Renderer · Lights · PMREM env
│   ├── 4. Mesh Builder — Chassis · Keys · Glow planes · Materials
│   ├── 5. Audio Engine — Sampler · FeedbackDelay · Reverb · Limiter
│   ├── 6. Input        — keydown/keyup handlers · Tone.start gate
│   ├── 7. Animate      — rAF loop · damping · lerp · breathing cam
│   └── 8. Boot         — Loading overlay · event wiring · init()
└── sounds/             # 12 × MP3 samples (one per chromatic pitch)
    ├── C.mp3  Cs.mp3  D.mp3  Ds.mp3
    ├── E.mp3  F.mp3   Fs.mp3  G.mp3
    ├── Gs.mp3 A.mp3   As.mp3  B.mp3
```

---

## 🔊 Audio Signal Chain

```
Tone.Sampler  (12 MP3 samples, baseUrl: ./sounds/)
     │
     ▼
FeedbackDelay  { delayTime: '8n', feedback: 0.22, wet: 0.18 }
     │
     ▼
Reverb         { decay: 3.4s, preDelay: 40ms, wet: 0.38 }
     │
     ▼
Limiter        { threshold: –1 dBFS }
     │
     ▼
Tone.Destination  (Web Audio API output)
```

The reverb tail is intentionally long (3.4 s) to simulate a **stone chamber / concert-hall** acoustic. Wet/dry ratios are tuned so individual notes remain articulate while the room feels expansive.

---

## 💡 Rendering Pipeline

```
Scene background: #050508 (near-black)
     │
     ├── PMREM Environment  (RoomEnvironment, 0.04 blur)
     │       └─ feeds envMapIntensity on all MeshPhysicalMaterials
     │
     ├── SpotLight  (#FFF5E0 tungsten, 3.2 W, castShadow PCFSoft 2048²)
     │       └─ target anchored to keyboardGroup centre
     │
     ├── HemisphereLight  (sky #1A1A2E · ground #0D0D0D, 0.18)
     │
     └── DirectionalLight  (rim #3A86FF, 0.6)

Tone mapping : ACESFilmic  @ exposure 1.1
Output       : SRGBColorSpace
Pixel ratio  : min(devicePixelRatio, 2)
Shadows      : PCFSoftShadowMap
```

---

## 🎨 Visual Design System

| Token | Value | Use |
|---|---|---|
| `#050508` | Near-black | Scene background, chassis base |
| `#F5F0E8` | Warm ivory | White key base color |
| `#0D0D0D` | Piano black | Black key base color |
| `#111118` | Graphite | Chassis body |
| `#FFF5E0` | Tungsten | Key spotlight color |
| `#00d4ff` | Cyan | White-key press glow |
| `#7B2FBE` | Violet | Black-key press glow |
| `#3A86FF` | Blue steel | Rim / back light |

---

## ⚡ Performance Notes

- **No build toolchain** — ships as native ES modules via `importmap`. Zero compilation.
- **Single draw pass** — all piano keys + chassis share the same render loop.
- **Pixel-ratio cap** — `Math.min(devicePixelRatio, 2)` prevents 4K retina overdraw.
- **Damped animation** — `THREE.MathUtils.damp` is frame-rate independent (uses delta time), so key physics look identical at 30 or 144 fps.
- **Async audio gate** — `Promise.all([samplerLoaded, reverb.ready])` ensures sounds never fire before the DSP chain is warm.

---

## 🛠️ Tech Stack

| Library | Version | CDN |
|---|---|---|
| [Three.js](https://threejs.org) | `0.160.0` | unpkg |
| [Tone.js](https://tonejs.github.io) | `14.7.7` | jsDelivr |
| RoomEnvironment | bundled with Three.js | unpkg examples |

**No npm. No bundler. No framework.** Just open the file.

---

## 🚀 Getting Started

### Prerequisites
- Any modern browser with **WebGL2** support (Chrome 56+, Firefox 51+, Safari 15+, Edge 79+)
- A local static server (to avoid `file://` CORS restrictions on MP3 loading)

### Quick Start

```bash
# Clone
git clone https://github.com/your-username/nocturne-studio-piano.git
cd nocturne-studio-piano

# Serve (choose any method)
npx serve .                  # Node.js
python3 -m http.server 8080  # Python
php -S localhost:8080         # PHP
```

Open your browser → `http://localhost:8080` → press a key → play.

---

## 🧩 Extending the Engine

### Add more octaves
Duplicate entries in `NOTE_DEFS` with different MIDI values (`C3`, `C5`…) and add corresponding samples to `sounds/`.

### Add mouse / touch support
Attach `pointerdown` / `pointerup` listeners using `THREE.Raycaster` to hit-test key meshes.

### Add sustain pedal
Map `Space` to toggle `sampler.releaseAll()` — or implement a dedicated `Tone.Sustain` node.

### Replace samples
Drop any MP3 files named `{Note}.mp3` into `sounds/`. Tone.Sampler auto-pitches from the nearest loaded sample, so you can use fewer files.

---

## 📄 License

MIT © 2026 — Free to use, modify, and distribute.

---

<div align="center">

Made with **Three.js**, **Tone.js**, and a love for cinematic sound design.

*Play something beautiful.* 🎶

</div>

## Browser Compatibility

For the best experience, use a modern browser with WebGL 2.0 and Web Audio API support.
