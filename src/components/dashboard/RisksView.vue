<template>
  <main class="min-w-0 flex-1 p-4 text-[#1b2a22] md:p-8">
    <h1 class="mb-4 text-xl font-bold text-[#1c382c] md:text-2xl">Risques d'incendie par zone</h1>

    <div class="flex flex-wrap items-start gap-4">
      <nav class="flex flex-[1_1_280px] flex-col gap-2">
        <button
            v-for="z in zonesStore.zones"
            :key="z._id"
            type="button"
            class="rounded-xl border p-3.5 text-left transition cursor-pointer"
            :class="z._id === selectedZone?._id
      ? 'border-[#14352a] bg-[#eaf3ec]'
      : 'border-[#dce4dd] bg-white hover:bg-[#f3f5f2]'"
            @click="selectedId = z._id"
        >
          <b class="block">{{ z.nom }}</b>
        </button>
      </nav>

      <section
          v-if="selectedZone"
          class="flex min-w-0 flex-[999_1_560px] flex-col gap-4"
      >
        <div class="rounded-2xl border border-[#dce4dd] bg-white p-5">
          <h2 class="text-xl font-bold">
            {{ selectedZone.nom }}
          </h2>

          <template v-if="current">
            <p class="text-sm text-[#55655b]">
              Angström {{ current.indice ?? '-' }},
              niveau {{ current.niveau ?? 'inconnu' }}
            </p>

            <p
                class="mt-2 font-bold"
                :class="current.departFeu ? 'text-red-700' : 'text-green-800'"
            >
              {{
                current.departFeu
                    ? 'Départ de feu détecté'
                    : 'Aucun départ de feu détecté'
              }}
            </p>
          </template>

          <p v-else class="text-sm text-[#55655b]">
            Aucun calcul récent pour cette zone.
          </p>
        </div>

        <div v-if="predictions.length" class="flex flex-wrap gap-4">
          <div
              v-for="r in predictions"
              :key="r._id"
              class="flex-[1_1_180px] rounded-2xl border border-[#dce4dd] bg-white p-5"
          >
            <b>{{ formatDate(r.date) }}</b>

            <p
                class="text-4xl font-extrabold"
                :class="r.alerte || r.niveau === 'alerte'
                ? 'text-red-700'
                : 'text-green-800'"
            >
              {{ Math.round(Number(r.indice) * 100) }} %
            </p>

            <div class="relative my-2 h-2.5 rounded bg-[#eef2ec]">
              <div
                  class="h-full rounded"
                  :class="r.alerte || r.niveau === 'alerte'
                  ? 'bg-red-700'
                  : 'bg-green-800'"
                  :style="{
                  width: `${Math.min(100, Math.max(0, Number(r.indice) * 100))}%`
                }"
              ></div>

              <div
                  v-if="r.seuil != null"
                  class="absolute -top-1 h-[18px] w-0.5 bg-[#1b2a22]"
                  :style="{
                  left: `${Math.min(100, Math.max(0, Number(r.seuil) * 100))}%`
                }"
              ></div>
            </div>

            <p class="text-sm text-[#55655b]">
              Seuil :
              {{ r.seuil != null ? Math.round(Number(r.seuil) * 100) + ' %' : '-' }}
            </p>
          </div>
        </div>

        <div class="flex w-full flex-row flex-wrap items-stretch gap-4">
          <div class="min-w-0 flex-1 rounded-2xl border border-[#dce4dd] bg-white p-5">
            <h3 class="mb-4 text-lg font-bold">
              Dernières mesures de la zone
            </h3>

            <template v-if="current">
              <div class="grid grid-cols-2 gap-3">
                <div class="rounded-xl bg-[#f3f5f2] p-4">
                  <div class="mb-2 flex items-center gap-2 text-[#55655b]">
                    <Thermometer :size="16"/>
                    <span class="text-sm">Température</span>
                  </div>
                  <b class="text-xl">
                    {{ current.factors?.temperature ?? '-' }} °C
                  </b>
                </div>

                <div class="rounded-xl bg-[#f3f5f2] p-4">
                  <div class="mb-2 flex items-center gap-2 text-[#55655b]">
                    <Droplets :size="16"/>
                    <span class="text-sm">Humidité</span>
                  </div>
                  <b class="text-xl">
                    {{ current.factors?.humidity ?? '-' }} %
                  </b>
                </div>

                <div class="rounded-xl bg-[#f3f5f2] p-4">
                  <div class="mb-2 flex items-center gap-2 text-[#55655b]">
                    <Cloud :size="16"/>
                    <span class="text-sm">CO₂</span>
                  </div>
                  <b class="text-xl">
                    {{ current.factors?.co2 ?? '-' }} ppm
                  </b>
                </div>

                <div class="rounded-xl bg-[#f3f5f2] p-4">
                  <div class="mb-2 flex items-center gap-2 text-[#55655b]">
                    <Flame :size="16"/>
                    <span class="text-sm">Angström</span>
                  </div>
                  <b class="text-xl">
                    {{ current.indice ?? '-' }}
                  </b>
                </div>
              </div>
            </template>

            <p v-else class="text-sm text-[#55655b]">
              Aucune mesure disponible pour cette zone.
            </p>
          </div>

          <div class="min-w-0 flex-1 rounded-2xl border border-[#dce4dd] bg-white p-5">
            <div class="mb-4 flex items-center justify-between gap-2">
              <h3 class="text-lg font-bold">
                Indices Forêt Météo
              </h3>

              <div class="relative">
                <button
                    type="button"
                    class="flex h-8 w-8 items-center justify-center rounded-full bg-[#f3f5f2] text-[#45634f] transition hover:bg-[#e5ebe5]"
                    title="Comprendre les indices"
                    aria-label="Comprendre les indices IFM"
                    @click="showIFMInfo = !showIFMInfo"
                >
                  <Info :size="16"/>
                </button>

                <div
                    v-if="showIFMInfo"
                    class="absolute right-0 top-10 z-20 w-72 rounded-xl border border-[#dce4dd] bg-white p-4 shadow-lg"
                >
                  <div class="mb-3 flex items-center justify-between">
                    <h4 class="font-bold">
                      Comprendre les indices
                    </h4>

                    <button
                        type="button"
                        class="text-[#55655b] hover:text-[#1b2a22]"
                        aria-label="Fermer les informations"
                        @click="showIFMInfo = false"
                    >
                      <X :size="16"/>
                    </button>
                  </div>

                  <div class="space-y-3 text-sm">
                    <p>
                      <b>FFMC :</b>
                      humidité des combustibles fins (herbes, feuilles, brindilles).
                    </p>

                    <p>
                      <b>DMC :</b>
                      humidité de la couche organique superficielle du sol.
                    </p>

                    <p>
                      <b>DC :</b>
                      sécheresse des couches organiques profondes.
                    </p>

                    <p>
                      <b>ISI :</b>
                      potentiel initial de propagation du feu.
                    </p>

                    <p>
                      <b>BUI :</b>
                      quantité de combustible sec disponible.
                    </p>

                    <p>
                      <b>FWI :</b>
                      indice global du potentiel d'intensité du feu.
                    </p>
                  </div>

                  <p class="mt-3 border-t border-[#dce4dd] pt-3 text-xs text-[#55655b]">
                    Ces indices sont des valeurs météorologiques,
                    pas des pourcentages.
                  </p>
                </div>
              </div>
            </div>

            <template v-if="currentIFM">
              <p class="mb-3 text-xs text-[#55655b]">
                Dernier calcul : {{ formatDate(currentIFM.date) }}
              </p>

              <div class="grid grid-cols-3 gap-3">
                <div class="rounded-xl bg-[#f3f5f2] p-3">
                  <div class="mb-2 flex items-center gap-1 text-[#55655b]">
                    <Leaf :size="14"/>
                    <span class="text-xs">FFMC</span>
                  </div>
                  <b class="text-xl">{{ currentIFM.ffmc ?? '-' }}</b>
                </div>

                <div class="rounded-xl bg-[#f3f5f2] p-3">
                  <div class="mb-2 flex items-center gap-1 text-[#55655b]">
                    <Layers :size="14"/>
                    <span class="text-xs">DMC</span>
                  </div>
                  <b class="text-xl">{{ currentIFM.dmc ?? '-' }}</b>
                </div>

                <div class="rounded-xl bg-[#f3f5f2] p-3">
                  <div class="mb-2 flex items-center gap-1 text-[#55655b]">
                    <Mountain :size="14"/>
                    <span class="text-xs">DC</span>
                  </div>
                  <b class="text-xl">{{ currentIFM.dc ?? '-' }}</b>
                </div>

                <div class="rounded-xl bg-[#f3f5f2] p-3">
                  <div class="mb-2 flex items-center gap-1 text-[#55655b]">
                    <Wind :size="14"/>
                    <span class="text-xs">ISI</span>
                  </div>
                  <b class="text-xl">{{ currentIFM.isi ?? '-' }}</b>
                </div>

                <div class="rounded-xl bg-[#f3f5f2] p-3">
                  <div class="mb-2 flex items-center gap-1 text-[#55655b]">
                    <Trees :size="14"/>
                    <span class="text-xs">BUI</span>
                  </div>
                  <b class="text-xl">{{ currentIFM.bui ?? '-' }}</b>
                </div>

                <div class="rounded-xl bg-[#f3f5f2] p-3">
                  <div class="mb-2 flex items-center gap-1 text-[#55655b]">
                    <Flame :size="14"/>
                    <span class="text-xs">FWI</span>
                  </div>
                  <b class="text-xl">{{ currentIFM.fwi ?? '-' }}</b>
                </div>
              </div>
            </template>

            <p v-else class="text-sm text-[#55655b]">
              Aucun indice IFM disponible pour cette zone.
            </p>
          </div>
        </div>
      </section>

      <div
          v-else
          class="flex-1 rounded-2xl border border-[#dce4dd] bg-white p-5 text-sm text-[#55655b]"
      >
        Aucune zone disponible.
      </div>
    </div>
  </main>
</template>


<script setup>
import {computed, onMounted, ref} from 'vue'
import {Thermometer, Droplets, Cloud, Flame, Leaf, Layers, Mountain, Wind, Trees, Info, X} from 'lucide-vue-next'

import {useRisksStore} from '@/stores/modules/risks.store.js'
import {useZonesStore} from '@/stores/modules/zones.store.js'
import {useIFMsStore} from '@/stores/modules/ifms.store.js'

import {formatDate} from '@/utils/formatter.js'

const risksStore = useRisksStore()
const zonesStore = useZonesStore()
const IFMsStore = useIFMsStore()

const selectedId = ref(null)
const showIFMInfo = ref(false)

const selectedZone = computed(() => zonesStore.zones.find(z => String(z._id) === String(selectedId.value)) || zonesStore.zones[0] || null)

const current = computed(() => risksStore.getCurrent(selectedZone.value?._id))
const predictions = computed(() => risksStore.getPredictions(selectedZone.value?._id))
const currentIFM = computed(() => IFMsStore.getLatest(selectedZone.value?._id))

onMounted(async () => {
  await Promise.all([
    risksStore.getRisks(),
    zonesStore.getZones(),
    IFMsStore.getIFMS()
  ])
})
</script>