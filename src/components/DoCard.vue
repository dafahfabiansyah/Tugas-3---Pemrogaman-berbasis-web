<template>
  <div class="do-card">
    <div class="do-card-header">
      <strong>{{ item.nomorDO }}</strong>
      <span class="badge-pill badge-blue" style="margin-left:6px">{{ item.ekspedisi }}</span>
      <span class="fw-600" style="margin-left:10px">{{ item.nama }}</span>
      <span class="text-muted text-small">&nbsp;({{ item.nim }})</span>
      <span style="margin-left:auto; font-size:12px; color:#555">
        {{ fmtTanggal(item.tanggalKirim) }}&nbsp;·&nbsp;{{ fmtHarga(item.total) }}
      </span>
    </div>

    <div class="do-card-body">
      <p class="text-small text-muted" style="margin-bottom:12px">
        Paket: <strong>{{ getPaketLabel(item.paket) }}</strong>
      </p>

      <ul class="timeline">
        <li class="timeline-item" v-for="(p, pi) in item.perjalanan" :key="pi">
          <span class="timeline-time">{{ p.waktu }}</span>
          <span class="timeline-desc">{{ p.keterangan }}</span>
        </li>
      </ul>

      <!-- Add progress -->
      <div style="margin-top:14px; display:flex; gap:8px;">
        <input
          class="form-control"
          v-model="progressText"
          placeholder="Tambah keterangan status perjalanan…"
          style="flex:1; font-size:13px"
          @keyup.enter="addProgress"
        />
        <button class="btn btn-info btn-sm" @click="addProgress">+ Status</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { formatTanggal, formatHarga } from '@/services/api'

const props = defineProps({
  item:      { type: Object, required: true },
  paketList: { type: Array,  required: true },
  stokList:  { type: Array,  required: true }
})

const emit = defineEmits(['add-progress'])

const progressText = ref('')

const fmtTanggal = formatTanggal
const fmtHarga   = formatHarga

function getPaketLabel(kode) {
  const p = props.paketList.find(p => p.kode === kode)
  return p ? `${p.kode} – ${p.nama}` : kode
}

function addProgress() {
  if (!progressText.value.trim()) return
  emit('add-progress', { item: props.item, keterangan: progressText.value.trim() })
  progressText.value = ''
}
</script>
