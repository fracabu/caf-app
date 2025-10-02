import { Router } from 'express';
import { readJSON } from '../db.js';
import type { Payslip, Employee } from '../types.js';

const router = Router();

// GET /api/payslips - Get all payslips
router.get('/', async (req, res) => {
  try {
    const payslips = await readJSON<Payslip[]>('payslips.json');
    res.json(payslips);
  } catch (error) {
    console.error('Error fetching payslips:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/employees - Get all employees
router.get('/', async (req, res) => {
  try {
    const employees = await readJSON<Employee[]>('employees.json');
    res.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
