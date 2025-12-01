<template>
  <div class="timeline-details-container page-body-container standard-width">
    <back-navigation
      :title="$t('myTimeline.details')"
      :backLink="'My Timeline List'"
    />
    <div class="row">
      <div class="col-lg-6">
        <div
          class="accordion mt-4"
          role="tablist"
          v-if="getSelectedTimeline || sections"
        >
          <b-card no-body class="transparent mb-2" v-if="getSelectedTimeline">
            <b-card-header header-tag="header" class="p-1" role="tab">
              <b-button block variant="primary">
                <div>
                  <img src="../../assets/images/heart-beat.svg" alt="heart" />
                  {{ $t("appointmentDetail.medicalType") }}:
                  {{ getSelectedTimeline[getLocaleKey("department")] }}
                </div>
                <div class="info">
                  <img src="../../assets/images/hashtag.svg" alt="heart" />
                  {{ $t("appointmentDetail.token") }}:
                  {{ getSelectedTimeline.visit_no }}
                </div>
              </b-button>
            </b-card-header>
          </b-card>
          <template v-if="sections">
            <b-card
              no-body
              class="transparent mb-2"
              v-for="(section, index) in sections"
              :key="'section-' + index"
            >
              <b-card-header
                header-tag="header"
                class="p-1 accordion-tab"
                role="tab"
              >
                <b-button block v-b-toggle="'accordion-' + index">
                  {{ section.title || "N/A" }}
                  <div class="icon"></div>
                </b-button>
              </b-card-header>
              <b-collapse
                :id="'accordion-' + index"
                accordion="my-accordion"
                role="tabpanel"
              >
                <b-card-body>
                  <template v-if="section.value.length">
                    <b-card-text
                      v-for="(subSections, sindex) in section.value"
                      :key="'sub-' + sindex"
                    >
                      <div
                        v-for="(subSection, index) in subSections"
                        :key="'value-' + index + subSection"
                      >
                        <div class="heading">{{ subSection.key }}</div>
                        <div class="description">
                          {{
                            subSection.key &&
                            subSection.key.toLowerCase().includes("date")
                              ? getLongDateAndTimeFromDate(subSection.value)
                              : subSection.value
                          }}
                        </div>
                      </div>
                    </b-card-text>
                  </template>
                  <template v-else>
                    <b-card-text>
                      <div class="description">
                        {{ $t("noData") }}
                      </div>
                    </b-card-text>
                  </template>
                </b-card-body>
              </b-collapse>
            </b-card>
            <b-card
              no-body
              class="transparent mb-2"
              v-if="
                sections &&
                sections.length &&
                getSelectedTimeline.episode_status == 'IP' &&
                this.dischargeSummaryAvailable
              "
            >
              <b-card-header
                header-tag="header"
                class="p-1 accordion-tab"
                role="tab"
              >
                <a block v-b-toggle="'accordion-9999'" class="btn">
                  {{ $t("myTimeline.dischargeSummary") }}
                  <div>
                    <img
                      @click="viewReport('discharge-summary')"
                      src="../../assets/images/stats.svg"
                      alt=""
                      class="icon-image sm"
                    />
                    <img
                      @click="downloadReport('discharge-summary')"
                      src="../../assets/images/download.svg"
                      alt=""
                      class="icon-image sm"
                    />
                  </div>
                </a>
              </b-card-header>
            </b-card>
            <b-card
              no-body
              class="transparent mb-2"
              v-if="sections && sections.length && this.escortFormAvailable"
            >
              <b-card-header
                header-tag="header"
                class="p-1 accordion-tab"
                role="tab"
              >
                <a block v-b-toggle="'accordion-9999'" class="btn">
                  {{ $t("myTimeline.escortForm") }}
                  <div>
                    <img
                      @click="viewReport('escort')"
                      src="../../assets/images/stats.svg"
                      alt=""
                      class="icon-image sm"
                    />
                    <img
                      @click="downloadReport('escort')"
                      src="../../assets/images/download.svg"
                      alt=""
                      class="icon-image sm"
                    />
                  </div>
                </a>
              </b-card-header>
            </b-card>

            <b-card
              no-body
              class="transparent mb-2"
              v-if="
                sections &&
                sections.length &&
                this.dischargeInstructionAvailable
              "
            >
              <b-card-header
                header-tag="header"
                class="p-1 accordion-tab"
                role="tab"
              >
                <a block v-b-toggle="'accordion-9999'" class="btn">
                  {{ $t("myTimeline.dischargeInstruction") }}
                  <div>
                    <img
                      @click="viewReport('discharge-instruction')"
                      src="../../assets/images/stats.svg"
                      alt=""
                      class="icon-image sm"
                    />
                    <img
                      @click="downloadReport('discharge-instruction')"
                      src="../../assets/images/download.svg"
                      alt=""
                      class="icon-image sm"
                    />
                  </div>
                </a>
              </b-card-header>
            </b-card>

            <b-card
              no-body
              class="transparent mb-2"
              v-if="
                sections && sections.length && this.patientEducationAvailable
              "
            >
              <b-card-header
                header-tag="header"
                class="p-1 accordion-tab"
                role="tab"
              >
                <a block v-b-toggle="'accordion-9999'" class="btn">
                  {{ $t("myTimeline.patientEducation") }}
                  <div>
                    <img
                      @click="viewReport('patient-education')"
                      src="../../assets/images/stats.svg"
                      alt=""
                      class="icon-image sm"
                    />
                    <img
                      @click="downloadReport('patient-education')"
                      src="../../assets/images/download.svg"
                      alt=""
                      class="icon-image sm"
                    />
                  </div>
                </a>
              </b-card-header>
            </b-card>
            <b-card
              no-body
              class="transparent mb-2"
              v-if="
                sections &&
                sections.length &&
                this.attendanceCorrectionAvailable
              "
            >
              <b-card-header
                header-tag="header"
                class="p-1 accordion-tab"
                role="tab"
              >
                <a block v-b-toggle="'accordion-9999'" class="btn">
                  {{ $t("myTimeline.attendanceCorrectionAvailable") }}
                  <div>
                    <img
                      @click="viewAttendanceReport()"
                      src="../../assets/images/stats.svg"
                      alt=""
                      class="icon-image sm"
                    />
                    <!-- <img
                      @click="downloadReport()"
                      src="../../assets/images/download.svg"
                      alt=""
                      class="icon-image sm"
                    /> -->
                  </div>
                </a>
              </b-card-header>
            </b-card>
            <b-card v-if="hasInvoice" no-body class="transparent mb-2">
              <b-card-header
                header-tag="header"
                class="p-1 accordion-tab"
                role="tab"
              >
                <a block class="btn btn-primary" @click="openInvoice()">
                  {{ $t("myTimeline.myInvoice") }}
                  <div>
                    <img
                      src="../../assets/images/active-problems.svg"
                      alt=""
                      class="icon-image sm"
                    />
                  </div>
                </a>
              </b-card-header>
            </b-card>
          </template>
        </div>
        <div v-else class="no-data mt-5">
          {{ $t("noData") }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import { medicalReportsService, timelineService } from "../../services";
export default {
  data() {
    return {
      timelineDetails: null,
      parsedDetails: null,
      sections: null,
      dischargeSummaryAvailable: false,
      escortFormAvailable: false,
      dischargeInstructionAvailable: false,
      patientEducationAvailable: false,
      attendanceCorrectionAvailable: false,
      invoiceUrl: null,
      hasInvoice: false,
    };
  },
  computed: {
    ...mapGetters("myTimeline", ["getSelectedTimeline"]),
    ...mapGetters("user", ["getUserInfo"]),
  },
  mounted() {
    if (!this.getSelectedTimeline) {
      this.navigateTo("My Timeline List");
      return;
    }
    this.fetchTimelineDetails();
    if (this.getSelectedTimeline.episode_status == "IP") {
      this.checkDischargeSummary();
    }
    this.checkEscortForm();
    this.checkDischargeInstruction();
    this.checkPatientEducation();
    this.checkInvoiceUrl();
    // this.checkAttendanceCorrectionAvailability();
  },
  methods: {
    checkDischargeSummary() {
      medicalReportsService
        .checkDischargeSummaryAvailability(
          `?${this.reportQueryParams(
            this.getSelectedTimeline,
            "discharge-summary"
          )}`
        )
        .then(
          (response) => {
            if (response.data.status) {
              this.dischargeSummaryAvailable = true;
            } else {
              this.dischargeSummaryAvailable = false;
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
    checkEscortForm() {
      medicalReportsService
        .checkEscortFormAvailability(
          `?${this.reportQueryParams(this.getSelectedTimeline, "escort")}`
        )
        .then(
          (response) => {
            if (response.data.status) {
              this.escortFormAvailable = true;
            } else {
              this.escortFormAvailable = false;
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
    checkDischargeInstruction() {
      medicalReportsService
        .checkDischargeInstructionAvailability(
          `?${this.reportQueryParams(
            this.getSelectedTimeline,
            "discharge-instruction"
          )}`
        )
        .then(
          (response) => {
            if (response.data.status) {
              this.dischargeInstructionAvailable = true;
            } else {
              this.dischargeInstructionAvailable = false;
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
    checkPatientEducation() {
      medicalReportsService
        .checkPatientEducationAvailability(
          `?${this.reportQueryParams(
            this.getSelectedTimeline,
            "patient-education"
          )}`
        )
        .then(
          (response) => {
            if (response.data.status) {
              this.patientEducationAvailable = true;
            } else {
              this.patientEducationAvailable = false;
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
    checkAttendanceCorrectionAvailability() {
      const query = `?visit_no=${this.getSelectedTimeline.visit_no}`;
      medicalReportsService.checkAttendanceCorrectionAvailability(query).then(
        (response) => {
          if (response.data.status) {
            this.attendanceCorrectionAvailable = true;
          } else {
            this.attendanceCorrectionAvailable = false;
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
    showModal() {
      this.failureIconModal(
        this.$t("myTimeline.dischargeSummaryNATitle"),
        this.$t("myTimeline.dischargeSummaryNAText"),
        "m-info"
      );
    },
    checkInvoiceUrl() {
      const id = this.getSelectedTimeline.id;
      if (!id) return;

      timelineService.getInvoiceUrl(id).then(
        (response) => {
          if (response.data.status) {
            const items = response.data.data.items;
            if (items && items.length && items[0].invoice_url) {
              this.invoiceUrl = items[0].invoice_url;
              this.hasInvoice = true; // show button only if URL exists
            } else {
              this.hasInvoice = false;
            }
          } else {
            this.hasInvoice = false;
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
    openInvoice() {
      if (this.invoiceUrl) {
        console.log("Opening Invoice URL:", this.invoiceUrl);
        window.open(this.invoiceUrl, "_blank");
      } else {
        this.failureToast(this.$t("noData"));
      }
    },
    fetchTimelineDetails() {
      timelineService
        .fetchTimelineDetails(
          this.getUserInfo.mrn_number,
          this.getSelectedTimeline.id
        )
        .then(
          (response) => {
            if (response.data.status) {
              let data = response.data.data.items;
              this.timelineDetails = data;
              if (data) {
                let sections = [];
                let excludeKeys = ["value", "treatment plan"];
                let parseHeading = (heading) => {
                  let parsed = heading || "";
                  parsed = heading.replaceAll("_", " ");

                  if (excludeKeys.includes(parsed.toLowerCase())) {
                    parsed = "";
                  }

                  return parsed;
                };
                data.forEach((item) => {
                  let section = {
                    title: item.title,
                    title_ar: item.title_ar,
                    value: [],
                  };
                  if (item.data.length) {
                    let sectionDataItemKeys = Object.keys(item.data[0]);
                    item.data.forEach((dataItem) => {
                      let subSection = [];
                      sectionDataItemKeys.forEach((key) => {
                        subSection.push({
                          key: parseHeading(key),
                          value: dataItem[key],
                        });
                      });
                      section.value.push(subSection);
                    });
                  }
                  sections.push(section);
                });
                this.sections = sections;
              }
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
    reportQueryParams(timeline, reportType) {
      return `visit_no=${timeline.visit_no}&reportName=${timeline.episode_status}_${timeline.visit_no}_${reportType}`;
    },
    downloadReport(reportType) {
      const url = this.reportUrl(
        reportType,
        this.reportQueryParams(this.getSelectedTimeline, reportType)
      );
      window.open(url, "_self");
    },
    viewReport(reportType) {
      const url = this.reportUrl(
        reportType,
        this.reportQueryParams(this.getSelectedTimeline, reportType),
        "pdf"
      );

      window.open(url, "_blank");
    },
    viewAttendanceReport() {
      const reportId = this.getSelectedTimeline.visit_no;

      const url = `${process.env.VUE_APP_SERVER}api/v1/medical-reports/pdf/fetch/attendance-correction?report_id=${reportId}`;
      window.open(url, "_blank");
    },
  },
};
</script>

<style lang="scss" scoped>
.accordion {
  .card {
    &:has(.not-collapsed) {
      .accordion-tab {
        .btn {
          background-color: var(--theme-secondary) !important;
          border-color: var(--theme-secondary) !important;
          color: var(--theme-tertiary);
          font-family: "DiodrumArabicSemiBold";
          .icon {
            transform: rotateZ(90deg);
          }
        }
      }
    }
    .card-header {
      .btn {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem;
        gap: 1rem;
        border-radius: 12px;
        font-family: "DiodrumArabicSemiBold";
        cursor: default;
        > div {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
      }
    }
    .accordion-tab {
      border-bottom: none;
      .btn {
        background-color: var(--theme-tertiary) !important;
        border-color: var(--theme-tertiary) !important;
        color: var(--theme-secondary);
        &.btn-primary {
          background-color: var(--theme-default) !important;
          border-color: var(--theme-default) !important;
          color: var(--white);
        }
        font-family: "DiodrumArabicMedium";
        cursor: pointer;
        .icon {
          &::before {
            content: "\F054";
          }
          transition: 0.2s transform;
          display: inline-block;
          font: normal normal normal 14px/1 FontAwesome;
          font-size: 0.75em;
          text-rendering: auto;
          -webkit-font-smoothing: antialiased;
        }
      }
    }
    .card-body {
      padding-block: 1rem;
      padding-inline: 1rem;
      .card-text {
        .heading {
          font-size: 1rem;
          color: var(--theme-default);
        }
        .description {
          font-size: 1rem;
          color: black;
          line-height: 1.2em;
          margin-bottom: 0.5em;
        }
      }
    }
  }
}
</style>
