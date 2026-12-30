
import {getRequest, patchRequest} from "@/services/axios.service.js";

export async function getAlerts(){
    let response = null;
    try {
        response = await getAlertsFromAPI();
    } catch (err){
        response = {error:1, status:404,data:'erreur réseau, impossible de récupérer les alertes'}
    }
    return response;
}

async function getAlertsFromAPI() {
    return getRequest("/alerts","GET-ALERTS")
}

export async function updateAlertStatus(idAlert, statut, note){
    let response = null;
    try {
        response = await updateAlertStatusFromAPI(idAlert, statut, note);
    } catch (err){
        response = {error:1, status:404,data:'erreur réseau, impossible de modifier le statut de l’alerte'}
    }
    return response;
}

async function updateAlertStatusFromAPI(idAlert, statut, note) {
    return patchRequest("/alerts/"+idAlert+"/status", {statut, note}, "UPDATE-ALERT-STATUS")
}

export default {
    getAlerts,
    updateAlertStatus
}
