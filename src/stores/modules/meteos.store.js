import {ref} from 'vue'
import {defineStore} from 'pinia'
import {useNotificationStore} from "@/stores/modules/notifs.store.js";
import meteosService, {getMeteosByZone} from "@/services/meteos.service.js";

export const useMeteosStore = defineStore('meteos', () => {

    const notificationsStore = useNotificationStore()

    // state
    const meteos = ref([])
    const currentZoneMeteos = ref([])

    const setMeteosState = (newMeteos) => {
        meteos.value = newMeteos;
    }

    const setCurrentMeteosZoneState = (newMeteos) => {
        currentZoneMeteos.value = newMeteos;
    }

    const addMeteoState = (newMeteo) => {
        meteos.value.push(newMeteo);
    }

    const deleteMeteoState = (idMeteo) => {
        meteos.value = meteos.value.filter(meteo => String(meteo._id) !== String(idMeteo));
    }

    const updateMeteoState = (updatedMeteo) => {
        const index = meteos.value.findIndex(meteo => String(meteo._id) === String(updatedMeteo._id));
        if (index !== -1) {
            meteos.value[index] = updatedMeteo;
        }
    }

    const getMeteosByZone = async (idZone) => {
        try {
            const response = await meteosService.getMeteosByZone(idZone);
            setCurrentMeteosZoneState(response.data)
            console.log("response data:" + JSON.stringify(response.data))
            return response.data
        } catch (e) {
            console.error(e)
        }
    }

    return {
        getMeteosByZone,
    }
})