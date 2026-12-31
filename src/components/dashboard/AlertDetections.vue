<template>
  <div>
    <h3 class="mb-2 font-bold">Photos et sons</h3>

    <ul class="grid gap-3" :class="sorted.length > 1 ? 'md:grid-cols-2' : ''">
      <li
          v-for="d in visible"
          :key="d._id"
          class="overflow-hidden rounded-xl border border-[#dce4dd] bg-[#eef2ec]"
      >
        <p v-if="!d.media || failed[d._id]" class="p-4 text-sm text-[#55655b]">
          Fichier indisponible
        </p>

        <audio
            v-else-if="d.media.type === 'son'"
            controls
            preload="metadata"
            class="w-full p-3"
            :src="getMediaUrl(d.media._id)"
            :aria-label="`Écouter : ${title(d)}`"
            @error="failed[d._id] = true"
        ></audio>

        <a
            v-else
            :href="getMediaUrl(d.media._id, !original[d._id])"
            target="_blank"
            rel="noopener"
            title="Ouvrir en grand"
        >
          <img
              :src="getMediaUrl(d.media._id, !original[d._id])"
              :alt="`Photo : ${title(d)}`"
              loading="lazy"
              class="max-h-[480px] w-full bg-[#1b2a22] object-contain"
              @error="failed[d._id] = true"
          />
        </a>

        <div class="p-3 text-sm">
          <b class="block">{{ title(d) }}</b>
          <span class="text-[#55655b]">{{ details(d) }}</span>

          <span
              v-if="d.demo"
              class="mt-1 block w-fit rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
          >
            Résultat de démonstration
          </span>

          <button
              v-if="d.media?.fichierAnnote && !failed[d._id]"
              class="mt-1 block cursor-pointer font-semibold text-[#14352a] underline"
              @click="original[d._id] = !original[d._id]"
          >
            {{ original[d._id] ? 'Voir la photo avec le cadre' : 'Voir la photo sans le cadre' }}
          </button>
        </div>
      </li>
    </ul>

    <button
        v-if="sorted.length > LIMIT"
        class="mt-3 cursor-pointer rounded-[10px] border border-[#dce4dd] bg-white px-4 py-2 text-sm font-bold"
        @click="showAll = !showAll"
    >
      {{ showAll ? 'Voir moins' : `Voir les ${sorted.length} détections` }}
    </button>
  </div>
</template>

<script setup>
import {computed, reactive, ref} from 'vue'
import {getMediaUrl} from "@/services/alerts.service.js"
import {formatDate, formatDetectionType} from "@/utils/formatter.js"

const LIMIT = 4

const props = defineProps({
  detections: {type: Array, required: true}
})

const showAll = ref(false)
const original = reactive({}) // detection id => true if the photo is shown without its frame
const failed = reactive({}) // detection id => true if the file cannot be loaded

// the latest first
const sorted = computed(() =>
    [...props.detections].sort((a, b) => new Date(b.detecteLe) - new Date(a.detecteLe))
)

const visible = computed(() => showAll.value ? sorted.value : sorted.value.slice(0, LIMIT))

function title(d) {
  const name = formatDetectionType(d.type)
  return d.confiance === undefined ? name : `${name} : ${Math.round(d.confiance * 100)} %`
}

function details(d) {
  return [
    formatDate(d.detecteLe),
    d.source,
    d.auteur && `par ${d.auteur}`,
    d.direction !== undefined && `direction ${Math.round(d.direction)}°`,
    d.debut !== undefined && `à ${Math.round(d.debut)} s de l'extrait`
  ].filter(Boolean).join(' · ')
}
</script>
