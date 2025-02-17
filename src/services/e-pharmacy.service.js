import { apiPath } from "../constants/apiPath";
import { axios } from "./axios";

export const EPharmacyService = {
    homePageListing,
    getCategories,
    getSymptoms
}

function homePageListing() {
    return axios({
      method: apiPath.ePharmacy.homePageListing().method,
      url: apiPath.ePharmacy.homePageListing().url,
    })
}
function getCategories(query = '') {
    return axios({
      method: apiPath.ePharmacy.getCategories(query).method,
      url: apiPath.ePharmacy.getCategories(query).url,
    })
}
function getSymptoms(query = '') {
    return axios({
      method: apiPath.ePharmacy.getSymptoms(query).method,
      url: apiPath.ePharmacy.getSymptoms(query).url,
    })
}