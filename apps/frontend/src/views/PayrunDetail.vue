<template>
  <div v-if="payrun">
    <div class="mb-6">
      <button @click="$router.push('/')" class="text-indigo-600 hover:text-indigo-900 mb-2">
        ← Torna alla Dashboard
      </button>
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">{{ payrun.company?.name }}</h1>
          <p class="text-gray-500">{{ formatPeriod(payrun.periodYm) }}</p>
        </div>
        <span
          :class="statusClass(payrun.status)"
          class="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full"
        >
          {{ statusLabel(payrun.status) }}
        </span>
      </div>
    </div>

    <div class="bg-white shadow rounded-lg">
      <div class="border-b border-gray-200">
        <nav class="-mb-px flex">
          <button
            @click="activeTab = 'variables'"
            :class="[
              activeTab === 'variables'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
              'w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm',
            ]"
          >
            Variabili
          </button>
          <button
            @click="activeTab = 'payslips'"
            :class="[
              activeTab === 'payslips'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
              'w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm',
            ]"
          >
            Cedolini
          </button>
        </nav>
      </div>

      <!-- Variables Tab -->
      <div v-if="activeTab === 'variables'" class="p-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-lg font-medium text-gray-900">Variabili Mensili</h2>
          <div class="space-x-2">
            <button
              @click="addVariableRow"
              class="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
            >
              Aggiungi Riga
            </button>
            <button
              @click="saveVariables"
              class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
            >
              Salva
            </button>
            <button
              v-if="payrun.status === 'bozza'"
              @click="updateStatus('revisione')"
              class="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700"
            >
              Invia in Revisione
            </button>
            <button
              v-if="payrun.status === 'revisione'"
              @click="updateStatus('approvato')"
              class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Approva
            </button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Dipendente
                </th>
                <th class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Voce
                </th>
                <th class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Quantità
                </th>
                <th class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Importo
                </th>
                <th class="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Note
                </th>
                <th class="px-3 py-3"></th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="(row, index) in editableVariables" :key="index">
                <td class="px-3 py-2">
                  <select
                    v-model="row.employeeId"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  >
                    <option value="">Seleziona...</option>
                    <option
                      v-for="emp in payrun.employees"
                      :key="emp.id"
                      :value="emp.id"
                    >
                      {{ emp.firstName }} {{ emp.lastName }} ({{ emp.matricola }})
                    </option>
                  </select>
                </td>
                <td class="px-3 py-2">
                  <select
                    v-model="row.voce"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  >
                    <option value="">Seleziona...</option>
                    <option v-for="voce in VOCI" :key="voce" :value="voce">
                      {{ voce }}
                    </option>
                  </select>
                </td>
                <td class="px-3 py-2">
                  <input
                    v-model.number="row.quantita"
                    type="number"
                    step="0.01"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </td>
                <td class="px-3 py-2">
                  <input
                    v-model.number="row.importo"
                    type="number"
                    step="0.01"
                    min="0"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </td>
                <td class="px-3 py-2">
                  <input
                    v-model="row.note"
                    type="text"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </td>
                <td class="px-3 py-2">
                  <button
                    @click="removeVariableRow(index)"
                    class="text-red-600 hover:text-red-900"
                  >
                    Elimina
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Payslips Tab -->
      <div v-if="activeTab === 'payslips'" class="p-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-lg font-medium text-gray-900">Cedolini</h2>
          <div class="space-x-2">
            <button
              @click="publishPayslips"
              :disabled="!uploadedFiles.length"
              class="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400"
            >
              Pubblica
            </button>
          </div>
        </div>

        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Carica PDF (formato: MATRICOLA_AAAA-MM.pdf)
          </label>
          <input
            type="file"
            multiple
            accept=".pdf"
            @change="handleFileUpload"
            class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </div>

        <div v-if="uploadedFiles.length" class="mt-4">
          <h3 class="text-sm font-medium text-gray-700 mb-2">File Caricati</h3>
          <ul class="divide-y divide-gray-200">
            <li
              v-for="file in uploadedFiles"
              :key="file.filename"
              class="py-3 flex justify-between items-center"
            >
              <span class="text-sm text-gray-900">{{ file.filename }}</span>
              <span
                :class="file.success ? 'text-green-600' : 'text-red-600'"
                class="text-sm"
              >
                {{ file.success ? '✓ Caricato' : '✗ ' + file.error }}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '@/api';
import { useToastStore } from '@/stores/toast';
import type { Payrun, Variable, VoceType } from '@/types';
import { VOCI_STANDARD } from '@/types';

const route = useRoute();
const toast = useToastStore();

const payrun = ref<Payrun | null>(null);
const activeTab = ref<'variables' | 'payslips'>('variables');
const editableVariables = ref<any[]>([]);
const uploadedFiles = ref<any[]>([]);
const VOCI = VOCI_STANDARD;

onMounted(async () => {
  await loadPayrun();
});

async function loadPayrun() {
  try {
    const id = route.params.id as string;
    payrun.value = await api.getPayrun(id);
    editableVariables.value = payrun.value.variables?.map((v) => ({ ...v })) || [];
  } catch (error) {
    toast.error('Errore nel caricamento del payrun');
  }
}

function addVariableRow() {
  editableVariables.value.push({
    employeeId: '',
    voce: '',
    quantita: undefined,
    importo: undefined,
    note: '',
  });
}

function removeVariableRow(index: number) {
  editableVariables.value.splice(index, 1);
}

async function saveVariables() {
  try {
    const validVariables = editableVariables.value.filter(
      (v) => v.employeeId && v.voce
    );

    if (!validVariables.length) {
      toast.error('Nessuna variabile valida da salvare');
      return;
    }

    await api.upsertVariables(payrun.value!.id, validVariables);
    toast.success('Variabili salvate con successo');
    await loadPayrun();
  } catch (error: any) {
    toast.error(error.response?.data?.error || 'Errore nel salvataggio delle variabili');
  }
}

async function updateStatus(status: string) {
  try {
    await api.updatePayrunStatus(payrun.value!.id, status);
    toast.success('Stato aggiornato con successo');
    await loadPayrun();
  } catch (error) {
    toast.error('Errore nell\'aggiornamento dello stato');
  }
}

async function handleFileUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files || []);

  if (!files.length) return;

  try {
    const result = await api.uploadPayslips(payrun.value!.id, files);
    uploadedFiles.value = result.results;
    toast.success(`${result.uploaded.length} file caricati con successo`);
  } catch (error: any) {
    toast.error(error.response?.data?.error || 'Errore nel caricamento dei file');
  }
}

async function publishPayslips() {
  try {
    await api.publishPayslips(payrun.value!.id);
    toast.success('Cedolini pubblicati con successo');
    await updateStatus('pubblicato');
  } catch (error: any) {
    toast.error(error.response?.data?.error || 'Errore nella pubblicazione dei cedolini');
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
