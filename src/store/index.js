import Vue from "vue";
import Vuex from "vuex";
import layout from './modules/layout'
import menu from './modules/menu'
import user from './modules/user'
import appointment from './modules/appointment'
import promotion from './modules/promotion'
import labwork from './modules/labwork'
import radiologyReport from './modules/radiology-report'
import echocardiogramReport from "./modules/echocardiogram-report";
import cathlabReport from "./modules/cathlab-report";
import ecgReport from "./modules/ecg-report";
import eegReport from "./modules/eeg-report";
import sleepReport from "./modules/sleep-disorder-report";
import healthEducation from './modules/health-education'
import myTimeline from './modules/my-timeline'
import myMedication from './modules/my-medication'
import servicesPackages from './modules/services-packages'
import systemConfig from './modules/system-config'
import symptoms from './modules/symptoms'
import medicalReports from './modules/medical-reports'
import chat from './modules/chat'
import pharmacy from './modules/pharmacy'

Vue.use(Vuex);

export const store = new Vuex.Store({
  state: {
  },
  mutations: {
  },
  actions: {
  },
  modules: {
    layout,
    menu,
    user,
    appointment,
    promotion,
    labwork,
    radiologyReport,
    healthEducation,
    myTimeline,
    myMedication,
    servicesPackages,
    systemConfig,
    symptoms,
    medicalReports,
    pharmacy,
    echocardiogramReport,
    cathlabReport,
    ecgReport,
    eegReport,
    sleepReport,
    chat
  }
});

