<template>
  <main class="min-w-0 flex-1 p-4 text-[#1b2a22] md:p-8">

    <div class="mb-4 flex gap-2">
      <button
          v-for="f in filters"
          :key="f.value"
          @click="filter = f.value"
          class="rounded-lg px-4 py-2 font-semibold"
          :class="filter === f.value
        ? 'bg-[#14352a] text-white'
        : 'border border-[#dce4dd] bg-white'"
      >
        {{ f.label }}
      </button>
    </div>

    <h1 class="mb-4 text-xl font-bold md:text-2xl">Alertes</h1>

    <div class="flex flex-wrap items-start gap-4">
      <div class="flex flex-[1_1_280px] flex-col gap-2">
        <button
            v-for="a in alerts"
            :key="a._id"
            class="rounded-xl border p-3.5 text-left cursor-pointer"
            :class="a._id === selectedId ? 'border-[#14352a] bg-[#eaf3ec]' : 'border-[#dce4dd] bg-white'"
            @click="selectedId = a._id"
        >
          <b class="block">{{ formatAlertType(a.type) }}</b>
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm text-[#55655b] font-bold">
              {{ a.zone?.nom ?? 'Zone inconnue' }} - {{ formatDate(a.creeeLe) }}
            </span>

            <span
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset"
                :class="ALERT_STATUS[a.statut]?.class ?? 'bg-slate-100 text-slate-600 ring-slate-200'"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-current"></span>
              {{ ALERT_STATUS[a.statut]?.label }}
            </span>
          </div>
        </button>

        <p v-if="alerts.length === 0" class="text-sm text-[#55655b]">
          Aucune alerte {{ filter === 'actives' ? 'active' : filter === 'nonActives' ? 'non active' : '' }} à afficher.
        </p>
      </div>

      <section
          v-if="selectedAlert"
          class="flex flex-[2_1_440px] flex-col gap-4 rounded-2xl border border-[#dce4dd] bg-white p-5"
      >
        <h2 class="text-xl font-bold">
          {{ formatAlertType(selectedAlert.type) }}
          <span v-if="selectedAlert.type === 'reseau'">
            ({{ modulesStore.getModuleById(selectedAlert.module)?.name ?? '' }})
          </span>
          - {{ selectedAlert.zone ? `Dans la zone ${selectedAlert.zone.nom}` : 'Zone inconnue' }}
        </h2>

        <div class="flex flex-wrap gap-2">
          <p class="flex-[1_1_100px] rounded-[10px] bg-[#eef2ec] p-3 text-sm">
            Statut
            <b class="block text-xl capitalize">{{ ALERT_STATUS[selectedAlert.statut]?.label }}</b>
          </p>

          <p class="flex-[1_1_100px] rounded-[10px] bg-[#eef2ec] p-3 text-sm">
            Créée le
            <b class="block text-xl">{{ formatDate(selectedAlert.creeeLe) }}</b>
          </p>

          <p class="flex-[1_1_100px] rounded-[10px] bg-[#eef2ec] p-3 text-sm"
             v-if="selectedAlert.detections?.length > 0">
            Détections
            <b class="block text-xl">{{ selectedAlert.detections?.length }}</b>
          </p>
          <div v-if="selectedAlert.risqueDeclencheur?.factors" class="w-full">
            <h3 class="mb-2 font-bold">Dernières mesures</h3>

            <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div
                  v-for="(value, key) in selectedAlert.risqueDeclencheur.factors"
                  :key="key"
                  class="rounded-xl border border-[#dce4dd] bg-[#eef2ec] p-3"
              >
                <span class="text-sm text-[#55655b] capitalize">
                  {{ key }}
                </span>

                <b class="mt-1 block text-xl text-[#14352a]">
                  {{ formatType(value, key) }}
                </b>
              </div>
            </div>
          </div>
        </div>

        <AlertDetections
            v-if="selectedAlert.detections?.length > 0"
            :key="selectedAlert._id"
            :detections="selectedAlert.detections"
        />

        <div>
          <h3 class="mb-2 font-bold">Historique</h3>
          <ul class="space-y-2 text-sm">
            <li
                v-for="(h, i) in selectedAlert.historique"
                :key="i"
                class="rounded-lg bg-[#eef2ec] p-3"
            >
              <b>{{ formatDate(h.le) }}</b>
              <div class="flex flex-row items-center gap-1">
                <span>
                  {{ ALERT_STATUS[h.statut]?.label ?? h.statut }}
                </span>
                <span v-if="h.par" class="flex items-center gap-1">
                  par
                  <span class="font-bold">
                    {{ userStore.getUserById(h.par)?.name }}
                  </span>
                </span>
              </div>
              <span v-if="h.note" class="text-[#55655b]">{{ h.note }}</span>
            </li>
          </ul>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
              v-for="s in ALERTS_ACTIONS[selectedAlert.statut] ?? []"
              :key="s.value"
              class="min-h-11 rounded-[10px] border px-5 font-bold cursor-pointer"
              :class="s.value === 'infirmee'
              ? 'border-[#c7d2c9] bg-white text-[#1b2a22] hover:bg-[#f1f5f2]'
              : s.value === 'confirmee'
              ? 'border-[#e5b0a6] bg-white text-[#8a1f10] hover:bg-[#fdf1ee]'
              : 'border-[#4b7563] bg-white text-[#4b7563] hover:bg-[#edf4f0]'"
              @click="changeStatus(s.value)"
          >
            {{ s.label }}
          </button>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import {computed, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import AlertDetections from "@/components/dashboard/AlertDetections.vue"
import {useAlertsStore} from "@/stores/modules/alerts.store.js"
import {formatAlertType, formatDate, formatType} from "@/utils/formatter.js";
import {ALERT_STATUS, ALERTS_ACTIONS} from "@/utils/consts.js";
import {useUsersStore} from "@/stores/modules/users.store.js";
import {useModulesStore} from "@/stores/modules/modules.store.js";

const alertsStore = useAlertsStore()
const userStore = useUsersStore()
const modulesStore = useModulesStore()

const REFRESH_DELAY = 15000 // ms
let refreshTimer = null

const selectedId = ref(null)

const selectedAlert = computed(() =>
    alerts.value.find(a => String(a._id) === String(selectedId.value))
    ?? alerts.value[0]
    ?? null
)

const filters = [
  {value: 'toutes', label: 'Toutes'},
  {value: 'actives', label: 'Actives'},
  {value: 'nonActives', label: 'Non actives'}
]

const filter = ref('actives')

const alerts = computed(() => {
  if (filter.value === 'toutes') return alertsStore.alerts

  return filter.value === 'actives'
      ? alertsStore.getActiveAlerts
      : alertsStore.getInactiveAlerts
})

async function changeStatus(status) {
  if (!selectedAlert.value) return

  await alertsStore.updateAlertStatus(
      selectedAlert.value._id,
      status
  )
}

onMounted(async () => {
  refreshTimer = setInterval(alertsStore.getAlerts, REFRESH_DELAY)

  await userStore.getUsers()
  await alertsStore.getAlerts()
  await modulesStore.getModules()

  if (alerts.value.length > 0) {
    selectedId.value = alerts.value[0]._id
  }
})

onBeforeUnmount(() => clearInterval(refreshTimer))

watch(alerts, (newAlerts) => { // when alerts change, check if selectedId is still valid and update it if not
  if (!newAlerts.some(a => String(a._id) === String(selectedId.value))) {
    selectedId.value = newAlerts[0]?._id ?? null
  }
}, {immediate: true})
</script>
