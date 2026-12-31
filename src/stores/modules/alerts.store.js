
import {computed, ref} from 'vue'
import {defineStore} from 'pinia'
import alertsService from "@/services/alerts.service.js"
import {useNotificationStore} from "@/stores/modules/notifs.store.js";

export const useAlertsStore = defineStore('alerts', () => {
    // state
    const alerts = ref([])
    const notificationsStore = useNotificationStore()

    const setAlertsState = (newAlerts) => {
        alerts.value = newAlerts
    }

    const updateAlertState = (updatedAlert) => {
        const index = alerts.value.findIndex(alert => String(alert._id) === String(updatedAlert._id));
        if (index !== -1) {
            alerts.value[index] = updatedAlert;
        }
    }

    const getAlerts = async () => {
        try {
            const response = await alertsService.getAlerts();
            if (response.error) return // keeps the last known alerts
            setAlertsState(response.data)
        } catch (e) {
            console.error(e)
        }
    }

    const updateAlertStatus = async (idAlert, statut, note) => {
        try {
            const response = await alertsService.updateAlertStatus(idAlert, statut, note);
            updateAlertState(response.data)
            console.log("response.data:", response.data)
            notificationsStore.notify('Modification du statut de l’alerte effectuée avec succès')
        } catch (e) {
            console.error(e)
            notificationsStore.notify('Échec de la modification du statut de l’alerte', 'error')
        }
    }

    const getAlertsByZone = (zoneId) => {
        return alerts.value.filter(alert =>
            String(alert.zone?._id ?? alert.zone) === String(zoneId)
        );
    }

    const getActiveAlerts = computed(() => {
        return alerts.value.filter(alert =>
            ['nouvelle', 'en_cours', 'confirmee'].includes(alert.statut)
        );
    })

    const getInactiveAlerts = computed(() => {
        return alerts.value.filter(alert =>
            ['infirmee', 'traitee', 'cloturee'].includes(alert.statut)
        )
    })

    return {
        alerts,
        getAlerts,
        updateAlertStatus,
        getAlertsByZone,
        getActiveAlerts,
        getInactiveAlerts
    }
})
