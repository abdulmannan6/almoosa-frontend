<template>
  <div
    class="radiology-report-doctors-container page-body-container standard-width"
  >
    <back-navigation
      :title="$t('cathlabReport.title')"
      :backLink="'Cathlab Report Doctors'"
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

                <div class="appointment-status text-muted">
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
                <!-- <button
                  v-if="report.report_id"
                  class="btn btn-conditional start-call-button"
                  @click.stop="viewReport(report)"
                >
                  {{ $t("viewReport") }}
                </button> -->
                <div class="view-report" @click.stop="viewReport(report)">
                  <img
                    src="../../assets/images/external_circle.svg"
                    alt="stats-img"
                  />
                </div>
                <!-- <div
                  class="download-report"
                  @click.stop="downloadReport(report)"
                  v-if="report.report_id"
                >
                  <img
                    src="../../assets/images/download.svg"
                    alt="download-img"
                  />
                </div> -->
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
    ...mapGetters("cathlabReport", ["getSelectedCathlabReportSession"]),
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
    ...mapActions("cathlabReport", ["setSelectedCathlabReport"]),
    initializeData() {
      if (!this.getSelectedCathlabReportSession) {
        this.navigateTo("Cathlab Report Doctors");
        return;
      }
      reportService
        .getReportsWithAppointments(
          this.getSelectedCathlabReportSession.id,
          "cath"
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
      this.setSelectedCathlabReport(report);
      // this.navigateTo("Cathlab Report Details");
    },
    // viewReport(report) {
    //   window.open(report.report_url, "_blank");
    // },
    viewReport(report) {
      const lang = this.$i18n.locale;
      const reportNumber = report.report_id;
      const reportType = "cath";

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
      console.log("downloading");
      const reportNumber = report.report_id;
      const reportType = "cath";

      reportService
        .getrenderNewReport(reportNumber, reportType)
        .then((response) => {
          if (response.data.status) {
            let data = response.data.data;
            let reportUrl = data.report_url;
            let file = {
              name: "Cathlab Report - " + report.report_id + ".pdf",
              url: reportUrl,
            };
            console.log(file);
            userService.downloadFile(file);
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
    // downloadReport(report) {
    //   let file = {
    //     name: report.report_file.filename,
    //     url: report.report_url,
    //   };
    //   userService.downloadFile(file);
    // },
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
