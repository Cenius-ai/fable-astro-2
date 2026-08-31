# Fable — production-ready Astro monitoring dashboard starter

Want to run your own monitoring dashboard without paying for SaaS? **Fable** is a free, Apache-2.0-licensed Astro project that you can clone and self-host today. Fable is a client-side customer feedback survey/form builder built with Astro and TypeScript. Every Fable feature — every screen, every seed record — is here. [Open Fable on cenius.ai](https://cenius.ai/marketplace/p/fable-2?ref=gh&utm_campaign=fable-astro-2) to modify it without writing code.


[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE) ![Stack](https://img.shields.io/badge/Stack-Astro-3b82f6) [![Built with cenius.ai](https://img.shields.io/badge/Built%20with-cenius.ai-8b5cf6)](https://cenius.ai)

[![Open in cenius.ai](https://img.shields.io/badge/▶%20Open%20%26%20edit%20in-cenius.ai-8b5cf6?style=for-the-badge)](https://cenius.ai/marketplace/p/fable-2?ref=gh&utm_campaign=fable-astro-2)

> **▶ [Open & edit in cenius.ai](https://cenius.ai/marketplace/p/fable-2?ref=gh&utm_campaign=fable-astro-2)** — one click to an editable workspace: describe changes in plain English, get an instant preview, one-click deploy and host. Modifications made on the platform come with full rebrand & relicense rights.

_Local clone? See [Quick start](#quick-start) below. cenius.ai is the zero-setup path._

## Demo

![Fable demo — monitoring dashboard built with Astro](.github/media/hero.gif)

▶ **[See it in action](https://cenius.ai/marketplace/p/fable-2?ref=gh&utm_campaign=fable-astro-2)** — full demo on the project page · [MP4](.github/media/demo.mp4)

## Screenshots

<img src=".github/media/shot-1.png" width="32%" alt="Fable monitoring dashboard screenshot 1"/> <img src=".github/media/shot-2.png" width="32%" alt="Fable monitoring dashboard screenshot 2"/> <img src=".github/media/shot-3.png" width="32%" alt="Fable monitoring dashboard screenshot 3"/>

## Features

- Survey CRUD
- Response Collection
- Charts Summary
- Seeded Demo Data
- Responsive UI with Light/Dark Mode
- Survey Sharing
- Data Export
- Survey Editing & Deletion

## Quick start

```bash
./install.sh   # installs dependencies + seeds demo data
```

See [`INSTALL.md`](INSTALL.md) for full setup and usage instructions.

## Usage guide

### 1. Start the Application

From the project root, run:

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:4321` (or the custom port you configured).

### 2. Dashboard – `/`

View a list of all surveys. Click on a survey to access its actions (edit, results, share, take).

### 3. Create Survey – `/create`

Build a new survey by adding questions of various types. Use the form to customise question texts and options.

### 4. Edit Survey – `/edit?id=<id>`

Modify an existing survey. The edit page loads the survey data by its unique `id` parameter.

### 5. View Results – `/results?id=<id>`

See a graphical summary of all responses for a specific survey, rendered with Chart.js charts.

### 6. Share Survey – `/share?id=<id>`

Obtain a shareable link that can be sent to respondents. The link points to the survey-taking page.

### 7. Take Survey – `/survey?id=<id>`

Respondents use this page to fill out the survey with the given `id`.

### 8. REST API

The application exposes internal API endpoints. They can be accessed directly (`http://localhost:4321/api/...`) for programmatic use.

- **List all surveys**:
  ```bash
  curl http://localhost:4321/api/surveys
  ```

- **Get a single survey**:
  ```bash
  curl http://localhost:4321/api/surveys/<id>
  ```

_Full guide: [`USAGE.md`](USAGE.md)_

## Architecture

Run `./install.sh` once to install packages and populate demo data — the app is ready to use immediately after. The Astro codebase (44 files) is self-contained — no external services needed to evaluate it. Top-level layout: `public/`, `src/`. For environment-specific setup, see [`INSTALL.md`](INSTALL.md).

## FAQ

### Can I deploy Fable on my own infrastructure?

Grab the repo and run `./install.sh` — it handles packages and seed data in one go. After that, [`INSTALL.md`](INSTALL.md) walks you through starting the server. No external accounts required.

### Which technology stack does Fable use?

Fable is a Astro application — and this repository holds the complete, runnable source, not a stripped-down sample. Highlights include survey Sharing.

### What license does Fable use?

It is. Apache-2.0 licensing means you can build a product on it, sell it, or use it inside a company with no fees. Details: [LICENSE](LICENSE).

### Is it possible to white-label Fable for a client?

Yes. You can edit the source directly under the MIT license, or [remix it on cenius.ai](https://cenius.ai/marketplace/p/fable-2?ref=gh&utm_campaign=fable-astro-2) — the platform route grants full rebrand and relicense rights over your derivative.

### Is Fable editable without a developer?

Describe what you want changed on [cenius.ai](https://cenius.ai/marketplace/p/fable-2?ref=gh&utm_campaign=fable-astro-2) — no code editing needed; the platform produces a fresh build you can download and deploy.

## License & rebranding

Released under the [Apache License 2.0](LICENSE) (© 2026 Cenius AI) — free for personal and commercial use. The Cenius name/logo are trademarks (see NOTICE).

**Need a customized version?** [Remix this app on cenius.ai](https://cenius.ai/marketplace/p/fable-2?ref=gh&utm_campaign=fable-astro-2) — modifications made on the platform come with **full rebrand & relicense rights** over your derivative.

## Built with cenius.ai

This entire application — code, design, seeded demo data — was generated on **[cenius.ai](https://cenius.ai)** from a plain-English description.

- 🚀 [Build your own app on cenius.ai](https://cenius.ai)
- 🎛️ [Remix Fable on the marketplace](https://cenius.ai/marketplace/p/fable-2?ref=gh&utm_campaign=fable-astro-2) — open it in a workspace, prompt for changes, and ship your own version.

More open-source apps: [the Cenius-ai catalog](https://github.com/Cenius-ai) · [showcase index](https://github.com/Cenius-ai/showcase)
