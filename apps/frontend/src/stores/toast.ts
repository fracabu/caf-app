import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useToastStore = defineStore('toast', () => {
  const message = ref('');
  const type = ref<'success' | 'error'>('success');

  function success(msg: string) {
    message.value = msg;
    type.value = 'success';
  }

  function error(msg: string) {
    message.value = msg;
    type.value = 'error';
  }

  function clear() {
    message.value = '';
  }

  return { message, type, success, error, clear };
});
