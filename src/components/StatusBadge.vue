<template>
  <span :class="['status-badge', badgeClass]">
    <span>{{ icon }}</span>
    <span>{{ label }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  qty:    { type: Number, required: true },
  safety: { type: Number, required: true }
})

const badgeClass = computed(() => {
  if (props.qty === 0) return 'status-kosong'
  if (props.qty < props.safety) return 'status-menipis'
  return 'status-aman'
})

const icon = computed(() => {
  if (props.qty === 0) return '🔴'
  if (props.qty < props.safety) return '⚠️'
  return '✅'
})

const label = computed(() => {
  if (props.qty === 0) return 'Kosong'
  if (props.qty < props.safety) return 'Menipis'
  return 'Aman'
})
</script>
