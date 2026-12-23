# MedLearn Egypt <br><sup>ميدليرن مصر</sup>

<div align="center">

**One learning journey, from the cell to complete human systems.**

An Arabic-first biology learning platform for Egyptian secondary-school students, with progressive lessons, interactive labs, adaptive quizzes, a Socratic tutor, and mastery analytics.

[Explore the curriculum](#curriculum) · [Run locally](#quick-start) · [Architecture](#architecture) · [Assets & licenses](#assets--licenses) · [Contributing](#contributing)

![Deno](https://img.shields.io/badge/Deno-2-000000?logo=deno&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-server-3178C6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-database-003B57?logo=sqlite&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/Vanilla-JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Arabic RTL](https://img.shields.io/badge/Arabic-RTL-first-0F665E)

</div>

---

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/dashboard.webp" alt="MedLearn Egypt dashboard" />
    </td>
    <td width="50%">
      <img src="docs/screenshots/lesson.webp" alt="MedLearn Egypt lesson page" />
    </td>
  </tr>
</table>

## Why MedLearn Egypt

Most science education platforms are not designed around the actual learning loop:

```text
lesson -> misconception -> guided question -> quiz -> review -> mastery
```

MedLearn Egypt keeps that loop in one place.

- **Arabic-first interface** with English scientific terms preserved where useful
- **Four learning stages** covering secondary-school biology progression
- **Six science subjects** from cell biology to pathology
- **Server-side quiz scoring** instead of trusting the browser
- **Personal mastery analytics** stored per account
- **Guest mode** with zero-password onboarding and automatic cleanup
- **Data export and deletion** for account control
- **Self-hosted fonts and assets** with no CDN dependency

---

## Product Tour

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/mobile-curriculum.webp" alt="Curriculum" /><br />
      <strong>Curriculum</strong><br />
      19 lessons across 4 stages
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/quizzes.webp" alt="Quiz bank" /><br />
      <strong>Quiz Bank</strong><br />
      Lesson and integrative sets
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/progress.webp" alt="Progress analytics" /><br />
      <strong>Progress</strong><br />
      Mastery, streaks, trends, and mistakes
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/body-lab.webp" alt="Body systems lab" /><br />
      <strong>Body Systems Lab</strong>
    </td>
    <td align="center">
      <img src="docs/screenshots/cell-lab.webp" alt="Interactive cell lab" /><br />
      <strong>Cell Lab</strong>
    </td>
    <td align="center">
      <img src="docs/screenshots/microscope-lab.webp" alt="Virtual microscope" /><br />
      <strong>Virtual Microscope</strong>
    </td>
  </tr>
</table>

## Curriculum

| Area | What it teaches |
|---|---|
| علم الخلية | Cells, organelles, membranes, division, and transport |
| الكيمياء الحيوية | Macromolecules, enzymes, metabolism, and ATP |
| التشريح البشري | Tissues and organ systems |
| فسيولوجيا الإنسان | Circulation, respiration, digestion, kidneys, and nervous control |
| الأحياء الدقيقة | Microorganisms, infection, and immunity |
| أساسيات علم الأمراض | Inflammation, disease, and basic pathology |

The learning experience includes 19 lessons, 6 subjects, 4 stages, 65 core questions, and a 8-question integrative challenge.

---

## Interactive Tools

### 🧬 Cell Lab

- Animal and plant cells
- Selectable structures
- Structure cards and exact English terms
- Cell comparison table
- SwissBioPics-backed biological imagery

### 🫀 Body Systems Lab

- Circulatory
- Respiratory
- Digestive
- Urinary
- Nervous

### 🔬 Virtual Microscope

- Onion epidermis
- Human cheek cells
- Baker's yeast
- Objective magnification
- Focus and illumination controls

> The microscope is a learning simulator with simplified SVG specimens. It is not presented as real microscopy.

### 🧠 Socratic Tutor

A local, rule-guided tutor that:

- Starts from selected biology concepts
- Gives hints before explanations
- Detects common misconceptions
- Stores conversation state
- Guards medical and identity questions

It is educational software, not an external medical AI service.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Server | Deno 2 |
| Language | TypeScript |
| Database | SQLite with WAL |
| Frontend | Vanilla JavaScript modules |
| Rendering | Server-rendered static shell + client-side SPA |
| Charts | Native dependency-free SVG |
| Fonts | IBM Plex Sans Arabic, locally hosted |
| Visuals | Licensed SVG, PNG, and pinned Three.js/GLB prototypes |

No frontend framework. No build step. No CDN dependency.

---

## Quick Start

### Requirements

- [Deno 2](https://docs.deno.com/runtime/)
- Windows, macOS, or Linux

### Run

```bash
deno run -A server/main.ts
```

The server listens on `http://localhost:8000` by default.

### Environment

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8000` | HTTP port |
| `HOST` | `0.0.0.0` | Bind address |
| `MEDLEARN_DB` | `data/medlearn.db` | SQLite database path |

Example:

```bash
PORT=8010 HOST=127.0.0.1 MEDLEARN_DB=:memory: deno run -A server/main.ts
```

`MEDLEARN_DB=:memory:` is appropriate for disposable testing.

---

## Test

```bash
deno test -A tests/api_test.ts
```

The API suite covers:

- Content and curriculum integrity
- Public endpoints
- Guest upgrade and student login
- CSRF protection
- Quiz lifecycle and scoring
- Attempt ownership
- Analytics
- Tutor behavior
- Data export and account deletion

Optional browser smoke test:

```bash
python tests/browser_smoke.py
```

The browser smoke test requires Playwright and a local Chromium browser.

---

## Architecture

```text
Browser
  ├── Static HTML/CSS/JavaScript
  ├── SPA route renderer
  └── Fetch API client
           |
           v
      Deno server
           ├── Authentication
           ├── Session cookies
           ├── Authorization
           ├── Quiz scoring
           ├── Analytics
           ├── Tutor engine
           └── Static file server
                     |
                     v
                  SQLite
                ├── users
                ├── sessions
                ├── progress
                ├── attempts
                ├── answers
                ├── tutor state
                ├── messages
                └── activity
```

---

## Routes

| Route | Purpose |
|---|---|
| `/` | Landing or dashboard |
| `/curriculum` | Full curriculum |
| `/subjects/:id` | Subject overview |
| `/lessons/:slug` | Lesson detail |
| `/labs` | Interactive lab index |
| `/labs/cell` | Animal and plant cell lab |
| `/labs/body` | Human body systems lab |
| `/labs/microscope` | Virtual microscope |
| `/quizzes` | Quiz bank |
| `/quiz/:setId` | Quiz runner |
| `/tutor` | Socratic tutor |
| `/progress` | Personal analytics |
| `/references` | Scientific references |
| `/account` | Profile, export, and deletion |

---

## Data & Privacy

- Passwords use PBKDF2-SHA256
- Session tokens are stored as hashes
- Mutating API requests use custom-header and origin checks
- Export is available from the account page
- Account deletion removes user-owned database rows
- Guest accounts are cleaned by inactivity

Review the export and deletion behavior before deploying with real user data.

---

## Backup & Restore

PowerShell scripts are included for disposable or operator-controlled backups:

```powershell
.\scripts\backup-database.ps1 `
  -DatabasePath "data/medlearn.db" `
  -BackupDirectory "backups"
```

Restore with a confirmation prompt:

```powershell
.\scripts\restore-database.ps1 `
  -BackupPath "backups/medlearn-example.sqlite3" `
  -DatabasePath "data/medlearn.db"
```

The restore script must not be used against a running production database. Stop the service, verify the backup, and then restore.

---

## Assets & Licenses

Licensing metadata is recorded in [`public/assets/biology/credits.json`](public/assets/biology/credits.json).

| Asset family | License |
|---|---|
| Circulatory, respiratory, and digestive diagrams | Public domain |
| Urinary and nervous diagrams | CC BY-SA 3.0 |
| SwissBioPics human and plant cell SVGs | CC BY 4.0 |
| BodyParts3D prototype meshes | CC BY 4.0 |
| Three.js | MIT |

Always retain required attribution and review the official source license before redistribution or commercial use.

Official sources:

- [SwissBioPics](https://www.swissbiopics.org/)
- [BodyParts3D / Anatomography](https://lifesciencedb.jp/bp3d/?lng=en)
- [Three.js](https://threejs.org/)
- [Wikimedia Commons](https://commons.wikimedia.org/)

---

## Important Visual Boundary

The virtual microscope is a stylized educational SVG simulator.

The 3D anatomy is currently a prototype:

- Heart and nervous-system models have browser verification
- Respiratory, digestive, and urinary 3D buttons remain unavailable
- 3D models are not yet clinically or academically reviewed

Do not present a prototype GLB as a complete anatomy atlas.

---

## Project Structure

```text
server/
  app.ts                 HTTP/API routing
  auth.ts                Password and session handling
  db.ts                  SQLite schema and helpers
  analytics.ts           Mastery and progress analytics
  tutor/                 Local Socratic tutor
  content/               Lessons, quizzes, references

public/
  index.html
  css/styles.css
  js/main.js
  js/labs/               Interactive labs
  js/views/              SPA views
  assets/biology/        Biology assets and credits
  vendor/three/          Pinned Three.js runtime

tests/
  api_test.ts
  browser_smoke.py
  swiss_shape_clicks.py

scripts/
  backup-database.ps1
  restore-database.ps1
  build-bodyparts3d-prototypes.py

docs/
  screenshots/
```

---

## Contributing

Small, precise contributions are preferred.

1. Work in a separate fixed copy or feature branch.
2. Run `deno test -A tests/api_test.ts`.
3. Run browser smoke tests for UI changes.
4. Keep biology claims linked to a reliable reference.
5. Record every visual source and license.
6. Never change tests to hide a failure.

Before adding 3D:

- Verify the FMA/organ mapping
- Export the mesh to GLB
- Add desktop/mobile screenshots
- Test orbit, zoom, loading, fallback, and keyboard access
- Record all source and derivative-work credits

---

## Medical Disclaimer

MedLearn Egypt is an educational platform for secondary-school biology. It does not provide diagnosis, treatment, or professional medical advice.

---

<div align="center">

**من الخلية إلى الحياة.**

*Built for students. Designed for understanding.*

</div>
