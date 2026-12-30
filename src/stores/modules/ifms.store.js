import {ref} from 'vue'
import {defineStore} from 'pinia'
import ifmService from '@/services/ifm.service.js'

export const useIFMsStore = defineStore('ifms', () => {
    // state
    const ifms = ref([])

    const setIFMState = (newIFM) => {
        ifms.value = newIFM
    }

    const getIFMS = async () => {
        try {
            const response = await ifmService.getIFMS()
            setIFMState(response.data)
        } catch (e) {
            console.error(e)
        }
    }

    const getLatest = zoneId =>
        ifms.value
            .filter(i => String(i.zone?._id ?? i.zone) === String(zoneId))
            .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null

    return {
        ifms,
        getIFMS,
        getLatest
    }
})