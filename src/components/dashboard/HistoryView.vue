<template>
  <main class="min-w-0 flex-1 p-4 md:p-8">
    <h1 class="mb-5 text-xl font-bold text-[#1c382c] md:text-2xl">Historique des mesures</h1>

    <section class="mb-4 flex flex-wrap items-end gap-4 rounded-2xl border border-[#dce4dd] bg-white p-4 sm:px-5">
      <div class="flex min-w-[160px] flex-1 flex-col gap-1.5 sm:flex-none">
        <label for="history-module" class="text-[13px] text-[#55655b]">Module</label>
        <select id="history-module" v-model="moduleId" class="history-select">
          <option v-for="module in modulesStore.modules" :key="module._id" :value="module._id">
            {{ module.name }}
          </option>
        </select>
      </div>

      <div class="flex min-w-[160px] flex-1 flex-col gap-1.5 sm:flex-none">
        <label for="history-type" class="text-[13px] text-[#55655b]">Type de mesure</label>
        <select id="history-type" v-model="type" class="history-select">
          <option v-for="item in types" :key="item" :value="item">{{ item }}</option>
        </select>
      </div>

      <div class="flex flex-col gap-1.5">
        <p class="text-[13px] text-[#55655b]">Période</p>
        <div class="flex gap-1.5">
          <button
              v-for="item in periods"
              :key="item.key"
              type="button"
              :class="[
                'min-h-11 cursor-pointer rounded-lg px-3.5 text-sm transition-colors',
                period === item.key ? 'bg-[#14352a] font-bold text-white' : 'bg-[#eef2ec] hover:bg-[#e3eae1]'
              ]"
              @click="period = item.key"
          >
            {{ item.label }}
          </button>
        </div>
      </div>
    </section>

    <section class="mb-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <div v-for="card in cards" :key="card.label"
           class="min-w-0 rounded-2xl border border-[#dce4dd] bg-white px-4 py-4 sm:px-5">
        <p class="truncate text-[13px] text-[#55655b]">{{ card.label }}</p>
        <p class="mt-1 truncate text-2xl font-extrabold text-[#1b2a22] sm:text-[28px]">
          {{ card.value }}<span v-if="card.unit" class="ml-1 text-sm font-medium">{{ card.unit }}</span>
        </p>
      </div>
    </section>
    <br>

    <section class="rounded-2xl border border-[#dce4dd] bg-white p-4 sm:p-5 mb-8" ref="chartContainer">
      <div class="flex flex-row gap-1">
      <h2 class="mb-3 font-extrabold text-[#1b2a22]">Évolution, {{ selectedModule?.name }}</h2>
        [
        <span :class="selectedModule?.status === 'online' ? 'font-bold text-green-700' : 'font-bold text-red-700'">
          {{ selectedModule?.status === 'online' ? 'En ligne' : 'Hors ligne' }}
        </span>
        ]
      </div>
      <LineChart
          :points="chartPoints"
          :unit="units[type]"
          :color="chartColors[type].line"
          :area-color="chartColors[type].area"
          empty-text="Aucune mesure sur cette période"
      />
    </section>


    <section class="rounded-2xl border border-[#dce4dd] bg-white p-4 sm:p-5">

      <div class="overflow-x-auto">
        <table class="w-full min-w-[500px] text-sm">
          <thead>
          <tr class="border-b border-[#dce4dd] text-left text-[#55655b]">
            <th class="text-[#1b2a22] px-2 py-3 font-bold">Date</th>
            <th class="text-[#1b2a22] px-2 py-3 font-bold">Module</th>
            <th class="text-[#1b2a22] px-2 py-3 font-bold">Type</th>
            <th class="text-[#1b2a22] px-2 py-3 text-right font-bold">Valeur</th>
          </tr>
          </thead>

          <tbody>
          <tr
              v-for="measure in historyMeasures"
              :key="measure._id"
              class="border-b border-[#dce4dd] last:border-0"
          >
            <td class="px-2 py-3 text-[#35483c]">{{ formatDate(measure.date) }}</td>
            <td class="px-2 py-3 text-[#35483c]">{{ selectedModule?.name }}</td>
            <td class="px-2 py-3 text-[#35483c]">{{ measure.type }}</td>
            <td class="px-2 py-3 text-[#35483c] text-right">{{ formatType(measure.value, measure.type) }}</td>
          </tr>

          <tr v-if="!historyMeasures.length">
            <td colspan="4" class="py-8 text-center text-[#829087]">Aucune mesure disponible</td>
          </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p class="text-xs text-[#718076]">
          {{ totalMeasures ? startIndex + 1 : 0 }} à {{ endIndex }} sur {{ totalMeasures }} mesures
        </p>

        <div class="flex gap-2">
          <button
              type="button"
              @click="currentPage--"
              :disabled="currentPage === 1"
              class="rounded-lg border border-[#c7d2c9] px-3.5 py-2.5 text-sm
               transition-colors hover:bg-[#eef2ec]
               disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            Précédent
          </button>

          <button
              type="button"
              @click="currentPage++"
              :disabled="currentPage >= totalPages"
              class="rounded-lg border border-[#c7d2c9] px-3.5 py-2.5 text-sm
               transition-colors hover:bg-[#eef2ec]
               disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            Suivant
          </button>
        </div>
      </div>

    </section>

  </main>
</template>

<script setup>
import {computed, onMounted, ref, watch} from 'vue'
import LineChart from '@/components/charts/LineChart.vue'
import {useModulesStore} from '@/stores/modules/modules.store.js'
import {useMeasuresStore} from '@/stores/modules/measures.store.js'
import {DAY, formatDate, formatType} from '@/utils/formatter.js'
import {types, units} from "@/utils/consts.js";

const modulesStore = useModulesStore()
const measuresStore = useMeasuresStore()

const pageSize = 5
const currentPage = ref(1)

// a mettre dans formats
const chartColors = {
  temperature: {line: '#c9731a', area: '#f6e3c8'},
  humidity: {line: '#2f6b8f', area: '#d9e8f2'},
  pressure: {line: '#6b2f8f', area: '#e3d9f2'},
  co2: {line: '#8f2f2f', area: '#f2d9d9'}
}

const periods = [
  {key: '24h', label: '24 h', from: () => new Date(Date.now() - DAY)},
  {key: '7d', label: '7 j', from: () => new Date(Date.now() - 7 * DAY)},
  {key: '30d', label: '30 j', from: () => new Date(Date.now() - 30 * DAY)},
]

const moduleId = ref('')
const type = ref('temperature')
const period = ref('7d')
const stats = ref(null)
const chartPoints = ref([])
const chartContainer = ref(null)

const selectedModule = computed(() =>
    modulesStore.modules.find(module => module._id === moduleId.value) ?? null
)

const historyMeasures = computed(() => {
  const history = measuresStore.measuresHistory
  if (Array.isArray(history)) return history
  return history?.data ?? history?.measures ?? []
})

const totalMeasures = computed(() => stats.value?.count ?? 0)
const totalPages = computed(() => Math.max(1, Math.ceil(totalMeasures.value / pageSize)))
const startIndex = computed(() => (currentPage.value - 1) * pageSize)
const endIndex = computed(() => Math.min(startIndex.value + pageSize, totalMeasures.value))

const format = (value, digits = 2) =>
    Number.isFinite(value) ? value.toFixed(digits).replace('.', ',') : '—'

const cards = computed(() => {
  const unit = units[type.value]
  return [
    {label: 'Minimum', value: format(stats.value?.min), unit},
    {label: 'Moyenne', value: format(stats.value?.avg), unit},
    {label: 'Maximum', value: format(stats.value?.max), unit},
    {label: 'Mesures sur la période', value: totalMeasures.value.toLocaleString('fr-FR'), unit: ''}
  ]
})

const getRange = () => {
  const item = periods.find(p => p.key === period.value)
  return {from: item.from().toISOString(), to: new Date().toISOString()}
}

const loadStatsAndChart = async () => {
  if (!moduleId.value) return
  const {from, to} = getRange()
  await Promise.all([
    measuresStore.getMeasuresStats(moduleId.value, type.value, from, to),
    measuresStore.getMeasuresChartData(moduleId.value, type.value, from, to)
  ])
  stats.value = measuresStore.measuresStats
  chartPoints.value = measuresStore.measuresChartData
}

const loadHistory = async () => {
  if (!moduleId.value) return
  const {from} = getRange()
  await measuresStore.getMeasuresHistory(moduleId.value, type.value, from, currentPage.value, pageSize)
}

watch([moduleId, type, period], () => {
  loadStatsAndChart()
  if (currentPage.value !== 1) currentPage.value = 1
  else loadHistory()
})

watch(currentPage, loadHistory)

onMounted(async () => {
  await modulesStore.getModules()
  moduleId.value = modulesStore.modules[0]?._id ?? ''
})
</script>