<template>
  <div class="lab-works-doctors-container page-body-container standard-width">
    <back-navigation :title="$t('messageCareTeam.title')" />
    <div class="search-box top-padding">
      <div class="search-icon">
        <i class="fa fa-search" aria-hidden="true"></i>
      </div>
      <div class="search-input">
        <b-form-input :placeholder="$t('criticalCare.search')" id="type-search" type="search"
          v-model="searchQuery"></b-form-input>
      </div>
    </div>
    <b-card header-tag="div" no-body class="ash-card simple transparent">
      <b-card-body class="py-0 px-3 mt-4">
        <div class="appointment-list" :class="{ noData: !filteredPatients || !filteredPatients.length }">
          <div class="loading no-data" v-if="filteredPatients == null">
            {{ $t("loading") }}
          </div>
          <div class="no-data" v-else-if="!filteredPatients.length">
            {{ $t("noData") }}
          </div>
          <template v-else>
            <div class="appointment-list-item" v-for="appointment in filteredPatients"
              :key="'upcoming-appointment-id' + appointment.id">
              <div class="appointment-card default">
                <div class="doctor-avatar">
                  <img :src="getImageUrl(appointment.photo)" alt="" />
                </div>
                <div class="appointment-details">
                  <div class="doctor-name">
                    {{ appointment[getLocaleKey("doctor_name", "")] }}
                  </div>
                  <div class="appointment-status">
                    {{ parseAppointmentSpeciality(appointment) }}
                  </div>
                  <div class="doctor-speciality">
                    {{ $t("IP") }}
                  </div>
                  <!-- <div
                    class="doctor-speciality"
                    v-if="appointment.encounter_id"
                  >
                    {{
                      $t("encounterId") +
                      " " +
                      translateNumber(appointment.encounter_id)
                    }}
                  </div>
                  <div class="doctor-speciality" v-if="appointment.visit_no">
                    {{
                      $t("visitNo") +
                      " " +
                      translateNumber(appointment.visit_no)
                    }}
                  </div>
                  <div class="doctor-speciality" v-if="appointment.doctor_id">
                    {{ $t("doctorId") + " " + appointment.doctor_id }}
                  </div> -->

                  <div class="appointment-status">
                    <div class="appointment-time-span chat-container">
                      <button class="btn btn-primary make-appointment mt-3" @click="navigateToConsent(appointment)">
                        {{ $t("messageCareTeam.startChat") }}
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
import { patientService, appointmentService, systemConfigService } from "../../services";
import axios from "axios";
export default {
  data() {
    return {
      patientList: null,
      filteredPatients: null,
      searchQuery: "",
    };
  },
  mounted() {
    // this.fetchAppointments();
    this.fetchChatUsers();
    this.fetchChatConfig()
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
  },
  methods: {
    ...mapActions("chat", ["setSelectedMessageTeam"]),
    fetchChatUsers() {
      console.log("Fetching appointment chats...", this.getUserInfo.mrn_number);
      const query = `?mrn_number=${this.getUserInfo.mrn_number}`;
      appointmentService.getAppointmentChats(query).then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.patientList = [...data];
            this.filteredPatients = [...this.patientList];
            console.log("Appointment Chats:", this.patientList);
          } else {
            this.failureToast(response.data.message);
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
    fetchChatConfig() {
      systemConfigService.fetchConfig("?title=IN_APP_COMMUNICATION").then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            let config = JSON.parse(data[0].value);
            console.log("Chat Config is:", config)
            this.systemConfig = config;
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
    navigateToConsent(appointment) {
      // console.log("Selected Patient:", appointment.thread.consent_text);
      this.setSelectedMessageTeam(appointment);
      if (appointment.thread && appointment.thread.consent_text) {
        this.$router.push({ name: "Message Care Team Chat" });
      } else {
        this.$router.push({ name: "Message Care Team Consent" });
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.btn-container {
  z-index: 99;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: end;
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
