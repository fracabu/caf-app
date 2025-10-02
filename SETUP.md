# Guida Setup Rapido

## Installazione e Primo Avvio

### 1. Installa le dipendenze

```bash
# Dalla root del progetto
npm install

# Installa dipendenze backend
cd apps/backend
npm install

# Installa dipendenze frontend
cd ../frontend
npm install
```

### 2. Configura l'ambiente

Dalla root del progetto:

```bash
cp .env.example .env
```

Il file `.env` di default va bene per lo sviluppo locale.

### 3. Avvia l'applicazione

Dalla root del progetto:

```bash
npm run dev
```

Questo comando avvia sia il backend che il frontend in contemporanea.

- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:5173

Apri il browser su http://localhost:5173

### 4. Verifica i dati seed

Al primo avvio, il backend crea automaticamente:
- 2 aziende (ACME SRL, BETA SPA)
- 4 dipendenti
- 1 payrun di esempio per Settembre 2025

## Test delle Funzionalità

### Test 1: Inserimento Variabili ed Export CSV

1. Dalla Dashboard, clicca su "Gestisci" per il payrun ACME - Settembre 2025
2. Nel tab "Variabili", clicca "Aggiungi Riga"
3. Compila i campi:
   - Dipendente: Mario Rossi (A0123)
   - Voce: ORE_STR_25
   - Quantità: 10
   - Importo: 0
   - Note: "straordinario feriale"
4. Aggiungi un'altra riga:
   - Dipendente: Mario Rossi (A0123)
   - Voce: FERIE
   - Quantità: -8
   - Note: "ferie godute"
5. Clicca "Salva"
6. Torna alla Dashboard e clicca "Esporta CSV"
7. Verifica il file scaricato

**Risultato atteso**: File CSV con encoding UTF-8, separatore `;`, contenente le righe inserite.

### Test 2: Upload e Pubblicazione PDF

1. Prepara 2 file PDF di test con nomi:
   - `A0123_2025-09.pdf`
   - `A0456_2025-09.pdf`

2. Torna al payrun ACME - Settembre 2025
3. Vai al tab "Cedolini"
4. Carica entrambi i PDF
5. Verifica che compaiano nella lista "File Caricati"
6. Clicca "Pubblica"
7. Verifica che lo stato del payrun diventi "Pubblicato"

**Risultato atteso**:
- PDF salvati in `/storage/export/2025-09/ACME-SRL/payslips/`
- Generati 4 file nella stessa directory:
  - `payslips_manifest.csv`
  - `payslips_manifest.json`
  - `checksums.sha256`
  - `webhook_payload.json`

### Test 3: Archivio e Download

1. Vai su "Archivio Cedolini" dal menu
2. Filtra per azienda "ACME SRL" e periodo "2025-09"
3. Clicca "Scarica PDF" su un cedolino
4. Verifica il download
5. Ricarica la pagina e verifica che compaia "Letto il" con la data/ora

**Risultato atteso**: PDF scaricato e timestamp "Letto il" aggiornato.

## Struttura File Generati

```
caf-app/
├── data/                          # Database JSON
│   ├── companies.json
│   ├── employees.json
│   ├── payruns.json
│   ├── variables.json
│   ├── payslips.json
│   └── audit.json
└── storage/                       # File storage
    └── export/
        └── 2025-09/
            └── ACME-SRL/
                ├── payslips/
                │   ├── A0123_2025-09.pdf
                │   └── A0456_2025-09.pdf
                ├── payslips_manifest.csv
                ├── payslips_manifest.json
                ├── checksums.sha256
                └── webhook_payload.json
```

## Risoluzione Problemi

### Il backend non si avvia

- Verifica di aver installato Node.js 20+
- Controlla che la porta 3000 sia libera
- Verifica i log per errori di dipendenze

### Il frontend non si connette al backend

- Verifica che il backend sia in esecuzione
- Controlla il file `apps/frontend/vite.config.ts` - il proxy deve puntare a `http://localhost:3000`
- Verifica la variabile `FRONTEND_URL` in `.env`

### Errore "Employee not found" durante upload PDF

- Verifica che il nome del file sia esattamente `MATRICOLA_YYYY-MM.pdf`
- Controlla che la matricola esista in `data/employees.json`
- Verifica che il periodo coincida con quello del payrun

### I dati seed non vengono creati

- Cancella la directory `data/` e riavvia il backend
- Il seed viene eseguito solo se `companies.json` è vuoto

## Build Produzione

```bash
# Build completo
npm run build

# Avvia il backend in produzione
cd apps/backend
npm start

# Il frontend buildato è in apps/frontend/dist
# Serve con un web server (nginx, Apache, etc.) oppure dal backend
```
