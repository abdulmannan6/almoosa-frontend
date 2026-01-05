import { axios } from "./axios";
import { apiPath } from "../constants/apiPath";

export const systemConfigService = {
    fetchConfig,
    encryptMrn,
    fetchQueue,
    fetchModule

};

function fetchConfig(query) {
    return axios({
        method: apiPath.systemConfig.fetchSystemConfig(query).method,
        url: apiPath.systemConfig.fetchSystemConfig(query).url
    })
}
function encryptMrn(mrn) {
    return axios({
        method: apiPath.systemConfig.encryptMrn(mrn).method,
        url: apiPath.systemConfig.encryptMrn(mrn).url
    })
}
function fetchQueue(query) {
    return axios({
        method: apiPath.systemConfig.fetchQueueConfig(query).method,
        url: apiPath.systemConfig.fetchQueueConfig(query).url,
    })
}

function fetchModule() {
    return axios({
        method: apiPath.systemConfig.fetch.method,
        url: apiPath.systemConfig.fetch.url,
    })
}