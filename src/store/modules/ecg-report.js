import Vue from "vue";

export default {
    namespaced: true,
    state: {
        selectedEcgReportSession: null,
        selectedEcgReport: null,
    },
    actions: {
        setSelectedEcgReportSession({ commit }, data) {
            commit('SET_SELECTED_ECG_REPORT_SESSION', data)
        },
        setSelectedEcgReport({ commit }, data) {
            commit('SET_SELECTED_ECG_REPORT', data)
        },
    },
    mutations: {
        SET_SELECTED_ECG_REPORT_SESSION(state, selectedEcgReportSession) {
            Vue.set(state, 'selectedEcgReportSession', selectedEcgReportSession)
        },
        SET_SELECTED_ECG_REPORT(state, selectedEcgReport) {
            Vue.set(state, 'selectedEcgReport', selectedEcgReport)
        },
    },
    getters: {
        getSelectedEcgReportSession: (state) => state.selectedEcgReportSession,
        getSelectedEcgReport: (state) => state.selectedEcgReport,
    }
};