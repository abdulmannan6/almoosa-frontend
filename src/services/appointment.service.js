import { axios } from "./axios";
import { apiPath } from "../constants/apiPath";

export const appointmentService = {
  getUpcomingAppointemnts,
  getAppointmentById,
  getClinics,
  getClinicsV1,
  getHomeHealthcare,
  searchSpecialities,
  getSpecialities,
  getSubSpecialities,
  getSpecialitiesV1,
  getSymptomsSpecialitiesV1,
  findDoctors,
  searchDoctors,
  fetchTimeslots,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  getTodayAppointment,
  getDoctorRating,
  ratePhysician,
  getAppointmentHistory,
  createPayment,
  initializePayment,
  getAppointmentInstructions,
  getNearestAvailability,
  fetchPaymentsTypes,
  fetchTamaraUrl,
  getSymptomsSpecialitiesSuggested,
  oneStepCheckout,
  joinTeleConsultation,
  ringPatient,
  fetchCurrentDoctorRating,
  fetchMonthAvailability,
  getTicketV1,
  walkinTicketV1,
  appointmentTicketV1,
  makeCheckinV1,
  getDepartmentsV1,
  getCheckinDepartmentsV1,
  getStatusV1,
  getQueueClinics,
  getQueueAppointemnts,
  getClinicSpecialities,
  checkinAppointmentv2,
  sesionFeedback,
  getAppointmentChats,
  getIntiateChat,
  uploadAttachment,
  fetchSurvey,
  submitSurvey,
  fetchSurveyResponses,
  getCompletedAppointments,
  skipCompletedAppointment
}

function getAppointmentById(appointment_id) {
  return axios({
    method: apiPath.appointment.details(appointment_id).method,
    url: apiPath.appointment.details(appointment_id).url,
  })
}

function getUpcomingAppointemnts(id) {
  return axios({
    method: apiPath.appointment.upcoming(id).method,
    url: apiPath.appointment.upcoming(id).url
  })
}

function getSubSpecialities(id) {
  return axios({
    method: apiPath.appointment.subspecialities(id).method,
    url: apiPath.appointment.subspecialities(id).url
  })
}

function getClinics() {
  return axios({
    method: apiPath.appointment.clinics.method,
    url: apiPath.appointment.clinics.url
  })
}

function getClinicsV1() {
  return axios({
    method: apiPath.appointment.clinicsV1.method,
    url: apiPath.appointment.clinicsV1.url
  })
}

function getQueueClinics() {
  return axios({
    method: apiPath.appointment.queueClinics.method,
    url: apiPath.appointment.queueClinics.url
  })
}

function getHomeHealthcare() {
  return axios({
    method: apiPath.appointment.homeHealthcare.method,
    url: apiPath.appointment.homeHealthcare.url
  })
}

function searchSpecialities(query) {
  return axios({
    method: apiPath.appointment.searchSpecialities(query).method,
    url: apiPath.appointment.searchSpecialities(query).url
  })
}

function getSpecialities(query) {
  return axios({
    method: apiPath.appointment.specialities(query).method,
    url: apiPath.appointment.specialities(query).url
  })
}

function getSpecialitiesV1() {
  return axios({
    method: apiPath.appointment.specialitiesV1.method,
    url: apiPath.appointment.specialitiesV1.url
  })
}
function getSymptomsSpecialitiesV1() {
  return axios({
    method: apiPath.appointment.specialitiesV1.method,
    url: apiPath.appointment.specialitiesV1.url
  })
}
function findDoctors(speciality, clinic, bookingType, currentLang) {
  return axios({
    method: apiPath.appointment.findDoctors(speciality, clinic, bookingType, currentLang).method,
    url: apiPath.appointment.findDoctors(speciality, clinic, bookingType, currentLang).url
  })
}
function searchDoctors(
  speciality,
  clinic,
  bookingType,
  currentLang,
  query,
  limit,
  page,
  from,
  to,
  date
) {
  return axios({
    method: apiPath.appointment.searchDoctors(
      speciality,
      clinic,
      bookingType,
      currentLang,
      query,
      limit,
      page,
      from,
      to,
      date
    ).method,
    url: apiPath.appointment.searchDoctors(
      speciality,
      clinic,
      bookingType,
      currentLang,
      query,
      limit,
      page,
      from,
      to,
      date
    ).url,
  })
}

function fetchTimeslots(doctor, date, type, location_id) {
  return axios({
    method: apiPath.appointment.fetchTimeslots(doctor, date, type, location_id).method,
    url: apiPath.appointment.fetchTimeslots(doctor, date, type, location_id).url
  })
}

function createAppointment(type, patient, timeslot, speciality) {
  let data = {
    slot_id: timeslot.id,
    mrn_number: patient.mrn_number,
    type: type,
    is_rescheduled: 0,
    reschedule_app_id: null,
    speciality_id: speciality.id,
  };
  return axios({
    method: apiPath.appointment.createAppointment.method,
    url: apiPath.appointment.createAppointment.url,
    data
  })
}

function updateAppointment(id, timeslot, mrn_number, type) {
  let data = {
    old_app_id: id,
    slot_id: timeslot.id,
    mrn_number: mrn_number,
    type: type,
  };
  return axios({
    method: apiPath.appointment.updateAppointment.method,
    url: apiPath.appointment.updateAppointment.url,
    data
  })
}

function cancelAppointment(id) {
  return axios({
    method: apiPath.appointment.cancelAppointment.method,
    url: apiPath.appointment.cancelAppointment.url,
    data: {
      "appointment_id": id
    }
  })
}

function getTodayAppointment(id) {
  return axios({
    method: apiPath.appointment.todayAppointment(id).method,
    url: apiPath.appointment.todayAppointment(id).url,
  })
}

function getDoctorRating(id) {
  return axios({
    method: apiPath.appointment.doctorRating(id).method,
    url: apiPath.appointment.doctorRating(id).url,
  })
}

function fetchCurrentDoctorRating(query) {
  return axios({
    method: apiPath.appointment.currentDoctorRating(query).method,
    url: apiPath.appointment.currentDoctorRating(query).url,
  })
}
function getQueueAppointemnts(query) {
  return axios({
    method: apiPath.appointment.queueAppointemnts(query).method,
    url: apiPath.appointment.queueAppointemnts(query).url,
  })
}

function ratePhysician(rating) {
  return axios({
    method: apiPath.appointment.ratePhysician.method,
    url: apiPath.appointment.ratePhysician.url,
    data: rating
  })
}

function getAppointmentHistory(patient_id, doctor_id) {
  return axios({
    method: apiPath.appointment.fetchAppointmentHistory(patient_id, doctor_id).method,
    url: apiPath.appointment.fetchAppointmentHistory(patient_id, doctor_id).url
  })
}

function createPayment(data) {
  return axios({
    method: apiPath.appointment.createPayment.method,
    url: apiPath.appointment.createPayment.url,
    data
  })
}

function initializePayment(data) {
  return axios({
    method: apiPath.appointment.initializePayment.method,
    url: apiPath.appointment.initializePayment.url,
    data
  })
}

function getAppointmentInstructions(query) {
  return axios({
    method: apiPath.appointment.getInstructions(query).method,
    url: apiPath.appointment.getInstructions(query).url
  })
}

function getNearestAvailability(payload) {
  return axios({
    method: apiPath.appointment.getNearestAvailability.method,
    url: apiPath.appointment.getNearestAvailability.url,
    data: payload
  })
}
function fetchPaymentsTypes(query) {
  return axios({
    method: apiPath.appointment.getPaymentsTypes(query).method,
    url: apiPath.appointment.getPaymentsTypes(query).url,
  });
}
function fetchTamaraUrl(data) {
  return axios({
    method: apiPath.appointment.getTamaraUrl.method,
    url: apiPath.appointment.getTamaraUrl.url,
    data,
  });
}
function oneStepCheckout(data) {
  return axios({
    method: apiPath.appointment.oneStepCheckout.method,
    url: apiPath.appointment.oneStepCheckout.url,
    data,
  });
}
function getSymptomsSpecialitiesSuggested() {
  return axios({
    method: apiPath.appointment.symptomsSpecialitiesV1.method,
    url: apiPath.appointment.symptomsSpecialitiesV1.url
  })
}
function joinTeleConsultation(data) {
  return axios({
    method: apiPath.appointment.joinTeleConsultation.method,
    url: apiPath.appointment.joinTeleConsultation.url,
    data
  })
}
function ringPatient(data) {
  return axios({
    method: apiPath.appointment.ringPatient.method,
    url: apiPath.appointment.ringPatient.url,
    data
  })
}
function fetchMonthAvailability(doctor, type, location_id, month, year) {
  return axios({
    method: apiPath.appointment.fetchMonthAvailability(
      doctor,
      type,
      location_id,
      month,
      year
    ).method,
    url: apiPath.appointment.fetchMonthAvailability(
      doctor,
      type,
      location_id,
      month,
      year
    ).url,
  })
}


function makeCheckinV1(data) {
  return axios({
    method: apiPath.appointment.makeCheckin.method,
    url: apiPath.appointment.makeCheckin.url,
    data
  })
}

function checkinAppointmentv2(data) {
  return axios({
    method: apiPath.appointment.checkinAppointment.method,
    url: apiPath.appointment.checkinAppointment.url,
    data
  })
}


function getDepartmentsV1(query) {
  return axios({
    method: apiPath.appointment.getDepartments(query).method,
    url: apiPath.appointment.getDepartments(query).url,
  })
}

function getCheckinDepartmentsV1() {
  return axios({
    method: apiPath.appointment.getCheckinDepartments.method,
    url: apiPath.appointment.getCheckinDepartments.url,
  })
}
function getStatusV1(data) {
  return axios({
    method: apiPath.appointment.getStatus.method,
    url: apiPath.appointment.getStatus.url,
    data
  })
}
function getTicketV1() {
  return axios({
    method: apiPath.appointment.getTicket.method,
    url: apiPath.appointment.getTicket.url
  })
}
function walkinTicketV1(data) {
  return axios({
    method: apiPath.appointment.walkinTicket.method,
    url: apiPath.appointment.walkinTicket.url,
    data
  })
}
function appointmentTicketV1(data) {
  return axios({
    method: apiPath.appointment.appointmentTicket.method,
    url: apiPath.appointment.appointmentTicket.url,
    data
  })
}


function getClinicSpecialities(query) {
  return axios({
    method: apiPath.appointment.clinicSpecialities(query).method,
    url: apiPath.appointment.clinicSpecialities(query).url
  })
}

function sesionFeedback(data) {
  return axios({
    method: apiPath.appointment.sesionFeedback.method,
    url: apiPath.appointment.sesionFeedback.url,
    data
  })
}

function getAppointmentChats(id) {
  return axios({
    method: apiPath.appointment.appointmentChats(id).method,
    url: apiPath.appointment.appointmentChats(id).url,
  })
}

function getIntiateChat(data) {
  return axios({
    method: apiPath.appointment.initiateChat.method,
    url: apiPath.appointment.initiateChat.url,
    data,
  })
}

function uploadAttachment(formData) {
  return axios({
    method: apiPath.appointment.uploadAttachment.method,
    url: apiPath.appointment.uploadAttachment.url,
    data: formData,
  })
}

function fetchSurvey(query, data) {
  return axios({
    method: apiPath.appointment.fetchSurvey(query).method,
    url: apiPath.appointment.fetchSurvey(query).url,
    data
  })
}

function submitSurvey(data) {
  return axios({
    method: apiPath.appointment.submit.method,
    url: apiPath.appointment.submit.url,
    data
  })
}

function fetchSurveyResponses(query) {
  return axios({
    method: apiPath.appointment.responses(query).method,
    url: apiPath.appointment.responses(query).url,
  })
}

function getCompletedAppointments(query) {

  return axios({
    method: apiPath.appointment.completedAppointments(query).method,
    url: apiPath.appointment.completedAppointments(query).url,
  })
}  

function skipCompletedAppointment(data) {
  return axios({
    method: apiPath.appointment.skipCompletedAppointment.method,
    url: apiPath.appointment.skipCompletedAppointment.url,
    data
  })
}
