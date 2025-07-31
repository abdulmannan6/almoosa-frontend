<template>
  <div class="lab-works-doctors-container page-body-container standard-width">
    <back-navigation
      :title="$t('labWorks.reports')"
      :backLink="'Lab Work Doctors'"
    />
    <div class="search-box top-padding">
      <div class="search-icon">
        <i class="fa fa-search" aria-hidden="true"></i>
      </div>
      <div class="search-input">
        <b-form-input
          :placeholder="$t('labWorks.search')"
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
          {{ $t(searchReportQuery ? "noRecord" : "noData") }}
        </div>
        <div class="appointment-list" v-else>
          <div
            class="appointment-list-item"
            v-for="(report, index) in filteredList"
            :key="'upcoming-appointment-id' + index + report.id"
          >
            <div
              class="appointment-card"
              :class="getStatusClass(report.result)"
            >
              <!-- <div class="doctor-avatar transparent">
                <lab-bg-svg />
              </div> -->
              <div class="appointment-details">
                <div class="doctor-name">
                  <!-- {{ report.test_name }} -->
                  {{
                    report.test_name ||
                    $t("labWorks.reports") + " - " + report.report_id
                  }}
                </div>
                <div class="appointment-status">
                  <template v-if="report.type === 'bill'">
                    {{ $t("invoiceNumber") }}
                    {{ report.report_id }}
                  </template>
                  <template v-else>
                    {{ $t("reportId") }}
                    {{ report.report_id }}
                  </template>
                </div>
                <div class="doctor-speciality text-muted">
                  <!-- {{ getLongDateAndTimeFromDate(report.dated, true) }} -->
                  {{ getLongDateAndTimeFromDate(report.bill_date, true) }}
                </div>
                <!-- <div class="doctor-speciality text-muted">
                  {{ $t("range") + ": " + (report.normal_range || "N/A") }}
                </div> -->
                <div class="appointment-status">
                  {{
                    (report[getLocaleKey("result")] || "") +
                    (report.report_result && report[getLocaleKey("result")]
                      ? " - "
                      : "") +
                    (report.report_result || "")
                  }}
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
    ...mapGetters("labwork", ["getSelectedLabWork"]),
  },
  watch: {
    searchReportQuery(val) {
      this.filteredList = [
        ...this.reports.filter((x) =>
          x.report_id.toLowerCase().includes(val.toLowerCase().trim())
        ),
      ];
    },
  },
  methods: {
    ...mapActions("labwork", ["setSelectedLabWorkReport"]),
    viewDetails(report) {
      this.setSelectedLabWorkReport(report);
      this.navigateTo("Lab Work Report Details");
    },
    initializeData() {
      if (!this.getSelectedLabWork) {
        this.navigateTo("Lab Work Doctors");
        return;
      }
      reportService
        .getReportsWithLabAppointments(
          this.getSelectedLabWork.bill_number,
          "lab-reports"
        )
        .then(
          (response) => {
            if (response.data.status) {
              // let data = response.data.data.items.filter(
              //   (x) => x.type.toLowerCase() === "lab"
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
    reportParams(reportId, lang, reportType) {
      return {
        report_id: reportId,
        type: reportType,
        lang: lang,
      };
    },

    reportUrl(params) {
      const baseUrl = process.env.VUE_APP_SERVER;
      return `${baseUrl}api/v1/medical-reports/pdf/${params.lang}/lab-report?report_id=${params.report_id}&type=${params.type}`;
    },

    viewReport(report) {
      const lang = this.$i18n.locale;
      const reportId = report.report_id;
      const reportType = report.type;

      const url = this.reportUrl(this.reportParams(reportId, lang, reportType));
      window.open(url, "_blank");
    },
    downloadReport(report) {
      const lang = this.$i18n.locale;
      let file = {
        name: "Lab Report - " + report.report_id + ".pdf",
        url: this.reportUrl(
          this.reportParams(report.report_id, lang, report.type)
        ),
      };
      userService.downloadFile(file);
    },
  },
};
</script>
