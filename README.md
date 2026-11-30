<p align="center">
  <img src="./assets/TsuperHeroIcon.png" alt="TsuperHero Icon" width="120" height="120">
</p>

# TsuperHero

**TsuperHero** is a web-based pixel-art educational math game presented from the point of view of a Filipino jeepney driver. Players read an interactive fare matrix (*Taripa*), translate everyday Filipino commuter number terms (*Salita ng Tsuper*), compute single- and multi-passenger fares, and return exact change (*sukli*) while driving along local routes.

---

## About the Project

Handling money, counting change, and understanding spoken Filipino number words (such as *diyes*, *katorse*, *bayntsinko*, and *singkwenta*) are everyday life skills in the Philippines—especially when commuting by jeepney. However, many young learners rarely get hands-on practice with real cash transactions, and traditional math worksheets often feel repetitive and disconnected from daily life.

**TsuperHero** was created to bridge that gap by turning familiar Philippine jeepney rides into an engaging, culturally grounded game where learners practice mental arithmetic, coin/bill recognition, and commuter numeracy in a fun and forgiving environment.

---

## Who Will Benefit & Key Benefits

* **Young Filipino Learners (Elementary to Early Junior High):** Builds confidence in addition, subtraction, multiplication, centavo math, and recognizing real Philippine bills and coins (`₱1`, `₱5`, `₱10`, `₱20`, `₱50`, `₱100`, and `25¢`).
* **Students Learning Everyday Filipino Commuter Lingo:** Introduces and reinforces colloquial Spanish-derived Filipino number terms used in daily buying and commuting through the *Salita ng Tsuper* reference and in-game passenger questions.
* **Parents & Teachers:** Offers an accessible, browser-based educational tool that works on desktops, laptops, tablets, and mobile phones with no installation required.

---

## Features

* **Normal Mode (Level 0–3):**
  * **Level 0 (Guided Tutorial):** A 16-step interactive English walkthrough with spotlighted controls, unlimited patience, and zero-penalty practice.
  * **Levels 1–3:** Progressive routes spanning up to five recognizable Philippine stops (*Jollibee, Palengke, Munisipyo, Hospital,* and *School*) with increasing group sizes, tighter timers, and progressively fewer lives (`5 → 4 → 3`).
* **Endless Mode & Day System:** Unlocked after completing Level 3, featuring **Easy**, **Medium**, and **Hard** difficulties (`×0.5`, `×0.75`, and `×1.0` score multipliers), a 5-lives challenge, `25¢` centavo transactions in Hard Mode, and freshly jumbled 5-stop routes each day (`Day 1`, `Day 2`, `Day 3`, ...).
* **Authentic Commuter Mechanics:**
  * Interactive **Taripa** (fare matrix) with the current boarding stop highlighted.
  * **Salita ng Tsuper** translation drawer and optional **`?` Hints** for *"Magkano po?"* fare questions.
  * Pixel-art money tray with **`UNDO`**, **`CLEAR`**, **`SUKLIAN`**, and **`SAKTO NA`** controls powered by an exact integer-centavo engine (zero floating-point rounding errors).
* **Jeepney Customization & Rewards:** Earn stars (`1★` at `1,000`, `2★` at `2,500`, `3★` at `5,000`) in Endless Mode to unlock **Decor**, **Jeep Interior**, and **Scenery** categories, then unlock individual items by reaching Easy, Medium, and Hard high-score milestones—with live layered previews.
* **Kid-Friendly Accounts & Offline Support:** Simple Nickname + 4-Digit PIN sign-in powered by Firebase Authentication and Cloud Firestore, with automatic `localStorage` fallback when offline.
* **Responsive & Mobile-Friendly:** Uniform `16:9` pixel-art framing with a fullscreen toggle and a mobile rotate-to-landscape prompt.

---

## How to Run

TsuperHero is built with plain **HTML5, CSS3, and vanilla ES-module JavaScript**—there are **no build steps or npm packages required** to play.

### Requirements
* Any modern web browser (Chrome, Edge, Firefox, or Safari)
* A local static web server to run locally (because ES modules require `http://` rather than opening HTML files via `file://`):
  * **Python 3** *(recommended)*, **or**
  * **VS Code** with the **Live Server** extension
* *(Optional)* **Node.js 18+** if you want to run the automated test suite

### Run Locally (Python 3)
1. Clone or download this repository and open a terminal in the project root folder:
   ```bash
   git clone https://github.com/thenaur/TsuperHero.git
   cd TsuperHero
   ```
2. Start a local HTTP server on port `8000`:
   ```bash
   python -m http.server 8000
   ```
3. Open your browser and visit:
   ```text
   http://127.0.0.1:8000
   ```

*(Alternatively, right-click `index.html` in VS Code and choose **Open with Live Server** on port `8000`.)*

### Run Automated Tests *(Optional — Requires Node.js 18+)*
```bash
npm test
```

---

## Project Architecture

Built using a **4-Ring Onion Architecture** (`js/domain/`, `js/application/`, `js/infrastructure/`, `js/presentation/`, and `js/composition/`) so core game math, rules, and state machines stay completely independent of the DOM and Firebase, verified by automated unit and architecture tests in `tests/`.

---

## Team Members & Roles

| Member | Roles & Contributions |
| :--- | :--- |
| **Macantangay, Alwyn Kent M.** | Quality Assurance, Bug Fixing & Game Testing |
| **Pasia, Rheman E.** | Game Logic, System Architecture & Project Planning |
| **Punzalan, Athena Ashley R.** | Creative Director, Pixel-Art Asset Creator, UI/UX Designer, Bug Fixing & Testing |
