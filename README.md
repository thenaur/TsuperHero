<div align="center">

<img src="./assets/TsuperHeroIcon.png" alt="TsuperHero Icon" width="120" height="120" />

```text
               ||                                    ||
   .===========[]====================================[]===========.
   |   ████████╗███████╗██╗   ██╗██████╗ ███████╗██████╗          |
   |   ╚══██╔══╝██╔════╝██║   ██║██╔══██╗██╔════╝██╔══██╗         |
   |      ██║   ███████╗██║   ██║██████╔╝█████╗  ██████╔╝         |
   |      ██║   ╚════██║██║   ██║██╔═══╝ ██╔══╝  ██╔══██╗         |
   |      ██║   ███████║╚██████╔╝██║     ███████╗██║  ██║         |
   |      ╚═╝   ╚══════╝ ╚═════╝ ╚═╝     ╚══════╝╚═╝  ╚═╝         |
   |             ██╗  ██╗███████╗██████╗  ██████╗                 |
   |             ██║  ██║██╔════╝██╔══██╗██╔═══██╗                |
   |             ███████║█████╗  ██████╔╝██║   ██║                |
   |             ██╔══██║██╔══╝  ██╔══██╗██║   ██║                |
   |             ██║  ██║███████╗██║  ██║╚██████╔╝                |
   |             ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝                 |
   '=============================================================='

```

**A Filipino Jeepney Driver-POV Pixel-Art Educational Math Game**

*Master Philippine money, everyday commuter lingo, and mental change-making — one jeepney ride at a time.*

[![Play Live](https://img.shields.io/badge/Play%20Live-GitHub%20Pages-EF4444?style=for-the-badge&logo=githubpages&logoColor=white)](https://thenaur.github.io/TsuperHero/)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Tests](https://img.shields.io/badge/Tests-39%20Passing-22C55E?style=for-the-badge&logo=node.js&logoColor=white)
![Build](https://img.shields.io/badge/Build-Zero%20Bundler-8B5CF6?style=for-the-badge)

<p>
  <a href="#-description--project-overview">Overview</a> •
  <a href="#-program-structure">Program Structure</a> •
  <a href="#-how-to-run-the-program">How to Run</a> •
  <a href="#-sample-output--live-gifs">Sample Output & GIFs</a> •
  <a href="#-future-enhancements">Future Enhancements</a> •
  <a href="#-references">References</a> •
  <a href="#-authors-and-acknowledgment">Authors</a>
</p>

</div>

---

## 📖 Description / Project Overview

**TsuperHero** is a web-based pixel-art educational math game presented from the point of view of a Filipino jeepney driver (*tsuper*). Players read an interactive fare matrix (**Taripa**), translate everyday Filipino commuter number terms (**Salita ng Tsuper**), calculate single- and multi-passenger fares, and return exact change (**sukli**) while driving along recognizable local routes.

### Why TsuperHero?
Handling Philippine currency, computing exact change under time pressure, and understanding spoken Filipino commuter lingo (such as *diyes*, *katorse*, *bente singko*, and *singkwenta*) are vital everyday skills in the Philippines. However, many young learners have limited hands-on cash practice, and traditional math worksheets can feel repetitive and disconnected from real life.

**TsuperHero** bridges that gap by turning familiar Philippine jeepney rides into a lively, culturally grounded learning experience.

### Who Will Benefit
| Audience | Key Benefits |
| :--- | :--- |
| **Young Filipino Learners** *(Elementary to Early Junior High)* | Builds real-world confidence in addition, subtraction, multiplication, centavo math, and Philippine currency recognition (`₱1`, `₱5`, `₱10`, `₱20`, `₱50`, `₱100`, and `25¢`). |
| **Students Learning Commuter Lingo** | Reinforces colloquial Spanish-derived Filipino number words through the in-game *Salita ng Tsuper* dictionary and *"Magkano po?"* fare questions. |
| **Parents & Teachers** | Ready-to-use browser educational tool that runs on desktops, laptops, tablets, and mobile devices with zero installation. |

### Key Features
* **Normal Mode (Levels 0–3):**
  * **Level 0 (Guided Tutorial):** A concise **7-step** interactive English walkthrough with **Back/Next** navigation, shape-aligned pixel highlights, unlimited patience, and zero-penalty practice.
  * **Levels 1–3:** Progressive routes across up to five local stops (*Jollybeh, Palengke, Munisipyo, Hospital,* and *School*) with larger passenger groups, tighter patience timers, and progressively fewer lives (`5 → 4 → 3`).
* **Endless Mode & Day System:** Unlocked after completing Level 3, featuring **Easy**, **Medium**, and **Hard** difficulties (`×0.5`, `×0.75`, and `×1.0` score multipliers), a 5-heart challenge, `25¢` centavo math in Hard Mode, and freshly jumbled 5-stop routes each day (`Day 1`, `Day 2`, `Day 3`, ...).
* **Authentic Commuter Mechanics:**
  * Dynamic **Taripa** (fare matrix) with the active boarding stop highlighted.
  * **Salita ng Tsuper** commuter dictionary and optional **`?` Hints** for *"Magkano po?"* fare questions.
  * Interactive pixel-art money tray (`UNDO`, `CLEAR`, `SUKLIAN`, `SAKTO NA`) powered by an exact **integer-centavo engine** (zero floating-point rounding errors).
  * Kid-friendly pacing with an 8-second stop-approach passenger cutoff, `-1 ♥` heart-loss feedback animations, and compact non-blocking toasts.
* **Jeepney Customization & Rewards:** Earn Endless Mode high scores to unlock **Decor**, **Jeep Interior**, and **Scenery** categories, then unlock individual items via Easy, Medium, and Hard milestones — with live layered previews and special holiday BGM.
* **Audio & Settings:** Separate **Music** and **Sound Effects** pixel sliders in both Main Menu Settings and the In-Game Pause Menu, backed by 4 looping BGM tracks and 10 retro SFX.
* **Kid-Friendly Accounts & Responsive Play:** Simple Nickname + 4-Digit PIN authentication via Firebase Auth & Cloud Firestore (with offline `localStorage` fallback), uniform `16:9` pixel framing, persistent cross-screen fullscreen, and a mobile landscape prompt.

---

## 🗂️ Program Structure

TsuperHero follows a clean **4-Ring Onion Architecture** so core game math, rules, and state machines stay 100% independent of the DOM, Firebase, and audio APIs. Architectural boundaries and case-sensitive asset paths are automatically enforced by `tests/architecture.test.js`.

```text
TsuperHero/
├── index.html                           # Persistent fullscreen viewport shell (entry point)
├── favicon.ico                          # Root site icon
├── package.json                         # Node.js test runner script (`npm test`)
├── README.md                            # Project documentation
├── html/
│   ├── login.html                       # Start-Up, Log-In, Sign-Up, Main Menu, Gamemode & Customize
│   └── game.html                        # Driver-POV Gameplay, Pause Modal & Post-Game Modal
├── css/
│   ├── menu.css                         # Menu, Auth, Gamemode & Main Menu Settings styles
│   ├── customize.css                    # Customization garage & live preview styles
│   └── game.css                         # Gameplay HUD, Pause Menu & Tutorial highlight styles
├── js/
│   ├── domain/                          # Ring 1 (Core): Pure math, routes, fares, rules (zero DOM/I/O)
│   │   ├── data.js                      # Routes, fare matrices, stages, scoring, customization catalog
│   │   ├── logic.js                     # Passenger generation, payments, fare questions, route jumbling
│   │   ├── money.js                     # Exact integer-centavo conversion & change breakdown
│   │   ├── numbers.js                   # Filipino commuter number-word translator
│   │   ├── profile.js                   # Default player profile & schema normalization
│   │   └── progress-rules.js            # Level progression, two-tier unlock & equip rules
│   ├── application/                     # Ring 2: Use-case services & game run state machine
│   │   ├── auth-service.js              # Nickname + PIN validation & auth orchestration
│   │   ├── emitter.js                   # Lightweight pub/sub event bus
│   │   ├── progress-service.js          # Save/load progress use cases
│   │   └── session.js                   # Gameplay Run state machine (question/paying/result/arrive)
│   ├── infrastructure/                  # Ring 3 (Adapters): Firebase, localStorage & Web Audio
│   │   ├── firebase-config.js           # Firebase app initialization
│   │   ├── firebase-auth-gateway.js     # Firebase Authentication adapter
│   │   ├── firebase-profile-repo.js     # Cloud Firestore + localStorage offline fallback
│   │   ├── firebase-session-gateway.js  # Active user session bridge
│   │   ├── settings-store.js            # Persistent Music & SFX volume storage
│   │   └── web-audio.js                 # Web Audio API (SFX) + HTML5 Audio (looping BGM)
│   ├── presentation/                    # Ring 3 (UI): DOM controllers & asset catalog
│   │   ├── assets.js                    # Visual & audio asset path registry
│   │   ├── customize.js                 # Customization tabs, cards & layered preview controller
│   │   ├── layout.js                    # 16:9 stage scaling, persistent fullscreen & rotate overlay
│   │   ├── menu-controller.js           # Menu, Auth, Gamemode & Settings navigation controller
│   │   ├── play.js                      # Gameplay dashboard, timers, animations & stop transitions
│   │   └── tutorial.js                  # 7-step guided Tutorial controller (Back/Next/Skip)
│   └── composition/                     # Ring 4 (Composition Roots): Dependency wiring
│       ├── menu-app.js                  # Bootstraps html/login.html
│       └── game-app.js                  # Bootstraps html/game.html
├── assets/
│   ├── audio/                           # 4 BGM tracks (`bgm/`) & 10 retro SFX (`sfx/`)
│   ├── customization/                   # Decor, Interior & Morning/Night/Dawn Scenery sprites
│   └── *.png / *.gif                    # Pixel-art HUD, bills, coins, landmarks & road loops
└── tests/
    ├── architecture.test.js             # Onion Ring dependency & exact-case asset fitness tests
    ├── application.test.js              # AuthService & ProgressService unit tests
    ├── game.test.js                     # Route, passenger, scoring, timeout & Endless tests
    ├── money.test.js                    # Integer-centavo & Filipino number-word tests
    └── progress.test.js                 # Progression & two-tier customization unlock tests
```

```text
+----------------------------------------------------------------------+
|  RING 4 — COMPOSITION ROOTS (js/composition/)                        |
|   menu-app.js, game-app.js  (wires Adapters -> Services -> UI)       |
|  +----------------------------------------------------------------+  |
|  |  RING 3 — OUTER ADAPTERS & PRESENTATION                        |  |
|  |   Infra: firebase-*, settings-store, web-audio                 |  |
|  |   UI:    html/*, css/*, play, customize, tutorial, layout      |  |
|  |  +----------------------------------------------------------+  |  |
|  |  |  RING 2 — APPLICATION CORE (js/application/)             |  |  |
|  |  |   session (Run), auth-service, progress-service, emitter |  |  |
|  |  |  +----------------------------------------------------+  |  |  |
|  |  |  |  RING 1 — PURE DOMAIN CORE (js/domain/)            |  |  |  |
|  |  |  |   data, logic, money, numbers, profile,            |  |  |  |
|  |  |  |   progress-rules   (100% DOM- & Firebase-free)     |  |  |  |
|  |  |  +----------------------------------------------------+  |  |  |
|  |  +----------------------------------------------------------+  |  |
|  +----------------------------------------------------------------+  |
+----------------------------------------------------------------------+
                 All dependencies point strictly INWARD ──►
```

| Onion Ring | Directory | Responsibility | Dependency Rule |
| :--- | :--- | :--- | :--- |
| **Ring 1 — Domain** | `js/domain/` | Pure game rules, math & entities | Imports **only** `domain` (zero DOM, storage, or Firebase) |
| **Ring 2 — Application** | `js/application/` | Game session & use-case services | Imports **only** `domain` & `application` |
| **Ring 3 — Adapters & UI** | `js/infrastructure/`, `js/presentation/` | Firebase/Audio I/O & DOM screens | Never cross-imports between `infrastructure` and `presentation` |
| **Ring 4 — Composition** | `js/composition/` | Entry-point wiring | Connects concrete adapters into services & UI |

---

## 🚀 How to Run the Program

TsuperHero is built with pure **HTML5, CSS3, and vanilla ES-module JavaScript** — **no build tools or `npm install` are required** to play.

### Prerequisites
* Any modern web browser (**Chrome**, **Edge**, **Firefox**, or **Safari**)
* A local static HTTP server *(required because browsers block ES modules over `file://`)*:
  * **Python 3** *(recommended)*, **or**
  * **VS Code** with the **Live Server** extension
* *(Optional)* **Node.js 18+** to run the automated test suite

### Option 1 — Run Locally with Python 3
1. Clone the repository and enter the project directory:
   ```bash
   git clone https://github.com/thenaur/TsuperHero.git
   cd TsuperHero
   ```
2. Start a local static server on port `8000`:
   ```bash
   python -m http.server 8000
   ```
3. Open your browser and navigate to:
   ```text
   http://127.0.0.1:8000
   ```

### Option 2 — Run with VS Code Live Server
1. Open the `TsuperHero` folder in **VS Code**.
2. Right-click **`index.html`** and select **Open with Live Server**.

### Run the Automated Test Suite *(Optional — Requires Node.js 18+)*
```bash
npm test
```
Runs all **39 unit and Onion Architecture fitness tests** across `tests/*.test.js`.

---

## 🖼️ Sample Output & Live GIFs

### Menus & Gameplay
| Main Menu Screen (Animated) | Choose Gamemode Screen (Animated) |
| :---: | :---: |
| <img src="./assets/MainMenuScreen1.gif" alt="TsuperHero Main Menu" width="420" /> | <img src="./assets/ChooseGamemodeScreen1.gif" alt="Choose Gamemode Screen" width="420" /> |
| **Driver-POV Gameplay (Normal Mode)** | **Jeepney Customization (Fiesta Interior)** |
| <img src="./assets/customization/NormalPreview.png" alt="Gameplay Driver POV" width="420" /> | <img src="./assets/customization/interior/FiestaPreview.png" alt="Fiesta Interior Preview" width="420" /> |

### Animated Road Sceneries (Unlockable in Endless Mode)
| Default Dusk Road | Morning Scenery (`5,000` Easy) |
| :---: | :---: |
| <img src="./assets/RoadLoop.gif" alt="Default Dusk Road Loop" width="420" /> | <img src="./assets/customization/morning/RoadLoopMorning.gif" alt="Morning Road Loop" width="420" /> |
| **Night Scenery (`6,000` Medium)** | **Dawn Scenery (`7,500` Hard)** |
| <img src="./assets/customization/night/RoadloopNight.gif" alt="Night Road Loop" width="420" /> | <img src="./assets/customization/dawn/RoadLoopDawn.gif" alt="Dawn Road Loop" width="420" /> |

<details>
<summary><b>✨ View More Unlockable Previews (Interiors, Mirror Decors & Scenery HUDs)</b></summary>
<br />

| Christmas Jeepney Interior | New Year Jeepney Interior |
| :---: | :---: |
| <img src="./assets/customization/interior/ChristmasPreview.png" alt="Christmas Interior Preview" width="420" /> | <img src="./assets/customization/interior/NewYearPreview.png" alt="New Year Interior Preview" width="420" /> |
| **Fuzzy Dice Decor (`1,000` Easy)** | **Air Freshener Decor (`1,500` Medium)** |
| <img src="./assets/customization/decor/DicePreview.png" alt="Fuzzy Dice Preview" width="420" /> | <img src="./assets/customization/decor/AirFreshPreview.png" alt="Air Freshener Preview" width="420" /> |
| **Lily of the Valley Decor (`2,000` Hard)** | **Night & Dawn In-Game Previews** |
| <img src="./assets/customization/decor/LilyPreview.png" alt="Lily of the Valley Preview" width="420" /> | <img src="./assets/customization/night/PreviewNight.png" alt="Night Scenery Preview" width="420" /> |

</details>

---

## 🔮 Future Enhancements

* **Voice-Acted Commuter Lines:** Add authentic Filipino voice clips for passenger callouts (*"Bayad po!"*, *"Magkano po?"*, *"Para po!"*, and *"Salamat po!"*) to further support auditory learners.
* **More Philippine Routes & Regional Modes:** Expand routes to iconic Philippine cities and provinces with regional dialects and additional jeepney landmarks.
* **Global & Classroom Leaderboards:** Display top Endless Mode scores for friendly classroom competitions.
* **Teacher / Parent Progress Dashboard:** Provide summary analytics showing accuracy rates, tricky coin/bill combinations, and mastered Filipino number words.
* **Progressive Web App (PWA) Support:** Add a service worker and web manifest so students can install and play TsuperHero fully offline on tablets and phones.

---

## 📚 References

* [Firebase Authentication Documentation](https://firebase.google.com/docs/auth) — Email/Password authentication backing kid-friendly Nickname + PIN accounts.
* [Cloud Firestore Documentation](https://firebase.google.com/docs/firestore) — Cloud persistence for player progress, high scores, and equipped customizations.
* [MDN Web Docs — Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) — Zero-latency polyphonic SFX decoding and gain control.
* [MDN Web Docs — Fullscreen API](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API) — Persistent cross-screen fullscreen gameplay experience.
* [Google Fonts — Silkscreen & Press Start 2P](https://fonts.google.com/) — Retro pixel-art typography.
* [Node.js Built-in Test Runner (`node:test`)](https://nodejs.org/api/test.html) — Zero-dependency automated unit and architecture fitness testing.
* Jeffrey Palermo — *The Onion Architecture* — Architectural pattern guiding the 4-ring modular design.

---

## 👥 Authors and Acknowledgment

### Development Team
| Member | Roles & Contributions |
| :--- | :--- |
| **Macatangay, Alwyn Kent M.** | Quality Assurance, UI/UX Polish, Audio Integration, Bug Fixing & Game Testing |
| **Pasia, Rheman E.** | Game Logic, System Architecture & Project Planning |
| **Punzalan, Athena Ashley R.** | Creative Director, Pixel-Art Asset Creator, UI/UX Designer, Bug Fixing & Testing |

### Acknowledgment
* Special thanks to our **Web Systems** instructor and classmates for their guidance, feedback, and playtesting throughout development.
* Inspired by everyday **Filipino jeepney drivers (*tsuper*) and commuters**, whose daily mental math and vibrant street culture brought **TsuperHero** to life.

---

<div align="center">

```text
          ___________________________
        _/ [][][]  PARA PO!  [][][]  \___   Thanks for riding TsuperHero!
       |_________________________________|__|
         (O)                         (O)
  =========================================================================
```

</div>
