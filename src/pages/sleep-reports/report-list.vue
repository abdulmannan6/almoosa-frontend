<template>
  <div
    class="radiology-report-doctors-container page-body-container standard-width"
  >
    <back-navigation
      :title="$t('sleepDisorderReport.title')"
      :backLink="'Sleep Report Doctors'"
    />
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
    <b-card header-tag="div" no-body class="ash-card simple transparent">
      <b-card-body class="py-0 px-3 mt-4">
        <div class="loading no-data" v-if="filteredList == null">
          {{ $t("loading") }}
        </div>
        <div class="no-data" v-else-if="!filteredList.length">
          {{ $t("noData") }}
        </div>
        <div class="appointment-list" v-else>
          <div
            class="appointment-list-item"
            v-for="(report, index) in filteredList"
            :key="'upcoming-appointment-id' + index + report.id"
            @click="viewDetails(report)"
          >
            <div
              class="appointment-card"
              :class="getStatusClass(report.result)"
            >
              <div class="doctor-avatar transparent">
                <lab-bg-svg />
              </div>
              <div class="appointment-details">
                <div class="doctor-name">
                  {{ report.test_name }}
                </div>
                <div class="appointment-status">
                  {{ $t("reportId") }}
                  {{ report.report_id }}
                </div>
                <div class="doctor-speciality text-muted">
                  {{ getLongDateAndTimeFromDate(report.report_date, true) }}
                  <!-- {{ report[getLocaleKey("result")] }} -->
                </div>
              </div>
              <div
                class="report-action-buttons"
                v-if="showActionButtons && report.report_id"
              >
                <!-- <button
                  v-if="report.report_id"
                  class="btn btn-conditional start-call-button"
                  @click.stop="viewReport(report)"
                >
                  {{ $t("viewReport") }}
                </button> -->
                <div
                  class="view-report"
                  @click.stop="viewReport(report)"
                  v-if="report.report_id"
                >
                  <img src="../../assets/images/stats.svg" alt="stats-img" />
                </div>
                <div
                  class="download-report"
                  @click.stop="downloadReport(report)"
                  v-if="report.report_id"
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
      reports: null,
      filteredList: null,
      searchReportQuery: "",
      showActionButtons: true,
    };
  },
  mounted() {
    this.initializeData();
  },
  computed: {
    ...mapGetters("sleepReport", ["getSelectedSleepReportSession"]),
  },
  watch: {
    searchReportQuery(val) {
      this.filteredList = [
        ...this.reports.filter((x) =>
          x.report_id.toString().toLowerCase().includes(val.toLowerCase())
        ),
      ];
    },
  },
  methods: {
    ...mapActions("sleepReport", ["setSelectedSleepReport"]),
    initializeData() {
      if (!this.getSelectedSleepReportSession) {
        this.navigateTo("Sleep Report Doctors");
        return;
      }
      reportService
        .getReportsWithAppointments(
          this.getSelectedSleepReportSession.id,
          "sleepdisorder"
        )
        .then(
          (response) => {
            if (response.data.status) {
              // let data = response.data.data.items.filter(
              //   (x) => x.type.toLowerCase() === "radiology"
              // );
              let data = response.data.data.items;

              this.reports = [...data];
              this.filteredList = [...data];
            } else {
              this.reports = [];
              this.filteredList = [];
              this.failureToast(response.data.messsage);
            }
          },
          (error) => {
            this.reports = [];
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
    viewDetails(report) {
      this.setSelectedSleepReport(report);
      // this.navigateTo("Sleep Report Details");
    },
    // viewReport(report) {
    //   window.open(report.report_url, "_blank");
    // },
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
    viewReport(report) {
      const lang = this.$i18n.locale;
      const reportId = report.report_id;
      const reportType = "sleepdisorder"; // fixed type

      const url = this.reportUrl(this.reportParams(reportId, lang, reportType));
      window.open(url, "_blank");
    },
    downloadReport(report) {
      const lang = this.$i18n.locale;
      const reportType = "sleepdisorder";
      const reportId = report.report_id;

      let file = {
        name: "Sleep Disorder Report - " + reportId + ".pdf",
        url: this.reportUrl(this.reportParams(reportId, lang, reportType)),
      };

      userService.downloadFile(file);
    },

    getStatusClass(status) {
      const statusCode = status || "";
      if (statusCode.toLowerCase() === "abnormal") {
        return "warning";
      } else if (statusCode.toLowerCase() === "critical") {
        return "danger";
      } else {
        return "success";
      }
    },
  },
};
</script>
