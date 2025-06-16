import Vue from "vue";

export default {
    namespaced: true,
    state: {
        selectedSleepDisorderReportSession: null,
        selectedSleepDisorderReport: null,
    },
    actions: {
        setSelectedSleepDisorderReportSession({ commit }, data) {
            commit('SET_SELECTED_SLEEP_DISORDER_REPORT_SESSION', data)
        },
        setSelectedSleepDisorderReport({ commit }, data) {
            commit('SET_SELECTED_SLEEP_DISORDER_REPORT', data)
        },
    },
    mutations: {
        SET_SELECTED_SLEEP_DISORDER_REPORT_SESSION(state, selectedSleepDisorderReportSession) {
            Vue.set(state, 'selectedSleepDisorderReportSession', selectedSleepDisorderReportSession)
        },
        SET_SELECTED_SLEEP_DISORDER_REPORT(state, selectedSleepDisorderReport) {
            Vue.set(state, 'selectedSleepDisorderReport', selectedSleepDisorderReport)
        },
    },
    getters: {
        getSelectedSleepDisorderReportSession: (state) => state.selectedSleepDisorderReportSession,
        getSelectedSleepDisorderReport: (state) => state.selectedSleepDisorderReport,
    }
};