import {computed, ref} from 'vue'
import {defineStore} from 'pinia'
import modulesService from "@/services/modules.service.js"
import {useNotificationStore} from "@/stores/modules/notifs.store.js";
import risksService from "@/services/risks.service.js";

export const useRisksStore = defineStore('risks', () => {
    // state
    const risks = ref([])
    const notificationsStore = useNotificationStore()

    const setRisksState = (newRisks) => {
        risks.value = newRisks
    }

    const deleteRiskState = (idRisk) => {
        risks.value = risks.value.filter(risk => String(risk._id) !== String(idRisk));
    }

    const updateRiskState = (updatedRisk) => {
        const index = risks.value.findIndex(risk => String(risk._id) === String(updatedRisk._id));
        if (index !== -1) {
            risks.value[index] = updatedRisk;
        }
    }

    const getRisks = async () => {
        try {
            const response = await risksService.getRisks();
            setRisksState(response.data)
        } catch (e) {
            console.error(e)
        }
    }

    const deleteRisk = async (idRisk) => {
        try {
            const response = await risksService.deleteRisk(idRisk);
            deleteRiskState(response.data._id)
            notificationsStore.notify('Suppression effectué avec succès')
        } catch (e) {
            console.error(e)
            notificationsStore.notify('Échec de la suppression du risque', 'error')
        }
    }

    const updateRisk = async (idRisk, data) => {
        try {
            const response = await risksService.updateRisk(idRisk, data);
            updateRiskState(response.data)
            notificationsStore.notify('Modification du risque effectué avec succès')
        } catch (e) {
            console.error(e)
            notificationsStore.notify('Échec de la modification du risque', 'error')
        }
    }

    const getByZone = zoneId =>
        risks.value.filter(r => String(r.zone?._id ?? r.zone) === String(zoneId))

    // most recent measured risk of a zone
    const getCurrent = zoneId =>
        getByZone(zoneId)
            .filter(r => r.nature === 'actuel')
            .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null

    // predictions from today, oldest first
    const getPredictions = zoneId => {
        const today = new Date().toISOString().slice(0, 10)
        return getByZone(zoneId)
            .filter(r => r.nature === 'prevision' && r.date.slice(0, 10) >= today)
            .sort((a, b) => a.date.localeCompare(b.date))
    }

    // get the highest risk of all zones, regardless of nature (actuel or prevision)
    const getHighestRisk = () => {
        const currentRisks = risks.value.filter(r => r.nature === 'actuel')

        if (!currentRisks.length) return null

        return currentRisks.reduce((highest, risk) =>
            Number(risk.indice) < Number(highest.indice) ? risk : highest
        )
    }

    return {
        getRisks,
        risks,
        deleteRisk,
        updateRisk,
        getCurrent,
        getPredictions,
        getHighestRisk
    }
})