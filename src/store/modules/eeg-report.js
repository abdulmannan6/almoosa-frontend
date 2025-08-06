import Vue from "vue";

export default {
    namespaced: true,
    state: {
        selectedEegReportSession: null,
        selectedEegReport: null,
    },
    actions: {
        setSelectedEegReportSession({ commit }, data) {
            commit('SET_SELECTED_EEG_REPORT_SESSION', data)
        },
        setSelectedEegReport({ commit }, data) {
            commit('SET_SELECTED_EEG_REPORT', data)
        },
    },
    mutations: {
        SET_SELECTED_EEG_REPORT_SESSION(state, selectedEegReportSession) {
            Vue.set(state, 'selectedEegReportSession', selectedEegReportSession)
        },
        SET_SELECTED_EEG_REPORT(state, selectedEegReport) {
            Vue.set(state, 'selectedEegReport', selectedEegReport)
        },
    },
    getters: {
        getSelectedEegReportSession: (state) => state.selectedEegReportSession,
        getSelectedEegReport: (state) => state.selectedEegReport,
    }
};