import { Router } from 'express';
import { createId } from '@paralleldrive/cuid2';
import { readJSON, writeJSON } from '../db.js';
import type {
  Payrun,
  Variable,
  Employee,
  AuditLog,
} from '../types.js';

const router = Router();

// GET /api/payruns/:id/export.csv - Export variables as CSV
router.get('/:id/export.csv', async (req, res) => {
  try {
    const { id: payrunId } = req.params;

    const payruns = await readJSON<Payrun[]>('payruns.json');
    const payrun = payruns.find((p) => p.id === payrunId);

    if (!payrun) {
      return res.status(404).json({ error: 'Payrun not found' });
    }

    const variables = await readJSON<Variable[]>('variables.json');
    const employees = await readJSON<Employee[]>('employees.json');

    const payrunVariables = variables.filter((v) => v.payrunId === payrunId);

    // Build CSV rows
    const rows: string[] = [];

    for (const variable of payrunVariables) {
      const employee = employees.find((e) => e.id === variable.employeeId);
      if (!employee) continue;

      const matricola = employee.matricola;
      const periodo = payrun.periodYm;
      const voce = variable.voce;
      const quantita = variable.quantita ?? 0;
      const importo = variable.importo ?? 0;
      const note = variable.note ?? '';

      rows.push({
        matricola,
        voce,
        quantita,
        importo,
        note,
        // For sorting
        _matricola: matricola,
        _voce: voce,
        // Final row
        row: `${matricola};${periodo};${voce};${quantita};${importo};${note}`,
      });
    }

    // Sort by matricola asc, then voce
    rows.sort((a, b) => {
      if (a._matricola !== b._matricola) {
        return a._matricola.localeCompare(b._matricola);
      }
      return a._voce.localeCompare(b._voce);
    });

    const csv =
      'matricola;periodo;voce;quantita;importo;note\n' +
      rows.map((r) => r.row).join('\n');

    // Write audit log
    const audit = await readJSON<AuditLog[]>('audit.json');
    audit.push({
      id: createId(),
      action: 'CSV_EXPORTED',
      entity: 'payrun',
      entityId: payrunId,
      ts: new Date().toISOString(),
    });
    await writeJSON('audit.json', audit);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="variables_export_${payrun.periodYm}.csv"`
    );
    res.send('\ufeff' + csv); // BOM for UTF-8
  } catch (error) {
    console.error('Error exporting CSV:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
