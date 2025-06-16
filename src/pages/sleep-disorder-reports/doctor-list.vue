<template>
  <div
    class="radiology-report-doctors-container page-body-container standard-width"
  >
    <back-navigation
      :title="$t('sleepDisorderReport.title')"
      :backLink="backLink"
    />
    <b-card
      header-tag="div"
      no-body
      class="ash-card card-wizard simple transparent"
    >
      <b-card-body class="py-0 px-3 mt-4">
        <div
          class="appointment-list"
          :class="{
            noRadiologyReport:
              !reportAppointments || !reportAppointments.length,
          }"
        >
          <div class="loading no-data" v-if="reportAppointments == null">
            {{ $t("loading") }}
          </div>
          <div class="no-data" v-else-if="!reportAppointments.length">
            {{ $t("noSleepDisorderReports") }}
          </div>
          <template v-else>
            <div
              class="appointment-list-item"
              v-for="(appointment, index) in reportAppointments"
              :key="'upcoming-appointment-id' + index + appointment.id"
            >
              <div class="appointment-time">
                <div class="appointment-time-day">
                  {{ getDate(appointment.booked_date) }}
                </div>
                <div class="appointment-time-day">
                  {{ getYear(appointment.booked_date) }}
                </div>
                <div class="appointment-time-time">
                  {{
                    appointment.start_time
                      ? getTimeFromDate(appointment.start_time, true)
                      : ""
                  }}
                </div>
              </div>
              <div class="appointment-card default">
                <div class="doctor-avatar">
                  <img :src="getImageUrl(appointment.doctor.photo)" alt="" />
                </div>
                <div class="appointment-details">
                  <div class="doctor-name">
                    {{ parseAppointmentSpeciality(appointment) }}
                  </div>
                  <div class="appointment-status">
                    {{ appointment[getLocaleKey("visit_type")] }}
                  </div>
                  <div class="doctor-speciality">
                    {{ getFullName(appointment.doctor) }}
                  </div>
                  <!-- <div class="appointment-status">
                    <div class="appointment-time-span">
                      {{
                        appointment.start_time
                          ? getTimeFromDate(appointment.start_time, true) +
                            " - "
                          : ""
                      }}
                      {{
                        appointment.end_time
                          ? getTimeFromDate(appointment.end_time, true)
                          : ""
                      }}
                    </div>
                  </div> -->
                  <!-- <button
                    class="btn btn-primary start-call-button"
                    @click="viewDetails(appointment)"
                  >
                    {{ $t("radiologyReport.viewDetails") }}
                  </button> -->
                  <button
                    v-if="appointment"
                    class="btn btn-conditional start-call-button"
                    @click.stop="viewReport(appointment)"
                  >
                    {{ $t("viewReport") }}
                  </button>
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
import { mapActions, mapGetters } from "vuex";
import { reportService } from "../../services";
export default {
  data() {
    return {
      reportAppointments: null,
    };
  },
  mounted() {
    this.fetchAppointments();
  },
  computed: {
    ...mapGetters("user", ["getUserInfo"]),
    backLink() {
      if (localStorage.getItem("guardianInfo")) {
        return "default";
      }
      return "Medical File";
    },
  },
  methods: {
    ...mapActions("sleepDisorderReport", ["setSelectedSleepDisorderReportSession"]),
    fetchAppointments() {
      reportService
        .getAppointmentsWithReports(this.getUserInfo.mrn_number, "sleepdisorder")
        .then(
          (response) => {
            if (response.data.status) {
              let data = response.data.data.items;
              this.reportAppointments = [...data];
              this.filteredDoctors = [...data];
            } else {
              this.reportAppointments = [];
              this.filteredDoctors = [];
              this.failureToast(response.data.messsage);
            }
          },
          (error) => {
            this.reportAppointments = [];
            this.filteredDoctors = [];
            if (!this.isAPIAborted(error))
              this.failureToast(
                error.response &&
                  error.response.data &&
                  error.response.data.message
              );
          }
        );
    },
    viewDetails(appointment) {
      this.setSelectedSleepDisorderReportSession(appointment);
      this.navigateTo("Sleep Disorder Reports");
    },
    viewReport(appointment) {
      console.log("Viewing report: ", appointment);

      const lang = this.$i18n.locale;
      const reportId = appointment.report_id;

      // Construct full URL
      const url = `${process.env.VUE_APP_SERVER}api/v1/medical-reports/pdf/fetch/sleepdisorder?report_id=${reportId}`;
      console.log("Opening PDF report:", url);
      window.open(url, "_blank");
      console.log("Final Report URL:", url);
    },
  },
};
</script>
