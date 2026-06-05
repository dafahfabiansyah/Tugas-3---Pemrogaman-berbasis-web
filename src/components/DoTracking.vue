<template>
  <div>

    <!-- ── Search Card ─────────────────────────────────────────── -->
    <div class="card">
      <div class="card-header">🔍 Cari Delivery Order</div>
      <div class="card-body">
        <div class="search-bar">
          <input
            class="form-control"
            v-model="searchQuery"
            placeholder="Cari berdasarkan Nomor DO atau NIM…"
            @keyup.enter="doSearch"
            @keyup.esc="clearSearch"
          />
          <button class="btn btn-primary" @click="doSearch">Cari</button>
          <button class="btn btn-secondary" @click="clearSearch">Reset</button>
        </div>
        <p class="text-muted text-small" style="margin-top:8px">
          Tekan <kbd>Enter</kbd> untuk mencari · <kbd>Esc</kbd> untuk reset
        </p>
      </div>
    </div>

    <!-- ── Search Results ─────────────────────────────────────── -->
    <template v-if="searchActive">
      <p class="fw-600" style="margin-bottom:10px; color:#555">
        {{ searchResults.length }} hasil ditemukan untuk "{{ lastQuery }}"
      </p>
      <div v-if="searchResults.length === 0" class="card">
        <div class="empty-msg">Tidak ada Delivery Order yang cocok.</div>
      </div>
      <DoCard
        v-for="item in searchResults"
        :key="item.nomorDO"
        :item="item"
        :paketList="paketList"
        :stokList="stokRaw"
        @add-progress="addProgress"
      />
    </template>

    <!-- ── Add New DO Card ────────────────────────────────────── -->
    <div class="card">
      <div class="card-header">
        📦 Tambah Delivery Order Baru
        <button
          class="btn btn-sm"
          :class="showAddForm ? 'btn-secondary' : 'btn-primary'"
          @click="showAddForm = !showAddForm"
        >
          {{ showAddForm ? '✕ Tutup' : '+ Tambah DO' }}
        </button>
      </div>

      <div v-if="showAddForm" class="form-section">
        <div class="form-row">
          <!-- Nomor DO (auto) -->
          <div class="form-group" style="max-width:180px">
            <label>Nomor DO (Auto)</label>
            <input class="form-control" :value="generatedNomorDO" readonly />
          </div>

          <!-- NIM -->
          <div class="form-group" style="max-width:180px">
            <label>NIM *</label>
            <input class="form-control" :class="{'is-invalid': doErr.nim}"
                   v-model="doForm.nim" placeholder="042112345"
                   @keyup.enter="saveDO" />
            <div v-if="doErr.nim" class="invalid-feedback">{{ doErr.nim }}</div>
          </div>

          <!-- Nama -->
          <div class="form-group">
            <label>Nama Penerima *</label>
            <input class="form-control" :class="{'is-invalid': doErr.nama}"
                   v-model="doForm.nama" placeholder="Nama lengkap"
                   @keyup.enter="saveDO" />
            <div v-if="doErr.nama" class="invalid-feedback">{{ doErr.nama }}</div>
          </div>
        </div>

        <div class="form-row">
          <!-- Ekspedisi -->
          <div class="form-group" style="max-width:220px">
            <label>Ekspedisi *</label>
            <select class="form-control" :class="{'is-invalid': doErr.ekspedisi}"
                    v-model="doForm.ekspedisi">
              <option value="">-- Pilih Ekspedisi --</option>
              <option v-for="e in pengirimanList" :key="e.kode" :value="e.kode">
                {{ e.nama }}
              </option>
            </select>
            <div v-if="doErr.ekspedisi" class="invalid-feedback">{{ doErr.ekspedisi }}</div>
          </div>

          <!-- Paket -->
          <div class="form-group">
            <label>Paket Bahan Ajar *</label>
            <select class="form-control" :class="{'is-invalid': doErr.paket}"
                    v-model="doForm.paket">
              <option value="">-- Pilih Paket --</option>
              <option v-for="p in paketList" :key="p.kode" :value="p.kode">
                {{ p.kode }} – {{ p.nama }}
              </option>
            </select>
            <div v-if="doErr.paket" class="invalid-feedback">{{ doErr.paket }}</div>
            <!-- Paket detail preview -->
            <div v-if="selectedPaket" class="paket-preview">
              <h4>Isi Paket</h4>
              <ul>
                <li v-for="kode in selectedPaket.isi" :key="kode">
                  <code>{{ kode }}</code> – {{ getJudul(kode) }}
                </li>
              </ul>
            </div>
          </div>

          <!-- Tanggal Kirim -->
          <div class="form-group" style="max-width:220px">
            <label>Tanggal Kirim *</label>
            <input class="form-control" type="date"
                   :class="{'is-invalid': doErr.tanggalKirim}"
                   v-model="doForm.tanggalKirim" />
            <p v-if="doForm.tanggalKirim" class="text-muted text-small" style="margin-top:4px">
              {{ fmtTanggal(doForm.tanggalKirim) }}
            </p>
            <div v-if="doErr.tanggalKirim" class="invalid-feedback">{{ doErr.tanggalKirim }}</div>
          </div>

          <!-- Total Harga (auto) -->
          <div class="form-group" style="max-width:180px">
            <label>Total Harga (Auto)</label>
            <input class="form-control"
                   :value="selectedPaket ? fmtHarga(selectedPaket.harga) : '–'"
                   readonly />
          </div>
        </div>

        <button class="btn btn-success" @click="saveDO">💾 Simpan DO</button>
      </div>
    </div>

    <!-- ── All DO List (when no active search) ────────────────── -->
    <template v-if="!searchActive">
      <div class="card">
        <div class="card-header">
          Semua Delivery Order
          <span class="badge-pill">{{ trackingList.length }}</span>
        </div>
        <div v-if="trackingList.length === 0">
          <div class="empty-msg">Belum ada data Delivery Order.</div>
        </div>
        <DoCard
          v-for="item in trackingList"
          :key="item.nomorDO"
          :item="item"
          :paketList="paketList"
          :stokList="stokRaw"
          @add-progress="addProgress"
          style="border-radius:0; border-left:none; border-right:none; border-top:none; margin-bottom:0"
        />
      </div>
    </template>

  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import {
  loadData, normalizeTracking, generateNomorDO,
  formatTanggal, formatHarga, nowString
} from '@/services/api'
import DoCard from './DoCard.vue'

// ── Data ─────────────────────────────────────────────────────────
const appData       = loadData()
const pengirimanList = appData.pengirimanList
const paketList      = appData.paket
const stokRaw        = appData.stok

const trackingList = ref(normalizeTracking(appData.tracking))

// ── Helpers ──────────────────────────────────────────────────────
const fmtTanggal = formatTanggal
const fmtHarga   = formatHarga

function getJudul(kode) {
  const s = stokRaw.find(s => s.kode === kode)
  return s ? s.judul : kode
}

// ── Search ───────────────────────────────────────────────────────
const searchQuery  = ref('')
const lastQuery    = ref('')
const searchActive = ref(false)
const searchResults = ref([])

function doSearch() {
  const q = searchQuery.value.trim()
  if (!q) { clearSearch(); return }
  lastQuery.value    = q
  const ql           = q.toLowerCase()
  searchResults.value = trackingList.value.filter(t =>
    t.nomorDO.toLowerCase().includes(ql) || t.nim.toLowerCase().includes(ql)
  )
  searchActive.value = true
}

function clearSearch() {
  searchQuery.value   = ''
  lastQuery.value     = ''
  searchActive.value  = false
  searchResults.value = []
}

// ── Add Progress ─────────────────────────────────────────────────
function addProgress({ item, keterangan }) {
  item.perjalanan.push({ waktu: nowString(), keterangan })
}

// ── Add DO Form ──────────────────────────────────────────────────
const showAddForm = ref(false)

const doForm = reactive({ nim: '', nama: '', ekspedisi: '', paket: '', tanggalKirim: '' })
const doErr  = reactive({})

const selectedPaket = computed(() =>
  paketList.find(p => p.kode === doForm.paket) || null
)

const generatedNomorDO = computed(() =>
  generateNomorDO(trackingList.value)
)

function validateDO() {
  const e = {}
  if (!doForm.nim.trim())          e.nim          = 'NIM wajib diisi'
  if (!doForm.nama.trim())         e.nama         = 'Nama wajib diisi'
  if (!doForm.ekspedisi)           e.ekspedisi    = 'Ekspedisi wajib dipilih'
  if (!doForm.paket)               e.paket        = 'Paket wajib dipilih'
  if (!doForm.tanggalKirim)        e.tanggalKirim = 'Tanggal Kirim wajib diisi'
  return e
}

function saveDO() {
  const errors = validateDO()
  for (const k of Object.keys(doErr)) delete doErr[k]
  Object.assign(doErr, errors)
  if (Object.keys(errors).length) return

  const nomorDO = generatedNomorDO.value
  const paket   = selectedPaket.value

  trackingList.value.push({
    nomorDO,
    nim:          doForm.nim.trim(),
    nama:         doForm.nama.trim(),
    ekspedisi:    doForm.ekspedisi,
    tanggalKirim: doForm.tanggalKirim,
    paket:        doForm.paket,
    total:        paket ? paket.harga : 0,
    status:       'Menunggu Pengiriman',
    perjalanan:   [{ waktu: nowString(), keterangan: 'DO dibuat — menunggu pengiriman' }]
  })

  Object.assign(doForm, { nim: '', nama: '', ekspedisi: '', paket: '', tanggalKirim: '' })
  for (const k of Object.keys(doErr)) delete doErr[k]
  showAddForm.value = false

  // If a search is active, refresh results
  if (searchActive.value) doSearch()
}
</script>
