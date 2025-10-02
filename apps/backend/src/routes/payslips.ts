import { Router } from 'express';
import { createId } from '@paralleldrive/cuid2';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import {
  readJSON,
  writeJSON,
  ensureStorageDir,
  calculateSHA256,
  getFileSize,
} from '../db.js';
import type {
  Payrun,
  Employee,
  Company,
  Payslip,
  AuditLog,
} from '../types.js';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() !== '.pdf') {
      cb(new Error('Only PDF files are allowed'));
      return;
    }
    cb(null, true);
  },
});

// POST /api/payruns/:id/payslips/upload - Upload multiple PDFs
router.post('/:id/payslips/upload', upload.array('files'), async (req, res) => {
  try {
    const { id: payrunId } = req.params;
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const payruns = await readJSON<Payrun[]>('payruns.json');
    const payrun = payruns.find((p) => p.id === payrunId);

    if (!payrun) {
      return res.status(404).json({ error: 'Payrun not found' });
    }

    const companies = await readJSON<Company[]>('companies.json');
    const company = companies.find((c) => c.id === payrun.companyId);

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const employees = await readJSON<Employee[]>('employees.json');
    const companyEmployees = employees.filter(
      (e) => e.companyId === payrun.companyId
    );

    const payslips = await readJSON<Payslip[]>('payslips.json');
    const audit = await readJSON<AuditLog[]>('audit.json');

    const results: Array<{ filename: string; success: boolean; error?: string }> =
      [];
    const uploadedPayslips: Payslip[] = [];

    // Create storage directory: /storage/export/{YYYY-MM}/{AZIENDA}/payslips/
    const [year, month] = payrun.periodYm.split('-');
    const storageSubPath = `export/${year}-${month}/${company.code}/payslips`;
    const storageDir = await ensureStorageDir(storageSubPath);

    for (const file of files) {
      const filename = file.originalname;

      // Parse filename: MATRICOLA_YYYY-MM.pdf
      const match = filename.match(/^([A-Z0-9]+)_(\d{4}-\d{2})\.pdf$/i);

      if (!match) {
        results.push({
          filename,
          success: false,
          error: 'Invalid filename format. Expected: MATRICOLA_YYYY-MM.pdf',
        });
        continue;
      }

      const [, matricola, periodYm] = match;

      // Check period matches
      if (periodYm !== payrun.periodYm) {
        results.push({
          filename,
          success: false,
          error: `Period mismatch. Expected ${payrun.periodYm}, got ${periodYm}`,
        });
        continue;
      }

      // Find employee
      const employee = companyEmployees.find(
        (e) => e.matricola.toUpperCase() === matricola.toUpperCase()
      );

      if (!employee) {
        results.push({
          filename,
          success: false,
          error: `Employee with matricola ${matricola} not found`,
        });
        continue;
      }

      // Save file
      const filePath = path.join(storageDir, filename);
      await fs.writeFile(filePath, file.buffer);

      // Calculate SHA-256
      const sha256 = await calculateSHA256(filePath);

      // Create or update payslip record
      const fileUrl = `/storage/${storageSubPath}/${filename}`;
      const existingIndex = payslips.findIndex(
        (p) => p.employeeId === employee.id && p.periodYm === periodYm
      );

      const payslip: Payslip = {
        id: existingIndex >= 0 ? payslips[existingIndex].id : createId(),
        employeeId: employee.id,
        periodYm,
        fileUrl,
        sha256,
      };

      if (existingIndex >= 0) {
        payslips[existingIndex] = payslip;
      } else {
        payslips.push(payslip);
      }

      uploadedPayslips.push(payslip);

      // Audit log
      audit.push({
        id: createId(),
        action: 'PDF_UPLOADED',
        entity: 'payslip',
        entityId: payslip.id,
        ts: new Date().toISOString(),
        extra: { filename, employeeId: employee.id },
      });

      results.push({ filename, success: true });
    }

    await writeJSON('payslips.json', payslips);
    await writeJSON('audit.json', audit);

    res.json({ results, uploaded: uploadedPayslips });
  } catch (error: any) {
    console.error('Error uploading payslips:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// POST /api/payruns/:id/payslips/publish - Publish payslips
router.post('/:id/payslips/publish', async (req, res) => {
  try {
    const { id: payrunId } = req.params;

    const payruns = await readJSON<Payrun[]>('payruns.json');
    const payrun = payruns.find((p) => p.id === payrunId);

    if (!payrun) {
      return res.status(404).json({ error: 'Payrun not found' });
    }

    const companies = await readJSON<Company[]>('companies.json');
    const company = companies.find((c) => c.id === payrun.companyId);

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const employees = await readJSON<Employee[]>('employees.json');
    const payslips = await readJSON<Payslip[]>('payslips.json');
    const audit = await readJSON<AuditLog[]>('audit.json');

    // Find payslips for this payrun
    const companyEmployees = employees.filter(
      (e) => e.companyId === payrun.companyId
    );
    const employeeIds = companyEmployees.map((e) => e.id);

    const payrunPayslips = payslips.filter(
      (p) => employeeIds.includes(p.employeeId) && p.periodYm === payrun.periodYm
    );

    if (payrunPayslips.length === 0) {
      return res.status(400).json({ error: 'No payslips to publish' });
    }

    const publishedAt = new Date().toISOString();

    // Update payslips with publishedAt
    for (const payslip of payrunPayslips) {
      const index = payslips.findIndex((p) => p.id === payslip.id);
      if (index >= 0) {
        payslips[index].publishedAt = publishedAt;
      }
    }

    await writeJSON('payslips.json', payslips);

    // Generate manifest and checksums
    const [year, month] = payrun.periodYm.split('-');
    const storageSubPath = `export/${year}-${month}/${company.code}`;
    const storageDir = await ensureStorageDir(storageSubPath);
    const STORAGE_BASE = process.env.STORAGE_BASE || './storage';

    // Manifest CSV
    const manifestCsvRows: string[] = [
      'matricola;periodo;filename;sha256;size_bytes;published_at',
    ];

    // Manifest JSON
    const manifestJsonItems: any[] = [];

    // Checksums
    const checksumLines: string[] = [];

    for (const payslip of payrunPayslips) {
      const employee = employees.find((e) => e.id === payslip.employeeId);
      if (!employee) continue;

      const filename = path.basename(payslip.fileUrl);
      const filePath = path.join(STORAGE_BASE, payslip.fileUrl.replace(/^\/storage\//, ''));
      const size = await getFileSize(filePath);

      manifestCsvRows.push(
        `${employee.matricola};${payslip.periodYm};${filename};${payslip.sha256};${size};${publishedAt}`
      );

      manifestJsonItems.push({
        matricola: employee.matricola,
        filename,
        sha256: payslip.sha256,
        size,
        published_at: publishedAt,
      });

      checksumLines.push(`${payslip.sha256}  payslips/${filename}`);
    }

    // Write manifest CSV
    const manifestCsv = manifestCsvRows.join('\n');
    await fs.writeFile(
      path.join(storageDir, 'payslips_manifest.csv'),
      '\ufeff' + manifestCsv,
      'utf-8'
    );

    // Write manifest JSON
    const manifestJson = {
      company: company.name,
      period: payrun.periodYm,
      count: payrunPayslips.length,
      items: manifestJsonItems,
    };
    await fs.writeFile(
      path.join(storageDir, 'payslips_manifest.json'),
      JSON.stringify(manifestJson, null, 2),
      'utf-8'
    );

    // Write checksums
    await fs.writeFile(
      path.join(storageDir, 'checksums.sha256'),
      checksumLines.join('\n'),
      'utf-8'
    );

    // Write webhook payload
    const webhookPayload = {
      event: 'payslips.published',
      company: company.name,
      period: payrun.periodYm,
      payslips_dir: `/storage/${storageSubPath}/payslips/`,
      manifest: `/storage/${storageSubPath}/payslips_manifest.json`,
      count: payrunPayslips.length,
    };
    await fs.writeFile(
      path.join(storageDir, 'webhook_payload.json'),
      JSON.stringify(webhookPayload, null, 2),
      'utf-8'
    );

    // Audit log
    audit.push({
      id: createId(),
      action: 'PDF_PUBLISHED',
      entity: 'payrun',
      entityId: payrunId,
      ts: publishedAt,
      extra: { count: payrunPayslips.length },
    });

    await writeJSON('audit.json', audit);

    res.json({
      published: payrunPayslips.length,
      publishedAt,
      manifest: `/storage/${storageSubPath}/payslips_manifest.json`,
    });
  } catch (error) {
    console.error('Error publishing payslips:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/payslips/:payslipId/download - Download payslip PDF
router.get('/:payslipId/download', async (req, res) => {
  try {
    const { payslipId } = req.params;

    const payslips = await readJSON<Payslip[]>('payslips.json');
    const payslip = payslips.find((p) => p.id === payslipId);

    if (!payslip) {
      return res.status(404).json({ error: 'Payslip not found' });
    }

    const STORAGE_BASE = process.env.STORAGE_BASE || './storage';
    const filePath = path.join(STORAGE_BASE, payslip.fileUrl.replace(/^\/storage\//, ''));

    // Update readAt
    const index = payslips.findIndex((p) => p.id === payslipId);
    if (index >= 0) {
      payslips[index].readAt = new Date().toISOString();
      await writeJSON('payslips.json', payslips);
    }

    // Audit log
    const audit = await readJSON<AuditLog[]>('audit.json');
    audit.push({
      id: createId(),
      action: 'PDF_DOWNLOADED',
      entity: 'payslip',
      entityId: payslipId,
      ts: new Date().toISOString(),
    });
    await writeJSON('audit.json', audit);

    res.download(filePath);
  } catch (error) {
    console.error('Error downloading payslip:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
