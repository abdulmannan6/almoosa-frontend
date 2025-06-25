<template>
  <div
    class="radiology-report-doctors-container page-body-container standard-width"
  >
    <back-navigation
      :title="$t('echocardiogramReport.title')"
      :backLink="'Echocardiogram Report Doctors'"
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
                  {{ getLongDateAndTimeFromDate(report.booked_date, true) }}
                </div>
                <div class="appointment-status">
                  <!-- {{ report[getLocaleKey("result")] }} -->
                  <!-- {{ report.cpt_code }} -->
                </div>
              </div>
              <div
                class="report-action-buttons"
                v-if="showActionButtons && report.report_id"
              >
                <div
                  class="view-report"
                  @click.stop="viewExternalReport(report)"
                >
                  <img
                    src="../../assets/images/external_circle.svg"
                    alt="stats-img"
                  />
                </div>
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
    ...mapGetters("echocardiogramReport", [
      "getSelectedEchocardiogramReportSession",
    ]),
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
    ...mapActions("echocardiogramReport", ["setSelectedEchocardiogramReport"]),
    initializeData() {
      if (!this.getSelectedEchocardiogramReportSession) {
        this.navigateTo("Echocardiogram Report Doctors");
        return;
      }
      reportService
        .getReportsWithAppointments(
          this.getSelectedEchocardiogramReportSession.id,
          "echo"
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
      this.setSelectedEchocardiogramReport(report);
      // this.navigateTo("Echocardiogram Report Details");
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
    viewExternalReport(report) {
      const lang = this.$i18n.locale;
      const reportNumber = report.report_id;
      const reportType = "echo";

      reportService
        .getrenderNewReport(reportNumber, reportType)
        .then((response) => {
          if (response.data.status) {
            let data = response.data.data;
            let reportUrl = data.report_url;
            window.open(reportUrl, "_blank");
          } else {
            this.failureToast(response.data.message);
          }
        })
        .catch((error) => {
          if (!this.isAPIAborted(error)) {
            this.failureToast(error.response.data.message);
          }
        });
    },
    viewReport(report) {
      const lang = this.$i18n.locale;
      const reportId = report.report_id;
      const reportType = "echo";

      const url = this.reportUrl(this.reportParams(reportId, lang, reportType));
      console.log("Report URL:", url);
      window.open(url, "_blank");
    },
    downloadReport(report) {
      const lang = this.$i18n.locale;
      const reportId = report.report_id;
      const reportType = "echo";

      let file = {
        name: "Echocardiogram Report - " + reportId + ".pdf",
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
