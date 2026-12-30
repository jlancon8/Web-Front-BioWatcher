import {deleteRequest, getRequest, patchRequest, postRequest, putRequest} from "@/services/axios.service.js";

export async function getIFMS(){
    let response = null;
    try {
        response = await getIFMSFromAPI();
    } catch (err){
        response = {error:1, status:404,data:'erreur réseau, impossible de récupérer les indices IFM'}
    }
    return response;
}

async function getIFMSFromAPI() {
    return getRequest("/ifms","GET-IFMS")
}


export default {
    getIFMS
}