<template>
  <div
    class="radiology-report-doctors-container page-body-container standard-width"
  >
    <back-navigation :title="$t('eegReport.title')" :backLink="backLink" />
    <div class="search-box top-padding">
      <div class="search-icon">
        <i class="fa fa-search" aria-hidden="true"></i>
      </div>
      <div class="search-input">
        <b-form-input
          :placeholder="$t('radiologyReport.search')"
          id="type-search"
          type="search"
          v-model="searchReportQuery"
        ></b-form-input>
      </div>
    </div>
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
            !filteredList || !filteredList.length,
          }"
        >
          <div class="loading no-data" v-if="filteredList == null">
            {{ $t("loading") }}
          </div>
          <div class="no-data" v-else-if="!filteredList.length">
            {{ $t("noEegReports") }}
          </div>
          <template v-else>
            <div
              class="appointment-list-item"
              v-for="(appointment, index) in filteredList"
              :key="'upcoming-appointment-id' + index + appointment.id"
            >
              <div class="appointment-time">
                <div class="appointment-time-day">
                  {{ getDate(appointment.report_date) }}
                </div>
                <div class="appointment-time-day">
                  {{ getYear(appointment.report_date) }}
                </div>
                <div class="appointment-time-time">
                  {{
                    appointment.report_date
                      ? getTimeFromDate(appointment.report_date, true)
                      : ""
                  }}
                </div>
              </div>
              <div class="appointment-card default">
                <div class="doctor-avatar">
                  <template v-if="appointment.doctor">
                    <img :src="getImageUrl(appointment.doctor.photo)" alt="" />
                  </template>
                  <template v-else>
                    <eeg-svg class="eeg-custom" />
                  </template>
                </div>
                <div class="appointment-details">
                  <div class="doctor-name">
                    <!-- {{ parseAppointmentSpeciality(appointment) }} -->
                    {{
                      getTimeWithSecondsFromDate(appointment.report_date, true)
                    }}
                  </div>
                  <div class="appointment-status">
                    {{ $t("reportId") }}
                    {{ appointment.report_id }}
                    <!-- {{ appointment[getLocaleKey("visit_type")] }} -->
                  </div>
                  <div class="doctor-speciality">
                    <!-- {{ getTimeFromDate(appointment.report_date, true) }}
                    {{ getDate(appointment.report_date) }} - -->
                    <!-- {{ getFullName(appointment.doctor) }} -->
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
      searchReportQuery: "",
      filteredList: null,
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
  watch: {
    searchReportQuery(val) {
      this.filteredList = [
        ...this.reportAppointments.filter((x) =>
          x.report_id.toString().toLowerCase().includes(val.toLowerCase())
        ),
      ];
    },
  },
  methods: {
    ...mapActions("eegReport", ["setSelectedEegReportSession"]),
    fetchAppointments() {
      reportService
        .getAppointmentsWithReports(this.getUserInfo.mrn_number, "eeg")
        .then(
          (response) => {
            if (response.data.status) {
              let data = response.data.data.items;
              this.reportAppointments = [...data];
              this.filteredDoctors = [...data];
              this.filteredList = [...data];
            } else {
              this.reportAppointments = [];
              this.filteredDoctors = [];
              this.filteredList = [];
              this.failureToast(response.data.messsage);
            }
          },
          (error) => {
            this.reportAppointments = [];
            this.filteredDoctors = [];
            this.filteredList = [];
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
      this.setSelectedEegReportSession(appointment);
      this.navigateTo("Eeg Reports");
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
      const reportType = "eeg"; // since this is ecg report

      const url = this.reportUrl(this.reportParams(reportId, lang, reportType));
      window.open(url, "_blank");
    },
    downloadReport(appointment) {
      const lang = this.$i18n.locale;
      const reportType = "eeg";
      const reportId = appointment.report_id;

      let file = {
        name: "EEG Report - " + reportId + ".pdf",
        url: this.reportUrl(this.reportParams(reportId, lang, reportType)),
      };

      userService.downloadFile(file);
    },
  },
};
</script>
<style lang="scss" scoped>
.eeg-custom {
  border-radius: 0% !important;
  padding: 0.625rem;
}
</style>
