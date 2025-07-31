import Vue from "vue";

export default {
    namespaced: true,
    state: {
        selectedEchocardiogramReportSession: null,
        selectedEchocardiogramReport: null,
    },
    actions: {
        setSelectedEchocardiogramReportSession({ commit }, data) {
            commit('SET_SELECTED_ECHOCARDIOGRAM_REPORT_SESSION', data)
        },
        setSelectedEchocardiogramReport({ commit }, data) {
            commit('SET_SELECTED_ECHOCARDIOGRAM_REPORT', data)
        },
    },
    mutations: {
        SET_SELECTED_ECHOCARDIOGRAM_REPORT_SESSION(state, selectedEchocardiogramReportSession) {
            Vue.set(state, 'selectedEchocardiogramReportSession', selectedEchocardiogramReportSession)
        },
        SET_SELECTED_ECHOCARDIOGRAM_REPORT(state, selectedEchocardiogramReport) {
            Vue.set(state, 'selectedEchocardiogramReport', selectedEchocardiogramReport)
        },
    },
    getters: {
        getSelectedEchocardiogramReportSession: (state) => state.selectedEchocardiogramReportSession,
        getSelectedEchocardiogramReport: (state) => state.selectedEchocardiogramReport,
    }
};