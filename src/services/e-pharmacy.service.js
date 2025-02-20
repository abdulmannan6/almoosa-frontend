import { apiPath } from "../constants/apiPath";
import { axios } from "./axios";

export const EPharmacyService = {
    homePageListing,
    getCategories,
    getBrands,
    getFavoriteProducts,
    toggleFavoriteProduct,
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

function getBrands(query = ''){
  return axios({
    method: apiPath.ePharmacy.getBrands(query).method,
    url: apiPath.ePharmacy.getBrands(query).url
  })
}


function toggleFavoriteProduct(id){
  return axios({
    method: apiPath.ePharmacy.toggleFavoriteProduct(id).method,
    url: apiPath.ePharmacy.toggleFavoriteProduct(id).url
  })
}

function getFavoriteProducts(query){
  return axios({
    method: apiPath.ePharmacy.getFavoriteProducts(query).method,
    url: apiPath.ePharmacy.getFavoriteProducts(query).url
  })
}