import {deleteRequest, getRequest, patchRequest, postRequest, putRequest} from "@/services/axios.service.js";

export async function getMeteosByZone(idZone) {
    let response = null;
    try {
        response = await getMeteosByZoneFromAPI(idZone);
    } catch (err){
        response = {error:1, status:404,data:'erreur réseau, impossible de récupérer la météo'}
    }
    return response;
}

async function getMeteosByZoneFromAPI(idZone) {
    return getRequest(`/meteos?zone=${idZone}`, "GET-METEO-ZONE")
}

export default {
    getMeteosByZone
}