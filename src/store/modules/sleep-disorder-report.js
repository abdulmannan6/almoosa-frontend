import Vue from "vue";

export default {
    namespaced: true,
    state: {
        selectedSleepReportSession: null,
        selectedSleepReport: null,
    },
    actions: {
        setSelectedSleepReportSession({ commit }, data) {
            commit('SET_SELECTED_SLEEP_REPORT_SESSION', data)
        },
        setSelectedSleepReport({ commit }, data) {
            commit('SET_SELECTED_SLEEP_REPORT', data)
        },
    },
    mutations: {
        SET_SELECTED_SLEEP_REPORT_SESSION(state, selectedSleepReportSession) {
            Vue.set(state, 'selectedSleepReportSession', selectedSleepReportSession)
        },
        SET_SELECTED_SLEEP_REPORT(state, selectedSleepReport) {
            Vue.set(state, 'selectedSleepReport', selectedSleepReport)
        },
    },
    getters: {
        getSelectedSleepReportSession: (state) => state.selectedSleepReportSession,
        getSelectedSleepReport: (state) => state.selectedSleepReport,
    }
};