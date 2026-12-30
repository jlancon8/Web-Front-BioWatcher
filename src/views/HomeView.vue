<template>
  <div class="min-h-screen bg-[#f4f6f5] text-[#24332c]">

    <section class="bg-[#263f35] text-white">
      <div class="mx-auto grid max-w-6xl items-center gap-16 md:grid-cols-2 md:py-16">

        <div>

          <h1 class="max-w-xl text-4xl font-bold leading-tight tracking-tight md:text-5xl">
            Veiller sur la forêt, avant le premier feu
          </h1>

          <p class="mt-5 max-w-lg text-lg leading-relaxed text-[#d8e2dc]">
            Consultez le risque d’incendie du massif et les accès autorisés avant votre sortie.
          </p>
        </div>

        <div class="rounded-2xl bg-white p-6 text-[#24332c] shadow-xl shadow-black/10">

          <div class="flex items-center justify-between">
            <p class="text-sm font-semibold text-[#718078]">
              Plus haut risque aujourd’hui
            </p>
            <span class="rounded-full bg-[#f3f4f3] px-3 py-1 text-xs font-semibold text-[#647168]">
              Aujourd'hui
            </span>
          </div>

          <div class="mt-5 flex items-center gap-4">
            <div
                class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#fff0ed]"
            >
              <svg
                  class="h-9 w-9 text-red-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
              >
                <path
                    d="M12 22c4.4 0 7-3.1 7-7 0-3-1.7-5.3-4-7-0.1 2-1 3-2 3-0.5-3-2.5-5.5-4-7-0.2 3-1.2 4.7-2.5 6.5C5.4 12.2 5 13.5 5 15c0 4 2.8 7 7 7Z"/>
                <path
                    d="M12 18c1.3 0 2-1 2-2.2 0-.8-.4-1.5-1.2-2.3-.1 1-.7 1.5-1.3 1.5-.6 0-1-.5-1.1-1.1-.6.7-.9 1.3-.9 2 0 1.2 1 2.1 2.5 2.1Z"/>
              </svg>
            </div>

            <div>
              <p class="text-4xl font-extrabold tracking-tight capitalize">
                {{ highestRisk?.niveau }}
              </p>
              <p class="mt-1 text-sm font-medium text-[#718078]">
                {{ highestRiskZone?.nom }}
              </p>
            </div>
          </div>

          <div class="mt-7 border-t border-[#edf0ed] pt-5">
            <p class="mb-4 text-xs font-bold uppercase tracking-wider text-[#89958e]">
              Prévisions à venir pour cette zone
            </p>

            <div v-if="predictions.length" class="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div
                  v-for="r in predictions"
                  :key="r._id"
                  class="rounded-xl border border-[#e4eae4] bg-white p-4"
              >
                <p class="text-sm font-semibold text-[#46574b]">
                  {{ formatDate(r.date) }}
                </p>

                <p
                    class="mt-2 text-base font-bold capitalize"
                    :class="r.alerte || r.niveau === 'alerte'
            ? 'text-red-700'
            : 'text-green-800'"
                >
                  {{ r.niveau  }}
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <main class="mx-auto max-w-6xl px-6 py-10 md:py-14">

      <div class="mb-7">
        <p class="text-sm font-semibold uppercase tracking-wider text-[#849087]">
          Informations importantes
        </p>
        <h2 class="mt-2 text-2xl font-bold tracking-tight text-[#26382f]">
          Avant de vous rendre en forêt
        </h2>
        <p class="mt-2 text-sm text-[#77837b]">
          Prenez connaissance des consignes et des éventuelles restrictions d'accès.
        </p>
      </div>

      <div class="grid gap-5 md:grid-cols-[1.7fr_1fr]">

        <section class="rounded-2xl border border-[#e4e9e5] bg-white p-6 shadow-sm">

          <div class="mb-6 flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf2ee]">
              <svg
                  class="h-6 w-6 text-[#526c5b]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
              >
                <path d="M12 3 3 7v5c0 5 3.8 8 9 9 5.2-1 9-4 9-9V7l-9-4Z"/>
                <path d="M12 8v5m0 3h.01"/>
              </svg>
            </div>

            <div>
              <h2 class="text-lg font-bold text-[#293a30]">
                Restrictions d’accès
              </h2>
              <p class="text-sm text-[#89938d]">
                Consignes de sécurité en vigueur
              </p>
            </div>
          </div>

          <ul class="space-y-3">
            <li
                v-for="(r, index) in restrictions"
                :key="r"
                class="flex items-start gap-3 rounded-xl bg-[#f7f8f7] p-4"
            >
              <div
                  class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e8ede9] text-xs font-bold text-[#526c5b]">
                {{ index + 1 }}
              </div>
              <p class="text-sm leading-relaxed text-[#48564d]">
                {{ r }}
              </p>
            </li>
          </ul>

        </section>

        <!-- Alerte -->
        <section class="flex flex-col justify-between rounded-2xl border border-[#f2d6d2] bg-[#fff5f3] p-6">

          <div>
            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ffe4df]">
              <svg
                  class="h-7 w-7 text-[#c44738]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
              >
                <path d="M12 9v4m0 4h.01"/>
                <path d="M10.3 3.9 2.6 17.2a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>
              </svg>
            </div>

            <h2 class="mt-5 text-xl font-bold text-[#8f3028]">
              Vous voyez un feu ?
            </h2>

            <p class="mt-2 text-sm leading-relaxed text-[#85534e]">
              Ne vous approchez pas des flammes. Mettez-vous à l’abri et prévenez immédiatement les secours.
            </p>
          </div>

          <div class="mt-8 rounded-xl border border-[#f1d4cf] bg-white p-5">
            <p class="text-xs font-bold uppercase tracking-wider text-[#a46b64]">
              Numéros d’urgence
            </p>

            <p class="mt-2 text-4xl font-extrabold tracking-tight text-[#bd4035]">
              18 <span class="text-2xl text-[#c8a29d]">ou</span> 112
            </p>

            <p class="mt-2 text-xs text-[#8c7773]">
              Pompiers et numéro d’urgence européen
            </p>
          </div>

        </section>
      </div>

      <!-- Bas de page -->
      <div class="mt-8 flex items-center gap-3 border-t border-[#e2e8e3] pt-6">
        <div class="h-2 w-2 rounded-full bg-[#71977b]"></div>
        <p class="text-xs text-[#87938b]">
          La prévention des incendies est l'affaire de tous.
        </p>
      </div>

    </main>
  </div>
</template>

<script setup>
import {computed, onMounted} from 'vue'
import {LEVELS} from "@/utils/consts.js";
import {useRisksStore} from "@/stores/modules/risks.store.js";
import {useZonesStore} from "@/stores/modules/zones.store.js";
import {formatDate} from "@/utils/formatter.js";

const risksStore = useRisksStore()
const zonesStore = useZonesStore()

const highestRisk = computed(() => risksStore.getHighestRisk())
const highestRiskZone = computed(() => zonesStore.getZoneById(highestRisk.value?.zone))
const predictions = computed(() => risksStore.getPredictions(highestRiskZone.value?._id) || [])

const jours = [
  {jour: 'Demain', niveau: 4},
  {jour: 'Mercredi', niveau: 3},
  {jour: 'Jeudi', niveau: 2}
]

const restrictions = [
  'Feux et barbecues interdits en forêt',
  'blablabla',
  'regle restriction pomme'
]

onMounted(async () => {
  await Promise.all([
    risksStore.getRisks(),
    zonesStore.getZones(),
  ])
})
</script>
