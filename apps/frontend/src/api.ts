import axios from 'axios';
import type { Payrun, Variable, Payslip } from './types';

const API_BASE = '/api';

export const api = {
  // Payruns
  async getPayruns(companyId?: string, periodYm?: string): Promise<Payrun[]> {
    const params = new URLSearchParams();
    if (companyId) params.append('companyId', companyId);
    if (periodYm) params.append('periodYm', periodYm);

    const { data } = await axios.get(`${API_BASE}/payruns?${params}`);
    return Array.isArray(data) ? data : [data];
  },

  async getPayrun(id: string): Promise<Payrun> {
    const { data } = await axios.get(`${API_BASE}/payruns/${id}`);
    return data;
  },

  async createPayrun(companyId: string, periodYm: string): Promise<Payrun> {
    const { data } = await axios.post(`${API_BASE}/payruns`, {
      companyId,
      periodYm,
    });
    return data;
  },

  async updatePayrunStatus(id: string, status: string): Promise<Payrun> {
    const { data } = await axios.post(`${API_BASE}/payruns/${id}/status`, {
      status,
    });
    return data;
  },

  // Variables
  async upsertVariables(
    payrunId: string,
    variables: Array<{
      employeeId: string;
      voce: string;
      quantita?: number;
      importo?: number;
      note?: string;
    }>
  ): Promise<Variable[]> {
    const { data } = await axios.post(
      `${API_BASE}/payruns/${payrunId}/variables`,
      variables
    );
    return data;
  },

  // Export
  async exportCSV(payrunId: string): Promise<Blob> {
    const { data } = await axios.get(`${API_BASE}/payruns/${payrunId}/export.csv`, {
      responseType: 'blob',
    });
    return data;
  },

  // Payslips
  async uploadPayslips(payrunId: string, files: File[]): Promise<any> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    const { data } = await axios.post(
      `${API_BASE}/payruns/${payrunId}/payslips/upload`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return data;
  },

  async publishPayslips(payrunId: string): Promise<any> {
    const { data } = await axios.post(
      `${API_BASE}/payruns/${payrunId}/payslips/publish`
    );
    return data;
  },

  async downloadPayslip(payslipId: string): Promise<void> {
    const response = await axios.get(`${API_BASE}/payslips/${payslipId}/download`, {
      responseType: 'blob',
    });

    // Create download link
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download =
      response.headers['content-disposition']?.split('filename=')[1] || 'payslip.pdf';
    link.click();
    window.URL.revokeObjectURL(url);
  },
};
