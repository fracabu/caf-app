<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Archivio Cedolini</h1>

    <div class="bg-white shadow rounded-lg p-6">
      <div class="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Azienda</label>
          <select
            v-model="filters.companyId"
            @change="loadPayslips"
            class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Tutte</option>
            <option v-for="company in companies" :key="company.id" :value="company.id">
              {{ company.name }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Periodo</label>
          <input
            v-model="filters.periodYm"
            @change="loadPayslips"
            type="month"
            class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>

      <div v-if="loading" class="text-center py-8">
        <p class="text-gray-500">Caricamento...</p>
      </div>

      <div v-else-if="!payslips.length" class="text-center py-8">
        <p class="text-gray-500">Nessun cedolino trovato</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Dipendente
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Periodo
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Pubblicato il
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Letto il
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Azioni
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="payslip in payslips" :key="payslip.id">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ payslip.employee?.firstName }} {{ payslip.employee?.lastName }}
                <span class="text-gray-500">({{ payslip.employee?.matricola }})</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ formatPeriod(payslip.periodYm) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ payslip.publishedAt ? formatDate(payslip.publishedAt) : '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ payslip.readAt ? formatDate(payslip.readAt) : '-' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <button
                  @click="downloadPayslip(payslip.id)"
                  class="text-indigo-600 hover:text-indigo-900"
                >
                  Scarica PDF
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { api } from '@/api';
import { useToastStore } from '@/stores/toast';
import type { Payslip, Company, Employee } from '@/types';
import axios from 'axios';

const toast = useToastStore();

const loading = ref(true);
const payslips = ref<Payslip[]>([]);
const companies = ref<Company[]>([]);
const filters = ref({ companyId: '', periodYm: '' });

onMounted(async () => {
  await loadData();
});

async function loadData() {
  try {
    loading.value = true;

    // Get all payruns to extract companies
    const payruns = await api.getPayruns();
    const companyMap = new Map<string, Company>();
    payruns.forEach((p) => {
      if (p.company) {
        companyMap.set(p.company.id, p.company);
      }
    });
    companies.value = Array.from(companyMap.values());

    await loadPayslips();
  } catch (error) {
    toast.error('Errore nel caricamento dei dati');
  } finally {
    loading.value = false;
  }
}

async function loadPayslips() {
  try {
    // Fetch all payslips from backend
    const { data: allPayslips } = await axios.get('/api/payslips');
    const { data: allEmployees } = await axios.get('/api/employees');

    // Filter and enrich
    let filtered = allPayslips || [];

    if (filters.value.companyId) {
      const employees = allEmployees.filter(
        (e: Employee) => e.companyId === filters.value.companyId
      );
      const employeeIds = employees.map((e: Employee) => e.id);
      filtered = filtered.filter((p: Payslip) => employeeIds.includes(p.employeeId));
    }

    if (filters.value.periodYm) {
      filtered = filtered.filter((p: Payslip) => p.periodYm === filters.value.periodYm);
    }

    // Enrich with employee data
    payslips.value = filtered.map((p: Payslip) => ({
      ...p,
      employee: allEmployees.find((e: Employee) => e.id === p.employeeId),
    }));
  } catch (error) {
    console.error('Error loading payslips:', error);
  }
}

async function downloadPayslip(payslipId: string) {
  try {
    await api.downloadPayslip(payslipId);
    toast.success('Download avviato');
    // Reload to update readAt
    await loadPayslips();
  } catch (error) {
    toast.error('Errore nel download del cedolino');
  }
}

function formatPeriod(periodYm: string): string {
  const [year, month] = periodYm.split('-');
  const months = [
    'Gennaio',
    'Febbraio',
    'Marzo',
    'Aprile',
    'Maggio',
    'Giugno',
    'Luglio',
    'Agosto',
    'Settembre',
    'Ottobre',
    'Novembre',
    'Dicembre',
  ];
  return `${months[parseInt(month) - 1]} ${year}`;
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('it-IT');
}
</script>
