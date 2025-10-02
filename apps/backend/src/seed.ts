import { createId } from '@paralleldrive/cuid2';
import { readJSON, writeJSON } from './db.js';
import type {
  Company,
  Employee,
  Payrun,
  Variable,
  Payslip,
  AuditLog,
} from './types.js';

export async function seedData(): Promise<void> {
  // Check if data already exists
  const companies = await readJSON<Company[]>('companies.json');
  if (companies.length > 0) {
    console.log('Data already seeded, skipping...');
    return;
  }

  console.log('Seeding initial data...');

  // Create companies
  const acme: Company = {
    id: createId(),
    name: 'ACME SRL',
    code: 'ACME-SRL',
    vatNumber: '12345678901',
    pec: 'acme@pec.it',
  };

  const beta: Company = {
    id: createId(),
    name: 'BETA SPA',
    code: 'BETA-SPA',
    vatNumber: '09876543210',
    pec: 'beta@pec.it',
  };

  await writeJSON('companies.json', [acme, beta]);

  // Create employees
  const employees: Employee[] = [
    {
      id: createId(),
      companyId: acme.id,
      matricola: 'A0123',
      cf: 'RSSMRA80A01H501U',
      firstName: 'Mario',
      lastName: 'Rossi',
      level: 'Quadro',
      costCenter: 'AMM',
      email: 'mario.rossi@acme.it',
    },
    {
      id: createId(),
      companyId: acme.id,
      matricola: 'A0456',
      cf: 'VRDGPP85M15F205X',
      firstName: 'Giuseppe',
      lastName: 'Verdi',
      level: 'Impiegato',
      costCenter: 'PROD',
      email: 'giuseppe.verdi@acme.it',
    },
    {
      id: createId(),
      companyId: beta.id,
      matricola: 'B0001',
      cf: 'BNCLRA90D45A662Y',
      firstName: 'Laura',
      lastName: 'Bianchi',
      level: 'Dirigente',
      costCenter: 'DIR',
      email: 'laura.bianchi@beta.it',
    },
    {
      id: createId(),
      companyId: beta.id,
      matricola: 'B0002',
      cf: 'NREGNN88H10L219K',
      firstName: 'Giovanni',
      lastName: 'Neri',
      level: 'Operaio',
      costCenter: 'PROD',
      email: 'giovanni.neri@beta.it',
    },
  ];

  await writeJSON('employees.json', employees);

  // Create a sample payrun for ACME, September 2025
  const payrun: Payrun = {
    id: createId(),
    companyId: acme.id,
    periodYm: '2025-09',
    status: 'bozza',
  };

  await writeJSON('payruns.json', [payrun]);

  // Initialize empty arrays for other entities
  await writeJSON<Variable[]>('variables.json', []);
  await writeJSON<Payslip[]>('payslips.json', []);
  await writeJSON<AuditLog[]>('audit.json', []);

  console.log('Seed data created successfully!');
}
