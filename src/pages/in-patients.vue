<template>
  <div class="lab-works-doctors-container page-body-container standard-width">
    <back-navigation :title="$t('inPatients.title')" />
    <div class="search-box top-padding">
      <div class="search-icon">
        <i class="fa fa-search" aria-hidden="true"></i>
      </div>
      <div class="search-input">
        <b-form-input
          :placeholder="$t('criticalCare.search')"
          id="type-search"
          type="search"
          v-model="searchQuery"
        ></b-form-input>
      </div>
    </div>
    <b-card header-tag="div" no-body class="ash-card simple transparent">
      <b-card-body class="py-0 px-3 mt-4">
        <div
          class="appointment-list"
          :class="{ noData: !filteredPatients || !filteredPatients.length }"
        >
          <div class="loading no-data" v-if="filteredPatients == null">
            {{ $t("loading") }}
          </div>
          <div class="no-data" v-else-if="!filteredPatients.length">
            {{ $t("noData") }}
          </div>
          <template v-else>
            <div
              class="appointment-list-item"
              v-for="appointment in filteredPatients"
              :key="'upcoming-appointment-id' + appointment.id"
            >
              <div class="appointment-card default">
                <div class="doctor-avatar">
                  <img :src="getImageUrl(appointment.photo)" alt="" />
                </div>
                <div class="appointment-details">
                  <div class="doctor-name">
                    {{ getFullName(appointment) }}
                  </div>
                  <div class="appointment-status">
                    {{ appointment[getLocaleKey("department")] }}
                  </div>
                  <div class="doctor-speciality" v-if="appointment.bed_number">
                    {{
                      $t("bed") + " " + translateNumber(appointment.bed_number)
                    }}
                  </div>
                  <div
                    class="doctor-speciality"
                    v-if="appointment.nursing_station"
                  >
                    {{
                      $t("nursingStation") + ": " + appointment.nursing_station
                    }}
                  </div>
                  <div
                    class="doctor-speciality text-muted"
                    v-if="appointment.admission_date"
                  >
                    {{
                      $t("admittedOn") +
                      ": " +
                      formatDateTime(appointment.admission_date)
                    }}
                  </div>
                  <div class="appointment-status">
                    <div class="appointment-time-span chat-container">
                      <div v-if="appointment.mrn_number">
                        {{ $t("mrn_number") }} -
                        {{ translateNumber(appointment.mrn_number) }}
                      </div>
                      <div>
                        <template v-if="appointment.gender">
                          {{
                            $t("register." + appointment.gender.toLowerCase())
                          }}
                        </template>
                        <template v-if="appointment.dob">
                          -
                          {{ translateNumber(getYears(appointment.dob)) }}
                          {{ $t("years") }}
                        </template>
                      </div>
                    </div>
                    <div class="btn-container d-flex justify-content-start">
                      <button
                        class="btn btn-primary make-appointment mt-3"
                        @click="navigateToChat(appointment)"
                      >
                        {{ $t("messageCareTeam.startChat") }}
                      </button>
                      <button
                        class="btn btn-secondary make-appointment mt-3"
                        @click="navigateToProm(appointment)"
                      >
                        {{ $t("myTimeline.prom") }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </b-card-body>
    </b-card>
  </div>
</template>

<script>
import { mapGetters, mapActions, mapState } from "vuex";
import { appointmentService, patientService } from "../services";
export default {
  data() {
    return {
      patientList: null,
      filteredPatients: null,
      searchQuery: "",
      chatData: null,
    };
  },
  mounted() {
    this.fetchAppointments();
  },
  watch: {
    searchQuery(val) {
      this.filteredPatients = [
        ...this.patientList.filter(
          (x) =>
            this.getFullName(x).toLowerCase().includes(val.toLowerCase()) ||
            ("" + x.mrn_number).includes(val)
        ),
      ];
    },
  },
  computed: {
    ...mapGetters("user", ["getUserInfo"]),
    ...mapGetters("chat", ["getSelectedPatient", "getSelectedmessageTeamRoom"]),
  },
  methods: {
    ...mapActions("chat", [
      "setSelectedPatient",
      "setSelectedPatientChat",
      "setSelectedMessageTeamRoom",
    ]),
    ...mapActions("appointment", ["setSelectedAppointment"]),
    fetchAppointments() {
      this.patientList = null;
      patientService.fetchInPatients(this.getUserInfo.id).then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.patientList = [...data];
            this.filteredPatients = [...this.patientList];
          } else {
            this.failureToast(response.data.messsage);
          }
        },
        (error) => {
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        }
      );
    },
    async initiateChat(appointment) {
      if (appointment && !appointment.patient) {
        this.failureToast(this.$t("messageCareTeam.notExist"));
        return;
      } else {
        try {
          const data = {
            doctor_id: this.getUserInfo.id || "",
            patient_id: appointment.mrn_number || "",
            reference_type: "IN_PATIENT_VISIT",
            reference_id: appointment.visit_no || "",
            consent_id: this.chatCMS ? this.chatCMS.id : null,
          };

          const response = await appointmentService.getIntiateChat(data);

          if (response.data.status) {
            this.chatData = response.data.data;
            this.setSelectedMessageTeamRoom(this.chatData);
            this.$router.push({ name: "Message Care Team Chat" });
          } else {
            this.failureToast(response.data.message);
          }
        } catch (error) {
          if (!this.isAPIAborted(error)) {
            this.failureToast(
              error.response.data.message || "Failed to initiate chat."
            );
          }
          console.error(error);
        }
      }
    },

    async navigateToChat(appointment) {
      localStorage.setItem("PageName", "InPatients");
      this.setSelectedPatient(appointment);
      await this.initiateChat(appointment);
    },
    navigateToProm(appointment) {
      this.setSelectedAppointment(appointment);
      this.$router.push({ name: "PROM List" });
    },
  },
};
</script>

<style lang="scss" scoped>
.btn-container {
  gap: 1rem;
}
.appointment-time-span {
  display: flex;
  gap: 0;
  flex-wrap: wrap;
  flex-direction: column;

  @media only screen and (min-width: 992px) {
    gap: 2rem;
    top: 1.875rem;
    bottom: 1.875rem;
    height: fit-content;
    margin: auto;
  }

  @media only screen and (min-width: 525px) {
    gap: 1rem;
    flex-direction: row;
  }
}
</style>