<template>
  <div
    class="radiology-report-doctors-container page-body-container standard-width"
  >
    <back-navigation :title="$t('ecgReport.title')" :backLink="backLink" />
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
            {{ $t("noEcgReports") }}
          </div>
          <template v-else>
            <div
              class="appointment-list-item"
              v-for="(appointment, index) in reportAppointments"
              :key="'upcoming-appointment-id' + index + appointment.id"
            >
              <div class="appointment-time">
                <div class="appointment-time-day">
                  {{ getDate(appointment.document_date) }}
                </div>
                <div class="appointment-time-day">
                  {{ getYear(appointment.document_date) }}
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
                    <!-- {{ parseAppointmentSpeciality(appointment) }} -->
                    {{ appointment[getLocaleKey("department")] || "N/A" }}
                  </div>
                  <div class="appointment-status text-muted">
                    {{ $t("reportId") }}
                    {{ appointment.report_id }}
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
                  <!-- <button
                    v-if="appointment"
                    class="btn btn-conditional start-call-button"
                    @click.stop="viewReport(appointment)"
                  >
                    {{ $t("viewReport") }}
                  </button> -->
                  <div class="report-action-buttons" v-if="appointment">
                    <div
                      class="view-report"
                      @click.stop="viewReport(appointment)"
                    >
                      <img
                        src="../../assets/images/stats.svg"
                        alt="stats-img"
                      />
                    </div>
                    <div
                      class="download-report"
                      @click.stop="downloadReport(appointment)"
                    >
                      <img
                        src="../../assets/images/download.svg"
                        alt="download-img"
                      />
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
import { mapActions, mapGetters } from "vuex";
import { reportService, userService } from "../../services";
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
    ...mapActions("ecgReport", ["setSelectedEcgReportSession"]),
    fetchAppointments() {
      reportService
        .getAppointmentsWithReports(this.getUserInfo.mrn_number, "ecg")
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
      this.setSelectedEcgReportSession(appointment);
      this.navigateTo("Ecg Reports");
    },
    reportParams(reportId, lang, reportType) {
      return {
        report_id: reportId,
        type: reportType,
        lang: lang,
      };
    },

    reportUrl(params) {
      const baseUrl = process.env.VUE_APP_SERVER;
      return `${baseUrl}api/v1/medical-reports/pdf/${params.lang}/${params.type}?report_id=${params.report_id}`;
    },
    viewReport(appointment) {
      const lang = this.$i18n.locale;
      const reportId = appointment.report_id;
      const reportType = "ecg"; // since this is ecg report

      const url = this.reportUrl(this.reportParams(reportId, lang, reportType));
      window.open(url, "_blank");
    },
    downloadReport(appointment) {
      const lang = this.$i18n.locale;
      const reportType = "ecg";
      const reportId = appointment.report_id;

      let file = {
        name: "ECG Report - " + reportId + ".pdf",
        url: this.reportUrl(this.reportParams(reportId, lang, reportType)),
      };

      userService.downloadFile(file);
    },
  },
};
</script>
