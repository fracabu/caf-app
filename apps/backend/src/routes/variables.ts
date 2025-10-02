import { Router } from 'express';
import { createId } from '@paralleldrive/cuid2';
import { readJSON, writeJSON } from '../db.js';
import type { Variable, Payrun, Employee, VoceType } from '../types.js';

const router = Router();

const VALID_VOCI: VoceType[] = [
  'ORE_BASE',
  'ORE_STR_25',
  'ORE_STR_50',
  'ORE_NOTT',
  'ORE_FEST',
  'FERIE',
  'PERMESSI',
  'MALATTIA',
  'MATERNITA',
  'INFORTUNIO',
  'PREMIO',
  'UNA_TANTUM',
  'RIMBORSO',
];

// POST /api/payruns/:id/variables - Upsert variables
router.post('/:id/variables', async (req, res) => {
  try {
    const { id: payrunId } = req.params;
    const variablesInput = req.body as Array<{
      employeeId: string;
      voce: VoceType;
      quantita?: number;
      importo?: number;
      note?: string;
    }>;

    // Validate payrun exists
    const payruns = await readJSON<Payrun[]>('payruns.json');
    const payrun = payruns.find((p) => p.id === payrunId);
    if (!payrun) {
      return res.status(404).json({ error: 'Payrun not found' });
    }

    // Validate employees
    const employees = await readJSON<Employee[]>('employees.json');
    const companyEmployees = employees.filter(
      (e) => e.companyId === payrun.companyId
    );

    // Validate input
    for (const varInput of variablesInput) {
      // Check employee exists and belongs to company
      const employee = companyEmployees.find((e) => e.id === varInput.employeeId);
      if (!employee) {
        return res.status(400).json({
          error: `Employee ${varInput.employeeId} not found or doesn't belong to this company`,
        });
      }

      // Validate voce
      if (!VALID_VOCI.includes(varInput.voce)) {
        return res.status(400).json({ error: `Invalid voce: ${varInput.voce}` });
      }

      // Validate quantita
      if (varInput.quantita !== undefined) {
        if (
          ['FERIE', 'PERMESSI'].includes(varInput.voce) &&
          varInput.quantita < -200
        ) {
          return res.status(400).json({
            error: 'FERIE/PERMESSI quantità must be >= -200',
          });
        }
        if (
          !['FERIE', 'PERMESSI'].includes(varInput.voce) &&
          varInput.quantita < 0
        ) {
          return res.status(400).json({
            error: `${varInput.voce} quantità must be >= 0`,
          });
        }
      }

      // Validate importo
      if (varInput.importo !== undefined && varInput.importo < 0) {
        return res.status(400).json({ error: 'importo must be >= 0' });
      }
    }

    // Upsert variables
    let variables = await readJSON<Variable[]>('variables.json');
    const now = new Date().toISOString();

    for (const varInput of variablesInput) {
      // Find existing variable (by payrunId + employeeId + voce)
      const existingIndex = variables.findIndex(
        (v) =>
          v.payrunId === payrunId &&
          v.employeeId === varInput.employeeId &&
          v.voce === varInput.voce
      );

      const variable: Variable = {
        id: existingIndex >= 0 ? variables[existingIndex].id : createId(),
        payrunId,
        employeeId: varInput.employeeId,
        voce: varInput.voce,
        quantita: varInput.quantita,
        importo: varInput.importo,
        note: varInput.note,
        createdAt: existingIndex >= 0 ? variables[existingIndex].createdAt : now,
      };

      if (existingIndex >= 0) {
        variables[existingIndex] = variable;
      } else {
        variables.push(variable);
      }
    }

    await writeJSON('variables.json', variables);

    // Return updated variables for this payrun
    const payrunVariables = variables.filter((v) => v.payrunId === payrunId);
    res.json(payrunVariables);
  } catch (error) {
    console.error('Error upserting variables:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
