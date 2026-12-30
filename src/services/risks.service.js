import {deleteRequest, getRequest, patchRequest, postRequest, putRequest} from "@/services/axios.service.js";

export async function getRisks(){
    let response = null;
    try {
        response = await getRisksFromAPI();
    } catch (err){
        response = {error:1, status:404,data:'erreur réseau, impossible de récupérer les risques'}
    }
    return response;
}

async function getRisksFromAPI() {
    return getRequest("/risks","GET-RISKS")
}


export default {
    getRisks
}