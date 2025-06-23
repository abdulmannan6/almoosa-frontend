<template>
  <div
    class="radiology-report-doctors-container page-body-container standard-width"
  >
    <back-navigation
      :title="$t('radiologyReport.title')"
      :backLink="'Radiology Report Doctors'"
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
              :class="getStatusClass(report.bill_number)"
            >
              <div class="doctor-avatar transparent">
                <lab-bg-svg />
              </div>
              <div class="appointment-details">
                <div class="doctor-name">
                  {{ report.report_title }}
                </div>

                <div class="appointment-status">
                  <!-- {{ report[getLocaleKey("result")] }} -->
                  {{ $t("invoiceNumber") }}
                  {{ report.bill_number }}
                </div>
                <div class="doctor-speciality text-muted">
                  {{ getLongDateAndTimeFromDate(report.bill_date, true) }}
                </div>
              </div>
              <div
                class="report-action-buttons"
                v-if="showActionButtons && report.bill_number"
              >
                <!-- <button
                  v-if="report.bill_number"
                  class="btn btn-conditional start-call-button"
                  @click.stop="viewReport(report)"
                >
                  {{ $t("viewReport") }}
                </button> -->
                <div class="view-report" @click.stop="viewExternalReport(report)">
                  <img
                    src="../../assets/images/external_circle.svg"
                    alt="stats-img"
                  />
                </div>
                <div
                  class="view-report"
                  @click.stop="viewReport(report)"
                  v-if="report.bill_number"
                >
                  <img src="../../assets/images/stats.svg" alt="stats-img" />
                </div>
                <div
                  class="download-report"
                  @click.stop="downloadReport(report)"
                  v-if="report.bill_number"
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
    ...mapGetters("radiologyReport", ["getSelectedRadiologyReportSession"]),
  },
  watch: {
    searchReportQuery(val) {
      this.filteredList = [
        ...this.reports.filter((x) =>
          x.bill_number.toLowerCase().includes(val.toLowerCase())
        ),
      ];
    },
  },
  methods: {
    ...mapActions("radiologyReport", ["setSelectedRadiologyReport"]),
    initializeData() {
      if (!this.getSelectedRadiologyReportSession) {
        this.navigateTo("Radiology Report Doctors");
        return;
      }
      reportService
        .getReportsWithAppointments(
          this.getSelectedRadiologyReportSession.id,
          "rad"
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
      this.setSelectedRadiologyReport(report);
      // this.navigateTo("Radiology Report Details");
    },
    // viewReport(report) {
    //   window.open(report.report_url, "_blank");
    // },
    reportParams(billNumber, lang, reportType) {
      return {
        bill_number: billNumber,
        type: reportType,
        lang: lang,
      };
    },

    reportUrl(params) {
      const baseUrl = process.env.VUE_APP_SERVER;
      return `${baseUrl}api/v1/medical-reports/pdf/${params.lang}/${params.type}?bill_number=${params.bill_number}`;
    },

    viewReport(report) {
      const lang = this.$i18n.locale;
      const billNumber = report.bill_number;
      const reportType = "rad-report"; // Since you are using rad-report here

      const url = this.reportUrl(
        this.reportParams(billNumber, lang, reportType)
      );
      window.open(url, "_blank");
    },

    viewExternalReport(report) {
      const lang = this.$i18n.locale;
      const reportNumber = report.bill_number;
      const reportType = "rad";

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

    downloadReport(report) {
      const lang = this.$i18n.locale;
      const billNumber = report.bill_number;
      const reportType = "rad-report";

      let file = {
        name: "Radiology Report - " + billNumber + ".pdf",
        url: this.reportUrl(this.reportParams(billNumber, lang, reportType)),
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
