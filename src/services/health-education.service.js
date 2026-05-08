import { axios } from "./axios";
import { apiPath } from "../constants/apiPath";

export const healthEducationService = {
    fetchHealthEducations,
    fetchHealthEducationsDetails,
    fetchFolders,
    fetchArticlesByFolder,
}

function fetchHealthEducations() {
    return axios({
        method: apiPath.healthEducation.fetch.method,
        url: apiPath.healthEducation.fetch.url,
    })
}
function fetchHealthEducationsDetails(id) {
    return axios({
        method: apiPath.healthEducation.details(id).method,
        url: apiPath.healthEducation.details(id).url,
    })
}

function fetchFolders() {
    return axios({
        method: apiPath.healthEducation.fetchFolders.method,
        url: apiPath.healthEducation.fetchFolders.url,
    })
}

function fetchArticlesByFolder(id) {
    return axios({
        method: apiPath.healthEducation.articlesByFolder(id).method,
        url: apiPath.healthEducation.articlesByFolder(id).url,
    })
}