import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { ensureDataDir } from './db.js';
import { seedData } from './seed.js';
import payrunsRouter from './routes/payruns.js';
import variablesRouter from './routes/variables.js';
import exportRouter from './routes/export.js';
import payslipsRouter from './routes/payslips.js';
import { readJSON } from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware
app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for storage
const STORAGE_BASE = process.env.STORAGE_BASE || './storage';
app.use('/storage', express.static(path.resolve(STORAGE_BASE)));

// API Routes
app.use('/api/payruns', payrunsRouter);
app.use('/api/payruns', variablesRouter);
app.use('/api/payruns', exportRouter);
app.use('/api/payslips', payslipsRouter);

// Additional data endpoints
app.get('/api/employees', async (req, res) => {
  try {
    const employees = await readJSON('employees.json');
    res.json(employees);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize data and start server
async function start() {
  try {
    await ensureDataDir();
    await seedData();

    app.listen(PORT, () => {
      console.log(`🚀 Backend server running on port ${PORT}`);
      console.log(`📁 Storage base: ${STORAGE_BASE}`);
      console.log(`📊 Data base: ${process.env.DATA_BASE || './data'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
