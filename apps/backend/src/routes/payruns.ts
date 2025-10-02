import { Router } from 'express';
import { createId } from '@paralleldrive/cuid2';
import { readJSON, writeJSON } from '../db.js';
import type {
  Payrun,
  Company,
  Employee,
  Variable,
  PayrunStatus,
} from '../types.js';

const router = Router();

// POST /api/payruns - Create payrun
router.post('/', async (req, res) => {
  try {
    const { companyId, periodYm } = req.body;

    // Validate periodYm format
    if (!/^\d{4}-\d{2}$/.test(periodYm)) {
      return res.status(400).json({ error: 'Invalid period format. Use YYYY-MM' });
    }

    // Check if company exists
    const companies = await readJSON<Company[]>('companies.json');
    const company = companies.find((c) => c.id === companyId);
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    // Check for duplicate
    const payruns = await readJSON<Payrun[]>('payruns.json');
    const existing = payruns.find(
      (p) => p.companyId === companyId && p.periodYm === periodYm
    );
    if (existing) {
      return res.status(400).json({ error: 'Payrun already exists for this period' });
    }

    const newPayrun: Payrun = {
      id: createId(),
      companyId,
      periodYm,
      status: 'bozza',
    };

    payruns.push(newPayrun);
    await writeJSON('payruns.json', payruns);

    res.status(201).json(newPayrun);
  } catch (error) {
    console.error('Error creating payrun:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/payruns - Get payruns with details
router.get('/', async (req, res) => {
  try {
    const { companyId, periodYm } = req.query;

    let payruns = await readJSON<Payrun[]>('payruns.json');
    const companies = await readJSON<Company[]>('companies.json');
    const employees = await readJSON<Employee[]>('employees.json');
    const variables = await readJSON<Variable[]>('variables.json');

    // Filter by query params
    if (companyId) {
      payruns = payruns.filter((p) => p.companyId === companyId);
    }
    if (periodYm) {
      payruns = payruns.filter((p) => p.periodYm === periodYm);
    }

    // Enrich with company and employee data
    const enriched = payruns.map((payrun) => {
      const company = companies.find((c) => c.id === payrun.companyId);
      const companyEmployees = employees.filter(
        (e) => e.companyId === payrun.companyId
      );
      const payrunVariables = variables.filter((v) => v.payrunId === payrun.id);

      return {
        ...payrun,
        company,
        employees: companyEmployees,
        variables: payrunVariables,
      };
    });

    // If specific query, return single object; otherwise array
    if (companyId && periodYm && enriched.length === 1) {
      res.json(enriched[0]);
    } else {
      res.json(enriched);
    }
  } catch (error) {
    console.error('Error fetching payruns:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/payruns/:id - Get single payrun
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const payruns = await readJSON<Payrun[]>('payruns.json');
    const payrun = payruns.find((p) => p.id === id);

    if (!payrun) {
      return res.status(404).json({ error: 'Payrun not found' });
    }

    const companies = await readJSON<Company[]>('companies.json');
    const employees = await readJSON<Employee[]>('employees.json');
    const variables = await readJSON<Variable[]>('variables.json');

    const company = companies.find((c) => c.id === payrun.companyId);
    const companyEmployees = employees.filter(
      (e) => e.companyId === payrun.companyId
    );
    const payrunVariables = variables.filter((v) => v.payrunId === payrun.id);

    res.json({
      ...payrun,
      company,
      employees: companyEmployees,
      variables: payrunVariables,
    });
  } catch (error) {
    console.error('Error fetching payrun:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/payruns/:id/status - Change payrun status
router.post('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body as { status: PayrunStatus };

    const validStatuses: PayrunStatus[] = [
      'bozza',
      'revisione',
      'approvato',
      'pubblicato',
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const payruns = await readJSON<Payrun[]>('payruns.json');
    const payrun = payruns.find((p) => p.id === id);

    if (!payrun) {
      return res.status(404).json({ error: 'Payrun not found' });
    }

    payrun.status = status;
    await writeJSON('payruns.json', payruns);

    res.json(payrun);
  } catch (error) {
    console.error('Error updating payrun status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
