<template>
  <div>
    <div class="px-4 sm:px-0 flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Dashboard Buste Paga</h1>
      <button
        @click="showNewPeriodModal = true"
        class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
      >
        Nuovo Periodo
      </button>
    </div>

    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Caricamento...</p>
    </div>

    <div v-else class="bg-white shadow overflow-hidden sm:rounded-md">
      <ul class="divide-y divide-gray-200">
        <li v-for="payrun in payruns" :key="payrun.id" class="px-6 py-4">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <div class="flex items-center justify-between">
                <p class="text-lg font-medium text-indigo-600 truncate">
                  {{ payrun.company?.name }}
                </p>
                <div class="ml-2 flex-shrink-0 flex">
                  <span
                    :class="statusClass(payrun.status)"
                    class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                  >
                    {{ statusLabel(payrun.status) }}
                  </span>
                </div>
              </div>
              <div class="mt-2 flex justify-between">
                <div class="sm:flex">
                  <p class="flex items-center text-sm text-gray-500">
                    Periodo: {{ formatPeriod(payrun.periodYm) }}
                  </p>
                  <p class="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                    {{ payrun.employees?.length || 0 }} dipendenti
                  </p>
                </div>
                <div class="flex space-x-2">
                  <button
                    @click="goToPayrun(payrun.id)"
                    class="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                  >
                    Gestisci
                  </button>
                  <button
                    @click="exportCSV(payrun.id, payrun.periodYm)"
                    :disabled="!payrun.variables?.length"
                    class="text-green-600 hover:text-green-900 text-sm font-medium disabled:text-gray-400"
                  >
                    Esporta CSV
                  </button>
                </div>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <!-- New Period Modal -->
    <div
      v-if="showNewPeriodModal"
      class="fixed z-10 inset-0 overflow-y-auto"
      @click.self="showNewPeriodModal = false"
    >
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
        <div
          class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6"
        >
          <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
            Nuovo Periodo
          </h3>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Azienda</label>
              <select
                v-model="newPeriod.companyId"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Seleziona...</option>
                <option v-for="company in companies" :key="company.id" :value="company.id">
                  {{ company.name }}
                </option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Periodo (AAAA-MM)</label>
              <input
                v-model="newPeriod.periodYm"
                type="month"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="createNewPeriod"
              :disabled="!newPeriod.companyId || !newPeriod.periodYm"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none disabled:bg-gray-400 sm:col-start-2 sm:text-sm"
            >
              Crea
            </button>
            <button
              @click="showNewPeriodModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Annulla
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/api';
import { useToastStore } from '@/stores/toast';
import type { Payrun, Company } from '@/types';

const router = useRouter();
const toast = useToastStore();

const loading = ref(true);
const payruns = ref<Payrun[]>([]);
const companies = ref<Company[]>([]);
const showNewPeriodModal = ref(false);
const newPeriod = ref({ companyId: '', periodYm: '' });

onMounted(async () => {
  await loadData();
});

async function loadData() {
  try {
    loading.value = true;
    payruns.value = await api.getPayruns();
    // Extract unique companies from payruns
    const companyMap = new Map<string, Company>();
    payruns.value.forEach((p) => {
      if (p.company) {
        companyMap.set(p.company.id, p.company);
      }
    });
    companies.value = Array.from(companyMap.values());
  } catch (error) {
    toast.error('Errore nel caricamento dei dati');
  } finally {
    loading.value = false;
  }
}

async function createNewPeriod() {
  try {
    await api.createPayrun(newPeriod.value.companyId, newPeriod.value.periodYm);
    toast.success('Periodo creato con successo');
    showNewPeriodModal.value = false;
    newPeriod.value = { companyId: '', periodYm: '' };
    await loadData();
  } catch (error: any) {
    toast.error(error.response?.data?.error || 'Errore nella creazione del periodo');
  }
}

function goToPayrun(id: string) {
  router.push(`/payrun/${id}`);
}

async function exportCSV(payrunId: string, periodYm: string) {
  try {
    const blob = await api.exportCSV(payrunId);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `variables_export_${periodYm}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
    toast.success('CSV esportato con successo');
  } catch (error) {
    toast.error('Errore nell\'esportazione del CSV');
  }
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    bozza: 'Bozza',
    revisione: 'In Revisione',
    approvato: 'Approvato',
    pubblicato: 'Pubblicato',
  };
  return labels[status] || status;
}

function statusClass(status: string): string {
  const classes: Record<string, string> = {
    bozza: 'bg-gray-100 text-gray-800',
    revisione: 'bg-yellow-100 text-yellow-800',
    approvato: 'bg-blue-100 text-blue-800',
    pubblicato: 'bg-green-100 text-green-800',
  };
  return classes[status] || 'bg-gray-100 text-gray-800';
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
</script>
