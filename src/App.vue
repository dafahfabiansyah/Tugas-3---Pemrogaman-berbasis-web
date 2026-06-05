<template>
  <div id="app-root">
    <!-- ── App Header ─────────────────────────────────────── -->
    <header class="app-header">
      <h1>📚 Sistem Bahan Ajar – Universitas Terbuka</h1>
      <p>Manajemen Stok & Pengiriman Bahan Ajar</p>
    </header>

    <!-- ── Tab Navigation ────────────────────────────────── -->
    <nav class="tab-nav">
      <button
        :class="{ active: currentTab === 'stok' }"
        @click="currentTab = 'stok'"
      >
        📦 Stok Bahan Ajar
      </button>
      <button
        :class="{ active: currentTab === 'tracking' }"
        @click="currentTab = 'tracking'"
      >
        🚚 Tracking Delivery Order
      </button>
    </nav>

    <!-- ── Page Content ───────────────────────────────────── -->
    <main class="page-content">

      <!-- Tab: Stok Bahan Ajar -->
      <div v-if="currentTab === 'stok'">
        <div class="card">
          <BaStockTable />
        </div>
      </div>

      <!-- Tab: Tracking DO -->
      <div v-else-if="currentTab === 'tracking'">
        <DoTracking />
      </div>

    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import BaStockTable from '@/components/BaStockTable.vue'
import DoTracking   from '@/components/DoTracking.vue'

/** Active tab: 'stok' | 'tracking' */
const currentTab = ref('stok')
</script>

