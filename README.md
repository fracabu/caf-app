# MVP Buste Paga - CAF

Sistema MVP per la gestione delle buste paga con inserimento variabili mensili, esportazione CSV, caricamento e pubblicazione cedolini.

## Stack Tecnologico

- **Frontend**: Vue 3 + Vite + Pinia + TailwindCSS
- **Backend**: Node.js + Express + TypeScript
- **Storage**: File-based (JSON + filesystem)
- **Deploy**: Render

## Struttura del Progetto

```
mvp-paghe/
├── apps/
│   ├── frontend/          # Vue 3 application
│   └── backend/           # Express API server
├── data/                  # JSON database files
├── storage/              # PDF files and exports
└── render.yaml           # Render deployment config
```

## Setup Locale

### Prerequisiti

- Node.js 20+
- npm o yarn

### Installazione

```bash
# Installa le dipendenze
npm install

# Installa le dipendenze dei workspace
cd apps/backend && npm install
cd ../frontend && npm install
```

### Configurazione

Copia `.env.example` in `.env` e configura:

```env
PORT=3000
FRONTEND_URL=http://localhost:5173
STORAGE_BASE=./storage
DATA_BASE=./data
```

### Avvio in Sviluppo

```bash
# Dalla root del progetto
npm run dev

# Oppure separatamente:
npm run dev:backend   # Porta 3000
npm run dev:frontend  # Porta 5173
```

L'applicazione sarà disponibile su `http://localhost:5173`

## Funzionalità Principali

### Dashboard

- Elenco di tutti i payrun (periodi paga)
- Creazione nuovo periodo
- Navigazione al dettaglio payrun
- Esportazione CSV

### Gestione Payrun

**Tab Variabili:**
- Inserimento/modifica variabili mensili per dipendente
- Voci supportate: ORE_BASE, ORE_STR_25, FERIE, PERMESSI, PREMIO, etc.
- Cambio stato: bozza → revisione → approvato → pubblicato

**Tab Cedolini:**
- Upload multiplo PDF (formato: `MATRICOLA_YYYY-MM.pdf`)
- Pubblicazione cedolini con generazione artefatti

### Archivio Cedolini

- Ricerca per azienda e periodo
- Download PDF con tracking lettura
- Visualizzazione stato pubblicazione

## API Endpoints

### Payruns

- `POST /api/payruns` - Crea nuovo payrun
- `GET /api/payruns` - Lista payruns
- `GET /api/payruns/:id` - Dettaglio payrun
- `POST /api/payruns/:id/status` - Cambia stato

### Variabili

- `POST /api/payruns/:id/variables` - Upsert variabili

### Export

- `GET /api/payruns/:id/export.csv` - Esporta CSV

### Cedolini

- `POST /api/payruns/:id/payslips/upload` - Upload PDF
- `POST /api/payruns/:id/payslips/publish` - Pubblica cedolini
- `GET /api/payslips/:id/download` - Download PDF

## Formato CSV Export

```csv
matricola;periodo;voce;quantita;importo;note
A0123;2025-09;ORE_STR_25;10;0;straordinario feriale
A0123;2025-09;FERIE;-8;0;ferie godute
```

- Encoding: UTF-8 con BOM
- Separatore: `;`
- Ordinamento: matricola ASC, voce ASC

## Artefatti Pubblicazione

Quando si pubblicano i cedolini, vengono generati:

1. `payslips_manifest.csv` - Manifest CSV dei cedolini
2. `payslips_manifest.json` - Manifest JSON
3. `checksums.sha256` - Hash SHA-256 dei file
4. `webhook_payload.json` - Payload webhook pronto all'uso

## Build per Produzione

```bash
# Build completo
npm run build

# Build singolo
npm run build:backend
npm run build:frontend
```

## Deploy su Render

Il progetto include `render.yaml` configurato per il deploy automatico:

- **Backend**: Web service Node.js
- **Frontend**: Static site

Variabili ambiente richieste su Render:
- `STORAGE_BASE=./storage`
- `DATA_BASE=./data`
- `NODE_ENV=production`

## Seed Data

Al primo avvio, il backend crea automaticamente:
- 2 aziende (ACME SRL, BETA SPA)
- 4 dipendenti (2 per azienda)
- 1 payrun di esempio (ACME, Settembre 2025)

## Validazioni

- Periodo: formato `YYYY-MM`
- Voce: deve essere nell'elenco standard
- Quantità: `>= 0` (eccetto FERIE/PERMESSI: `>= -200`)
- Importo: `>= 0`
- PDF filename: `MATRICOLA_YYYY-MM.pdf`

## Audit Log

Tutte le operazioni critiche vengono registrate in `audit.json`:
- `CSV_EXPORTED`
- `PDF_UPLOADED`
- `PDF_PUBLISHED`
- `PDF_DOWNLOADED`

## Licenza

MIT
