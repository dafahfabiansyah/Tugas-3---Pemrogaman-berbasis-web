<template>
  <Teleport to="body">
    <div v-if="show" class="modal-overlay" @click.self="$emit('cancel')">
      <div class="modal-box">
        <h3>{{ title }}</h3>
        <p>{{ message }}</p>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="$emit('cancel')">Batal</button>
          <button class="btn btn-danger" @click="$emit('confirm')">Hapus</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
defineProps({
  show:    { type: Boolean, default: false },
  title:   { type: String,  default: 'Konfirmasi Hapus' },
  message: { type: String,  default: 'Apakah Anda yakin?' }
})

defineEmits(['confirm', 'cancel'])
</script>
