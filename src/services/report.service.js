import { axios } from "./axios";
import { apiPath } from "../constants/apiPath";

export const reportService = {
    getAppointmentsWithReports,
    getReportsWithAppointments,
    getReportUrl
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