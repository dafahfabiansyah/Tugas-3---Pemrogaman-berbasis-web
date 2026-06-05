<template>
  <div>
    <!-- ── Card Header ───────────────────────────────────────────── -->
    <div class="card-header">
      <span>
        Daftar Stok Bahan Ajar
        <span class="badge-pill" style="margin-left:8px">{{ filteredStok.length }}</span>
      </span>
      <button class="btn btn-primary btn-sm" @click="showAddForm = !showAddForm">
        {{ showAddForm ? '✕ Tutup Form' : '+ Tambah Bahan Ajar' }}
      </button>
    </div>

    <!-- ── Filter Bar ─────────────────────────────────────────────── -->
    <div class="filter-bar">
      <div class="filter-group">
        <label>UT-Daerah</label>
        <select v-model="filterUpbjj">
          <option value="">Semua UT-Daerah</option>
          <option v-for="u in upbjjList" :key="u" :value="u">{{ u }}</option>
        </select>
      </div>

      <div v-if="filterUpbjj" class="filter-group">
        <label>Kategori MK</label>
        <select v-model="filterKategori">
          <option value="">Semua Kategori</option>
          <option v-for="k in availableKategori" :key="k" :value="k">{{ k }}</option>
        </select>
      </div>

      <div class="filter-group">
        <label>Urutkan</label>
        <select v-model="sortBy">
          <option value="">Default</option>
          <option value="judul">Judul</option>
          <option value="qty">Stok</option>
          <option value="harga">Harga</option>
        </select>
      </div>

      <div v-if="sortBy" class="filter-group">
        <label>Arah</label>
        <select v-model="sortDir">
          <option value="asc">A–Z / Terkecil</option>
          <option value="desc">Z–A / Terbesar</option>
        </select>
      </div>

      <div class="filter-checkboxes">
        <label>
          <input type="checkbox" v-model="filterLowStock" />
          Stok Menipis (qty &lt; safety)
        </label>
        <label>
          <input type="checkbox" v-model="filterEmpty" />
          Stok Kosong (qty = 0)
        </label>
      </div>

      <div style="align-self:flex-end">
        <button class="btn btn-secondary btn-sm" @click="resetFilter">↺ Reset</button>
      </div>
    </div>

    <!-- ── Add Form ───────────────────────────────────────────────── -->
    <div v-if="showAddForm" class="form-section">
      <p class="fw-600" style="margin-bottom:12px; color:#003399">Tambah Bahan Ajar Baru</p>
      <div class="form-row">
        <div class="form-group" style="max-width:160px">
          <label>Kode MK *</label>
          <input class="form-control" :class="{'is-invalid': addErr.kode}"
                 v-model="addItem.kode"
                 placeholder="EKMA4116"
                 @keyup.enter="saveAdd" />
          <div v-if="addErr.kode" class="invalid-feedback">{{ addErr.kode }}</div>
        </div>

        <div class="form-group" style="flex:3">
          <label>Judul *</label>
          <input class="form-control" :class="{'is-invalid': addErr.judul}"
                 v-model="addItem.judul"
                 placeholder="Nama Mata Kuliah"
                 @keyup.enter="saveAdd" />
          <div v-if="addErr.judul" class="invalid-feedback">{{ addErr.judul }}</div>
        </div>

        <div class="form-group">
          <label>Kategori *</label>
          <select class="form-control" :class="{'is-invalid': addErr.kategori}"
                  v-model="addItem.kategori">
            <option value="">-- Pilih --</option>
            <option v-for="k in kategoriList" :key="k" :value="k">{{ k }}</option>
          </select>
          <div v-if="addErr.kategori" class="invalid-feedback">{{ addErr.kategori }}</div>
        </div>

        <div class="form-group">
          <label>UT-Daerah *</label>
          <select class="form-control" :class="{'is-invalid': addErr.upbjj}"
                  v-model="addItem.upbjj">
            <option value="">-- Pilih --</option>
            <option v-for="u in upbjjList" :key="u" :value="u">{{ u }}</option>
          </select>
          <div v-if="addErr.upbjj" class="invalid-feedback">{{ addErr.upbjj }}</div>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group" style="max-width:140px">
          <label>Lokasi Rak *</label>
          <input class="form-control" :class="{'is-invalid': addErr.lokasiRak}"
                 v-model="addItem.lokasiRak"
                 placeholder="R1-A3"
                 @keyup.enter="saveAdd" />
          <div v-if="addErr.lokasiRak" class="invalid-feedback">{{ addErr.lokasiRak }}</div>
        </div>

        <div class="form-group" style="max-width:150px">
          <label>Harga (Rp) *</label>
          <input class="form-control" type="number" min="1"
                 :class="{'is-invalid': addErr.harga}"
                 v-model="addItem.harga"
                 placeholder="65000"
                 @keyup.enter="saveAdd" />
          <div v-if="addErr.harga" class="invalid-feedback">{{ addErr.harga }}</div>
        </div>

        <div class="form-group" style="max-width:120px">
          <label>Stok (Qty) *</label>
          <input class="form-control" type="number" min="0"
                 :class="{'is-invalid': addErr.qty}"
                 v-model="addItem.qty"
                 placeholder="28"
                 @keyup.enter="saveAdd" />
          <div v-if="addErr.qty" class="invalid-feedback">{{ addErr.qty }}</div>
        </div>

        <div class="form-group" style="max-width:120px">
          <label>Safety Stock *</label>
          <input class="form-control" type="number" min="0"
                 :class="{'is-invalid': addErr.safety}"
                 v-model="addItem.safety"
                 placeholder="20"
                 @keyup.enter="saveAdd" />
          <div v-if="addErr.safety" class="invalid-feedback">{{ addErr.safety }}</div>
        </div>

        <div class="form-group" style="flex:2">
          <label>Catatan (HTML)</label>
          <input class="form-control"
                 v-model="addItem.catatanHTML"
                 placeholder="<em>Catatan opsional</em>"
                 @keyup.enter="saveAdd" />
        </div>

        <div class="form-group" style="flex:0; align-self:flex-end; padding-bottom:0">
          <button class="btn btn-success" @click="saveAdd">💾 Simpan</button>
        </div>
      </div>
    </div>

    <!-- ── Table ──────────────────────────────────────────────────── -->
    <div class="table-responsive">
      <table>
        <thead>
          <tr>
            <th>Kode</th>
            <th class="sortable" :class="{'active-sort': sortBy==='judul'}"
                @click="setSort('judul')">
              Judul <span class="sort-icon">{{ sortIcon('judul') }}</span>
            </th>
            <th>Kategori</th>
            <th>UT-Daerah</th>
            <th>Lokasi Rak</th>
            <th class="sortable" :class="{'active-sort': sortBy==='harga'}"
                @click="setSort('harga')">
              Harga <span class="sort-icon">{{ sortIcon('harga') }}</span>
            </th>
            <th class="sortable" :class="{'active-sort': sortBy==='qty'}"
                @click="setSort('qty')">
              Stok <span class="sort-icon">{{ sortIcon('qty') }}</span>
            </th>
            <th>Safety</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <!-- Empty state -->
          <tr v-if="filteredStok.length === 0">
            <td colspan="10" class="empty-msg">
              Tidak ada data yang sesuai dengan filter yang dipilih.
            </td>
          </tr>

          <template v-for="item in filteredStok" :key="item._id">
            <!-- ── Normal Row ── -->
            <tr v-if="editingId !== item._id">
              <td><code>{{ item.kode }}</code></td>
              <td style="min-width:170px">{{ item.judul }}</td>
              <td>{{ item.kategori }}</td>
              <td>{{ item.upbjj }}</td>
              <td>{{ item.lokasiRak }}</td>
              <td>{{ fmtHarga(item.harga) }}</td>
              <td>{{ fmtQty(item.qty) }}</td>
              <td>{{ fmtQty(item.safety) }}</td>
              <td>
                <!-- Tooltip on hover shows catatanHTML -->
                <div class="tooltip-host">
                  <StatusBadge :qty="item.qty" :safety="item.safety" />
                  <div class="tooltip-popup" v-html="item.catatanHTML || '(tidak ada catatan)'"></div>
                </div>
              </td>
              <td style="white-space:nowrap">
                <button class="btn btn-warning btn-sm" title="Edit" @click="startEdit(item)">✏️</button>
                <button class="btn btn-danger btn-sm" title="Hapus" style="margin-left:4px"
                        @click="openDeleteModal(item)">🗑️</button>
              </td>
            </tr>

            <!-- ── Edit Row ── -->
            <tr v-else class="edit-row">
              <td>
                <input class="cell-input" style="width:90px"
                       v-model="editItem.kode"
                       @keyup.enter="saveEdit"
                       @keyup.esc="cancelEdit" />
              </td>
              <td>
                <input class="cell-input" style="min-width:160px"
                       v-model="editItem.judul"
                       @keyup.enter="saveEdit"
                       @keyup.esc="cancelEdit" />
                <div v-if="editErr.judul" class="invalid-feedback">{{ editErr.judul }}</div>
              </td>
              <td>
                <select class="cell-select" v-model="editItem.kategori">
                  <option v-for="k in kategoriList" :key="k" :value="k">{{ k }}</option>
                </select>
              </td>
              <td>
                <select class="cell-select" v-model="editItem.upbjj">
                  <option v-for="u in upbjjList" :key="u" :value="u">{{ u }}</option>
                </select>
              </td>
              <td>
                <input class="cell-input" style="width:80px"
                       v-model="editItem.lokasiRak"
                       @keyup.enter="saveEdit"
                       @keyup.esc="cancelEdit" />
              </td>
              <td>
                <input class="cell-input" type="number" style="width:90px"
                       v-model.number="editItem.harga"
                       @keyup.enter="saveEdit"
                       @keyup.esc="cancelEdit" />
                <div v-if="editErr.harga" class="invalid-feedback">{{ editErr.harga }}</div>
              </td>
              <td>
                <input class="cell-input" type="number" style="width:72px"
                       v-model.number="editItem.qty"
                       @keyup.enter="saveEdit"
                       @keyup.esc="cancelEdit" />
                <div v-if="editErr.qty" class="invalid-feedback">{{ editErr.qty }}</div>
              </td>
              <td>
                <input class="cell-input" type="number" style="width:72px"
                       v-model.number="editItem.safety"
                       @keyup.enter="saveEdit"
                       @keyup.esc="cancelEdit" />
                <div v-if="editErr.safety" class="invalid-feedback">{{ editErr.safety }}</div>
              </td>
              <td>
                <StatusBadge :qty="editItem.qty ?? 0" :safety="editItem.safety ?? 1" />
              </td>
              <td style="white-space:nowrap">
                <button class="btn btn-success btn-sm" title="Simpan" @click="saveEdit">💾</button>
                <button class="btn btn-secondary btn-sm" title="Batal" style="margin-left:4px"
                        @click="cancelEdit">✕</button>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- ── Delete Confirmation Modal ─────────────────────────────── -->
    <AppModal
      :show="showModal"
      title="Konfirmasi Hapus"
      :message="`Apakah Anda yakin ingin menghapus bahan ajar '${deleteTarget?.judul}'? Tindakan ini tidak dapat dibatalkan.`"
      @confirm="doDelete"
      @cancel="showModal = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { loadData, formatHarga, formatQty } from '@/services/api'
import StatusBadge from './StatusBadge.vue'
import AppModal from './AppModal.vue'

// ── Load data ──────────────────────────────────────────────────────
const appData    = loadData()
const upbjjList  = appData.upbjjList
const kategoriList = appData.kategoriList

const stokList = ref(
  appData.stok.map((item, i) => ({ ...item, _id: i + 1 }))
)

// ── Helpers ────────────────────────────────────────────────────────
const fmtHarga = formatHarga
const fmtQty   = formatQty

// ── Filters ────────────────────────────────────────────────────────
const filterUpbjj    = ref('')
const filterKategori = ref('')
const filterLowStock = ref(false)
const filterEmpty    = ref(false)
const sortBy  = ref('')
const sortDir = ref('asc')

// When upbjj filter changes, reset the dependent kategori filter
watch(filterUpbjj, () => { filterKategori.value = '' })

/** Available kategori options depend on the selected upbjj */
const availableKategori = computed(() => {
  if (!filterUpbjj.value) return []
  const relevant = stokList.value.filter(s => s.upbjj === filterUpbjj.value)
  return [...new Set(relevant.map(s => s.kategori))]
})

/**
 * Filtered + sorted stok list.
 * Vue's computed() caches this automatically — no manual recomputation needed.
 */
const filteredStok = computed(() => {
  let list = stokList.value

  // Upbjj filter
  if (filterUpbjj.value) {
    list = list.filter(s => s.upbjj === filterUpbjj.value)
    // Dependent kategori filter
    if (filterKategori.value) {
      list = list.filter(s => s.kategori === filterKategori.value)
    }
  }

  // Stock-level filters
  if (filterEmpty.value || filterLowStock.value) {
    list = list.filter(s => {
      if (filterEmpty.value && s.qty === 0) return true
      if (filterLowStock.value && s.qty < s.safety) return true
      return false
    })
  }

  // Sorting
  if (sortBy.value) {
    const field = sortBy.value
    list = [...list].sort((a, b) => {
      const va = a[field], vb = b[field]
      const cmp = typeof va === 'string' ? va.localeCompare(vb) : va - vb
      return sortDir.value === 'asc' ? cmp : -cmp
    })
  }

  return list
})

function resetFilter() {
  filterUpbjj.value    = ''
  filterKategori.value = ''
  filterLowStock.value = false
  filterEmpty.value    = false
  sortBy.value         = ''
  sortDir.value        = 'asc'
}

function setSort(field) {
  if (sortBy.value === field) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value  = field
    sortDir.value = 'asc'
  }
}

function sortIcon(field) {
  if (sortBy.value !== field) return '⇅'
  return sortDir.value === 'asc' ? '↑' : '↓'
}

// ── Validation ─────────────────────────────────────────────────────
function validateItem(item) {
  const e = {}
  if (!String(item.kode ?? '').trim())       e.kode      = 'Kode wajib diisi'
  if (!String(item.judul ?? '').trim())      e.judul     = 'Judul wajib diisi'
  if (!item.kategori)                        e.kategori  = 'Kategori wajib dipilih'
  if (!item.upbjj)                           e.upbjj     = 'UT-Daerah wajib dipilih'
  if (!String(item.lokasiRak ?? '').trim())  e.lokasiRak = 'Lokasi Rak wajib diisi'
  if (item.harga === '' || item.harga === null || isNaN(item.harga) || Number(item.harga) <= 0)
    e.harga = 'Harga harus berupa angka > 0'
  if (item.qty === '' || item.qty === null || isNaN(item.qty) || Number(item.qty) < 0)
    e.qty = 'Qty harus >= 0'
  if (item.safety === '' || item.safety === null || isNaN(item.safety) || Number(item.safety) < 0)
    e.safety = 'Safety harus >= 0'
  return e
}

function syncErrors(target, errors) {
  // Clear old keys
  for (const k of Object.keys(target)) delete target[k]
  Object.assign(target, errors)
}

// ── Add Form ───────────────────────────────────────────────────────
const showAddForm = ref(false)

const blankAdd = () => ({
  kode: '', judul: '', kategori: '', upbjj: '',
  lokasiRak: '', harga: '', qty: '', safety: '', catatanHTML: ''
})
const addItem = reactive(blankAdd())
const addErr  = reactive({})

function saveAdd() {
  const errors = validateItem(addItem)
  syncErrors(addErr, errors)
  if (Object.keys(errors).length) return

  const nextId = stokList.value.length
    ? Math.max(...stokList.value.map(s => s._id)) + 1
    : 1

  stokList.value.push({
    kode:        String(addItem.kode).trim(),
    judul:       String(addItem.judul).trim(),
    kategori:    addItem.kategori,
    upbjj:       addItem.upbjj,
    lokasiRak:   String(addItem.lokasiRak).trim(),
    harga:       Number(addItem.harga),
    qty:         Number(addItem.qty),
    safety:      Number(addItem.safety),
    catatanHTML: addItem.catatanHTML,
    _id:         nextId
  })

  Object.assign(addItem, blankAdd())
  syncErrors(addErr, {})
  showAddForm.value = false
}

// ── Edit Row ───────────────────────────────────────────────────────
const editingId = ref(null)
const editItem  = reactive({})
const editErr   = reactive({})

function startEdit(item) {
  editingId.value = item._id
  Object.assign(editItem, { ...item })
  syncErrors(editErr, {})
}

function saveEdit() {
  const errors = validateItem(editItem)
  syncErrors(editErr, errors)
  if (Object.keys(errors).length) return

  const idx = stokList.value.findIndex(s => s._id === editingId.value)
  if (idx !== -1) {
    stokList.value[idx] = {
      ...editItem,
      harga:  Number(editItem.harga),
      qty:    Number(editItem.qty),
      safety: Number(editItem.safety)
    }
  }
  editingId.value = null
}

function cancelEdit() {
  editingId.value = null
  syncErrors(editErr, {})
}

// ── Delete ─────────────────────────────────────────────────────────
const showModal    = ref(false)
const deleteTarget = ref(null)

function openDeleteModal(item) {
  deleteTarget.value = item
  showModal.value    = true
}

function doDelete() {
  if (deleteTarget.value) {
    stokList.value = stokList.value.filter(s => s._id !== deleteTarget.value._id)
  }
  showModal.value    = false
  deleteTarget.value = null
}
</script>
