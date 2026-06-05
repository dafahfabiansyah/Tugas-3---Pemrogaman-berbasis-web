import rawData from '../../dataBahanAjar.json'

/**
 * Load and return a deep clone of the application data.
 * Returns the full object: { upbjjList, kategoriList, pengirimanList, paket, stok, tracking }
 */
export function loadData() {
  return JSON.parse(JSON.stringify(rawData))
}

/**
 * Normalize tracking array from [{DO...: {...}}] → [{nomorDO, ...data}]
 */
export function normalizeTracking(trackingArray) {
  return trackingArray.map(obj => {
    const [nomorDO, data] = Object.entries(obj)[0]
    return {
      nomorDO,
      ...data,
      perjalanan: Array.isArray(data.perjalanan) ? [...data.perjalanan] : []
    }
  })
}

/**
 * Generate the next DO number for the current year.
 * Format: DO{YYYY}-{NNNN}  e.g. DO2025-0002
 */
export function generateNomorDO(trackingList) {
  const year = new Date().getFullYear()
  const prefix = `DO${year}-`
  let maxSeq = 0
  for (const t of trackingList) {
    if (t.nomorDO.startsWith(prefix)) {
      const seq = parseInt(t.nomorDO.slice(prefix.length), 10)
      if (!isNaN(seq) && seq > maxSeq) maxSeq = seq
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`
}

/** Format a Date or date string as "DD MMMM YYYY" (Indonesian) */
export function formatTanggal(dateStr) {
  const bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ]
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  if (isNaN(d)) return String(dateStr)
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`
}

/** Format number as Indonesian Rupiah: "Rp 65.000" */
export function formatHarga(val) {
  return 'Rp ' + Number(val).toLocaleString('id-ID')
}

/** Format number with "buah" suffix: "28 buah" */
export function formatQty(val) {
  return `${val} buah`
}

/** Get current local datetime string: "YYYY-MM-DD HH:mm:ss" */
export function nowString() {
  const n = new Date()
  const pad = v => String(v).padStart(2, '0')
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())} ${pad(n.getHours())}:${pad(n.getMinutes())}:${pad(n.getSeconds())}`
}
