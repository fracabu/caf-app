<h1 align="center">CAF App</h1>
<h3 align="center">Payroll Management MVP System</h3>

<p align="center">
  <em>Monthly variables, CSV export, payslip upload and publishing</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Render-46E3B7?style=flat-square&logo=render&logoColor=white" alt="Render" />
</p>

<p align="center">
  :gb: <a href="#english">English</a> | :it: <a href="#italiano">Italiano</a>
</p>

---

<a name="english"></a>
## :gb: English

### Overview

MVP system for payroll management with monthly variable entry, CSV export, payslip upload and publishing. Full-stack application with Vue 3 frontend and Node.js/Express backend.

### Features

- **Dashboard** - List all payruns, create periods, export CSV
- **Variables Tab** - Enter/edit monthly variables per employee
- **Payslips Tab** - Multi-upload PDF, publish with artifact generation
- **Archive** - Search by company and period, download with read tracking
- **Audit Log** - All critical operations logged

### Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Vue 3 + Vite + Pinia + TailwindCSS |
| Backend | Node.js + Express + TypeScript |
| Storage | File-based (JSON + filesystem) |
| Deploy | Render |

### Quick Start

```bash
git clone https://github.com/fracabu/caf-app.git
cd caf-app
npm install

cd apps/backend && npm install
cd ../frontend && npm install

# Development
npm run dev
```

Access at `http://localhost:5173`

### API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /api/payruns` | Create payrun |
| `GET /api/payruns/:id/export.csv` | Export CSV |
| `POST /api/payruns/:id/payslips/upload` | Upload PDF |
| `POST /api/payruns/:id/payslips/publish` | Publish payslips |

---

<a name="italiano"></a>
## :it: Italiano

### Panoramica

Sistema MVP per la gestione delle buste paga con inserimento variabili mensili, esportazione CSV, caricamento e pubblicazione cedolini. Applicazione full-stack con frontend Vue 3 e backend Node.js/Express.

### Funzionalita

- **Dashboard** - Elenco payrun, creazione periodi, export CSV
- **Tab Variabili** - Inserimento/modifica variabili mensili per dipendente
- **Tab Cedolini** - Upload multiplo PDF, pubblicazione con generazione artefatti
- **Archivio** - Ricerca per azienda e periodo, download con tracking lettura
- **Audit Log** - Tutte le operazioni critiche registrate

### Stack Tecnologico

| Layer | Tecnologia |
|-------|------------|
| Frontend | Vue 3 + Vite + Pinia + TailwindCSS |
| Backend | Node.js + Express + TypeScript |
| Storage | File-based (JSON + filesystem) |
| Deploy | Render |

### Avvio Rapido

```bash
git clone https://github.com/fracabu/caf-app.git
cd caf-app
npm install

cd apps/backend && npm install
cd ../frontend && npm install

# Sviluppo
npm run dev
```

Accedi su `http://localhost:5173`

### Endpoint API

| Endpoint | Descrizione |
|----------|-------------|
| `POST /api/payruns` | Crea payrun |
| `GET /api/payruns/:id/export.csv` | Esporta CSV |
| `POST /api/payruns/:id/payslips/upload` | Upload PDF |
| `POST /api/payruns/:id/payslips/publish` | Pubblica cedolini |

---

## Requirements

- Node.js 20+

## License

MIT

---

<p align="center">
  <a href="https://github.com/fracabu">
    <img src="https://img.shields.io/badge/Made_by-fracabu-8B5CF6?style=flat-square" alt="Made by fracabu" />
  </a>
</p>
