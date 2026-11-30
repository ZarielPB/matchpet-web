<template>
  <div class="mb-1" role="group" aria-label="Avance del formulario">
    <div class="mb-1.5 flex items-center justify-between text-xs font-semibold text-ink-soft">
      <span>{{ done === total ? 'Todo listo para registrarte' : `Completaste ${done} de ${total} datos` }}</span>
      <span class="text-primary-deep">{{ percent }}%</span>
    </div>
    <div
      class="h-2.5 w-full overflow-hidden rounded-full bg-brand-neutral/30"
      role="progressbar"
      aria-label="Avance del registro"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="percent"
      :aria-valuetext="`${done} de ${total} datos completos`"
    >
      <div
        class="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-[width] duration-500 ease-out"
        :style="{ width: percent + '%' }"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ done: { type: Number, required: true }, total: { type: Number, required: true } })
const percent = computed(() => Math.round((props.done / props.total) * 100))
</script>
