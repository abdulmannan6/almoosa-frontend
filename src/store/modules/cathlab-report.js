import Vue from "vue";

export default {
    namespaced: true,
    state: {
        selectedCathlabReportSession: null,
        selectedCathlabReport: null,
    },
    actions: {
        setSelectedCathlabReportSession({ commit }, data) {
            commit('SET_SELECTED_CATHLAB_REPORT_SESSION', data)
        },
        setSelectedCathlabReport({ commit }, data) {
            commit('SET_SELECTED_CATHLAB_REPORT', data)
        },
    },
    mutations: {
        SET_SELECTED_CATHLAB_REPORT_SESSION(state, selectedCathlabReportSession) {
            Vue.set(state, 'selectedCathlabReportSession', selectedCathlabReportSession)
        },
        SET_SELECTED_CATHLAB_REPORT(state, selectedCathlabReport) {
            Vue.set(state, 'selectedCathlabReport', selectedCathlabReport)
        },
    },
    getters: {
        getSelectedCathlabReportSession: (state) => state.selectedCathlabReportSession,
        getSelectedCathlabReport: (state) => state.selectedCathlabReport,
    }
};