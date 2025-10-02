export interface Company {
  id: string;
  name: string;
  code: string;
  vatNumber?: string;
  pec?: string;
}

export interface Employee {
  id: string;
  companyId: string;
  matricola: string;
  cf?: string;
  firstName: string;
  lastName: string;
  level?: string;
  costCenter?: string;
  email?: string;
}

export type PayrunStatus = 'bozza' | 'revisione' | 'approvato' | 'pubblicato';

export interface Payrun {
  id: string;
  companyId: string;
  periodYm: string;
  status: PayrunStatus;
  note?: string;
}

export type VoceType =
  | 'ORE_BASE'
  | 'ORE_STR_25'
  | 'ORE_STR_50'
  | 'ORE_NOTT'
  | 'ORE_FEST'
  | 'FERIE'
  | 'PERMESSI'
  | 'MALATTIA'
  | 'MATERNITA'
  | 'INFORTUNIO'
  | 'PREMIO'
  | 'UNA_TANTUM'
  | 'RIMBORSO';

export interface Variable {
  id: string;
  payrunId: string;
  employeeId: string;
  voce: VoceType;
  quantita?: number;
  importo?: number;
  note?: string;
  createdAt: string;
}

export interface Payslip {
  id: string;
  employeeId: string;
  periodYm: string;
  fileUrl: string;
  sha256?: string;
  publishedAt?: string;
  readAt?: string;
}

export type AuditAction =
  | 'CSV_EXPORTED'
  | 'PDF_UPLOADED'
  | 'PDF_PUBLISHED'
  | 'PDF_DOWNLOADED';

export type AuditEntity = 'payrun' | 'payslip';

export interface AuditLog {
  id: string;
  action: AuditAction;
  entity: AuditEntity;
  entityId: string;
  ts: string;
  extra?: Record<string, any>;
}
