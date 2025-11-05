import { axios } from "./axios";
import { apiPath } from "../constants/apiPath";
import { get } from "core-js/core/dict";

export const reportService = {
    getAppointmentsWithReports,
    getReportsWithAppointments,
    getReportUrl,
    getReportsWithLabAppointments,
    getrenderNewReport,
    getConfig,
}

function getAppointmentsWithReports(id, type) {
    return axios({
        method: apiPath.reports.appointmentWithReports(id, type).method,
        url: apiPath.reports.appointmentWithReports(id, type).url,
    })
}

function getReportsWithAppointments(id, type) {
    return axios({
        method: apiPath.reports.reportsWithAppointments(id, type).method,
        url: apiPath.reports.reportsWithAppointments(id, type).url,
    })
}

function getReportUrl(lang, type, query) {
    console.log(apiPath.reports.renderReport(lang, type, query));
    return axios({
        method: apiPath.reports.renderReport(lang, type, query).method,
        url: apiPath.reports.renderReport(lang, type,query).url,
    })
}

function getReportsWithLabAppointments(id, type) {
    return axios({
        method: apiPath.reports.reportsWithLabAppointments(id, type).method,
        url: apiPath.reports.reportsWithLabAppointments(id, type).url,
    })
}

function getrenderNewReport(id, type) {
    return axios({
        method: apiPath.reports.renderNewReport(id, type).method,
        url: apiPath.reports.renderNewReport(id, type).url,
    })
}

function getConfig() {
    return axios({
        method: apiPath.reports.getConfig.method,
        url: apiPath.reports.getConfig.url,
    })
}