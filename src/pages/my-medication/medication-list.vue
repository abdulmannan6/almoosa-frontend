<template>
  <div class="lab-works-doctors-container page-body-container standard-width">
    <div class="flex-backlink-with-button">
      <back-navigation
        :title="$t('myMedication.medicationList')"
        backLink="My Medication Sessions"
      />
      <div>
        <button
          class="btn btn-secondary text-transform-unset"
          @click="showRequestRefillModal"
        >
          {{ $t("myMedication.requestRefill") }}
        </button>
        <button
          class="btn btn-secondary text-transform-unset"
          @click="showRequestDeliveryModal"
          v-if="
            medicationRequests != null && !getDeliveryRequest.length && false
          "
        >
          {{ $t("myMedication.requestDelivery") }}
        </button>
      </div>
    </div>
    <b-card header-tag="div" no-body class="ash-card transparent mt-0">
      <b-card-body class="mt-5 p-0" style="--numberOfTabs: 2">
        <div
          class="appointment-list"
          :class="{
            noData: !medicationList || !medicationList.length,
          }"
        >
          <div class="loading no-data" v-if="medicationList == null">
            {{ $t("loading") }}
          </div>
          <div class="no-data" v-else-if="!medicationList.length">
            {{ $t("noData") }}
          </div>
          <template v-else>
            <div
              class="appointment-list-item"
              v-for="medication in medicationList"
              :key="'upcoming-appointment-id' + medication.id"
            >
              <div
                class="appointment-card default"
                @click="viewDetails(medication)"
              >
                <div class="doctor-avatar transparent">
                  <pill-bg-svg />
                </div>
                <div class="appointment-details">
                  <div class="doctor-name">
                    {{
                      (medication.title ? medication.title + " " : "") +
                      medication.variation
                    }}
                  </div>
                  <div class="doctor-speciality">
                    {{ medication.description }}
                  </div>
                  <div class="appointment-status">
                    <div class="appointment-time-span">
                      <span>
                        {{ formatDateTime(medication.start_date) }}
                      </span>
                      -
                      <span>
                        {{ formatDateTime(medication.end_date) }}
                      </span>
                    </div>
                  </div>
                  <div class="appointment-status" v-if="false">
                    <div class="appointment-time-span">
                      {{
                        medication.morning_reminder
                          ? removeSecondsFromTimeString(
                              medication.morning_reminder
                            ) + ", "
                          : ""
                      }}
                      {{
                        medication.afternoon_reminder
                          ? removeSecondsFromTimeString(
                              medication.afternoon_reminder
                            ) + ", "
                          : ""
                      }}
                      {{
                        medication.evening_reminder
                          ? removeSecondsFromTimeString(
                              medication.evening_reminder
                            ) + ", "
                          : ""
                      }}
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
import {
  medicationService,
  systemConfigService,
  appointmentService,
} from "../../services";
export default {
  data() {
    return {
      medicationList: null,
      pastMedicationList: null,
      presentMedicationList: null,
      selectedMedication: {
        id: null,
        morning_reminder: null,
        evening_reminder: null,
        afternoon_reminder: null,
      },
      medicationRequests: null,
      refillAllowed: true,
      insuranceObj: {},
      medicationRefillConfig: null,
      allowedTenureInMonth: 0,
      medicationDueDate: null,
      instructions: "",
    };
  },
  mounted() {
    if (!this.getSelectedMedicationSession) {
      this.navigateTo("My Medication Sessions");
      return;
    }

    this.fetchMedications();
    this.fetchMedicationRequest();
    this.fetchMedicationRefillConfig();
    this.fetchMedicalInstructions();
  },
  computed: {
    ...mapGetters("user", ["getUserInfo"]),
    ...mapGetters("myMedication", [
      "getSelectedMedicationSession",
      "getInstruction",
    ]),
    getPendingRequest() {
      return (
        !this.medicationRequests ||
        this.medicationRequests.filter((item) => item.status === "pending")
      );
    },
    getRefillRequest() {
      return (
        !this.medicationRequests ||
        this.medicationRequests.filter(
          (item) => item.status === "pending" && item.is_delivery == false
        )
      );
    },
    getDeliveryRequest() {
      return (
        !this.medicationRequests ||
        this.medicationRequests.filter(
          (item) => item.status === "pending" && item.is_delivery == true
        )
      );
    },
  },
  methods: {
    ...mapActions("myMedication", ["setSelectedMedication", "setInstruction"]),
    fetchMedicationRefillConfig() {
      systemConfigService
        .fetchConfig("?title=MEDICATION_REFILL")
        .then(
          (response) => {
            if (response.data.status) {
              let data = response.data.data.items;
              let config = JSON.parse(data[0].value);
              if (config) {
                this.medicationRefillConfig = config;
                this.allowedTenureInMonth = config.refill_tenure_months || 0;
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
        )
        .finally(() => {
          // this.checkRefillAllowed();
        });
    },
    fetchMedicalInstructions() {
      appointmentService
        .getAppointmentInstructions("?title=MEDICATION_REFILL")
        .then(
          (res) => {
            let response = res.data;
            if (response.status) {
              if (
                response.data &&
                response.data.items &&
                response.data.items.length
              ) {
                this.instructions = response.data.items[0].value;
                this.instructions = JSON.parse(this.instructions);
                this.setInstruction(this.instructions);
                console.log("Ins are", this.instructions);
              }
            } else {
              this.failureToast(response.message);
            }
          },
          (error) => {
            console.error(error);
            if (!this.isAPIAborted(error))
              this.failureToast(
                error.response &&
                  error.response.data &&
                  error.response.data.message
              );
          }
        );
    },
    checkRefillAllowed() {
      let booked_date = new Date(this.getSelectedMedicationSession.booked_date);
      let allowed_date = new Date(
        booked_date.setMonth(booked_date.getMonth() + this.allowedTenureInMonth)
      );
      let current_date = new Date();
      this.refillAllowed = this.getSelectedMedicationSession.booked_date
        ? current_date < allowed_date
        : true;
    },
    handleSlotUpdate(slots) {
      let findIndex = this.medicationList.findIndex(
        (x) => x.id == this.selectedMedication.id
      );
      if (findIndex > -1) {
        this.medicationList[findIndex].morning_reminder =
          slots.morning_reminder;
        this.medicationList[findIndex].afternoon_reminder =
          slots.afternoon_reminder;
        this.medicationList[findIndex].evening_reminder =
          slots.evening_reminder;
      }
    },
    fetchMedications() {
      medicationService
        .getMedications(this.getSelectedMedicationSession.id)
        .then(
          (response) => {
            if (response.data.status) {
              let data = response.data.data.items;
              this.medicationList = [...data];

              let medicationObj = data[0] || {};
              let medicationInsurance = {
                scheme_id: medicationObj.scheme_id || null,
                scheme_name: medicationObj.scheme_name || null,
                insurance_corp_id: medicationObj.insurance_corp_id || null,
                insurance_corp_name: medicationObj.insurance_corp_name || null,
                is_refill_allowed: this.medicationList.some(
                  (item) => item.is_refill_allowed == "YES"
                ),
              };

              this.insuranceObj = { ...medicationInsurance };

              this.filterMedications();
            } else {
              this.medicationList = [];
              this.filterMedications();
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
            this.medicationList = [];
            this.filterMedications();
          }
        );
    },
    fetchMedicationRequest() {
      Promise.all([
        medicationService.getMedicationRequest(
          this.getSelectedMedicationSession.id
        ),
      ])
        .then((res) => {
          let requests = res[0];
          let response = requests.data;
          if (response.status && response.data.items) {
            this.medicationRequests = response.data.items;
          } else {
            this.medicationRequests = [];
            this.failureToast(response.messsage);
          }
        })
        .catch((error) => {
          this.medicationRequests = [];
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        });
    },
    filterMedications() {
      this.presentMedicationList = [];
      this.pastMedicationList = [];
      this.medicationList.forEach((medication) => {
        if (new Date() > new Date(medication.end_date)) {
          this.pastMedicationList.push(medication);
        } else {
          this.presentMedicationList.push(medication);
        }
      });
    },
    viewDetails(medication) {
      this.setSelectedMedication(medication);
      this.navigateTo("My Medication Details");
    },
    showMedicationModal(delivery = false) {
      let payload = {
        medication_id: this.getSelectedMedicationSession.id,
        patient_id: this.getUserInfo.id,
        mrn_number: this.getUserInfo.mrn_number,
        patient_name: this.getFullName(this.getUserInfo),
        patient_name_ar: this.getFullName(this.getUserInfo, null, "_ar"),
        phone_number: this.getUserInfo.phone_number,
        clinic_id:
          this.getSelectedMedicationSession.doctor &&
          this.getSelectedMedicationSession.doctor.speciality_id,
        doctor_id: this.getSelectedMedicationSession.doctor_id,
        doctor_name: this.getFullName(this.getSelectedMedicationSession.doctor),
        doctor_name_ar: this.getFullName(
          this.getSelectedMedicationSession.doctor,
          null,
          "_ar"
        ),
        end_date: this.getSelectedMedicationSession.end_date,
        is_delivery: delivery,
        ...this.insuranceObj,
      };

      if (delivery) {
        payload = {
          ...payload,
          ...this.deliveryDetails,
        };
      }

      medicationService.requestMedication(payload).then(
        (response) => {
          if (response.data.status) {
            this.successIconModal(
              this.$t("myMedication.modal.requestTitle"),
              this.$t("myMedication.modal.requestSuccess"),
              "m-pill"
            ).then(() => {
              this.fetchMedicationRequest();
            });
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
    showRequestRefillModal() {
      let instructionModal = this.getInstruction;
      if (this.getPendingRequest.length) {
        this.failureIconModal(
          this.$t("myMedication.modal.refillRequestPendingTitle"),
          this.$t("myMedication.modal.refillRequestPendingText"),
          "m-info"
        );
        return;
      } else if (this.insuranceObj.is_refill_allowed) {
        let end_date = null;
        this.medicationList.forEach((item) => {
          if (!end_date) end_date = item.end_date;
          let t_medicationDueDate = new Date(this.medicationDueDate);
          let t_end_date = new Date(end_date);
          let t_item_next_req_date = new Date(item.next_req_date);
          let t_item_end_date = new Date(item.end_date);

          if (t_medicationDueDate < t_item_next_req_date) {
            this.medicationDueDate = item.next_req_date;
          }

          if (t_end_date < t_item_end_date) {
            end_date = item.end_date;
          }
        });
        let current_date = new Date();
        let due_date = new Date(this.medicationDueDate);

        if (current_date < due_date) {
          let medication_due_date = new Date(end_date);
          let dueDateMessageTemplate =
            instructionModal[
              this.getLocaleKey("due_date_passed", "", "_ar", "lower")
            ];
          let dueDateMessage = dueDateMessageTemplate.replace(
            "{date}",
            this.getLongDateFromDate(medication_due_date)
          );
          medication_due_date.setDate(medication_due_date.getDate() + 60);
          this.failureIconModal(
            this.$t("myMedication.modal.dueDatePassedTitle"),
            dueDateMessage,
            "m-info",
            this.$t("ok"),
            "break-spaces"
          );
          return;
        } else {
          this.confirmIconModal(
            this.$t("myMedication.modal.confirmRequestTitle"),
            instructionModal[
              this.getLocaleKey("refill_allowed", "", "_ar", "lower")
            ],
            "m-pill",
            this.$t("myMedication.modal.pickupHospital"),
            this.$t("myMedication.modal.deliveryToPatientLocation")
          ).then((res) => {
            if (res.value) {
              this.showMedicationModal(false);
            } else if (res.dismiss === "cancel") {
              this.deliveryRequestModal().then((res) => {
                if (res.value) {
                  this.deliveryDetails = res.value;
                  this.showMedicationModal(true);
                }
              });
            }
          });
        }
      } else {
        this.failureIconModal(
          this.$t("myMedication.modal.refillNotAllowedTitle"),
          instructionModal[
            this.getLocaleKey("refill_not_allowed", "", "_ar", "lower")
          ],
          "m-info"
        );
        return;
      }
    },
    showRequestDeliveryModal() {
      this.successIconModal(
        this.$t("myMedication.modal.requestDeliveryTitle"),
        this.$t("myMedication.modal.requestDeliveryText"),
        "m-pill",
        this.$t("myMedication.modal.requestButton")
      ).then((modalResponse) => {
        if (modalResponse.value) {
          this.showMedicationModal(true);
        }
      });
    },
    deliveryRequestModal() {
      const imagePath = require("../../assets/images/m-pill.svg");

      return this.$swal({
        title: this.$t("myMedication.modal.requestDeliveryTitle"),
        confirmButtonText: this.$t("myMedication.modal.requestButton"),
        confirmButtonColor: "#4466f2",
        imageUrl: imagePath,
        customClass: {
          container: "swal-custom-icon-top-padding",
        },
        html: `
              <div class="delivery-request-form-heading">
              </div>
              <div class="delivery-request-form-item">
                <label for="delivery-request-request-name">${this.$t(
                  "myMedication.modal.patientName"
                )}</label>
                <input id="delivery-request-request-name" class="swal2-input">
              </div>
              <div class="delivery-request-form-item">
                <label for="delivery-request-request-phone">${this.$t(
                  "myMedication.modal.patientPhone"
                )}</label>
                <input id="delivery-request-request-phone" class="swal2-input">
              </div>
              <div class="delivery-request-form-item">
                <label for="delivery-request-request-address">${this.$t(
                  "myMedication.modal.patientAddress"
                )}</label>
                <input id="delivery-request-request-address" class="swal2-input">
              </div>
            `,
        focusConfirm: false,
        preConfirm: () => {
          let name = document.getElementById(
            "delivery-request-request-name"
          ).value;
          let phone = document.getElementById(
            "delivery-request-request-phone"
          ).value;
          let address = document.getElementById(
            "delivery-request-request-address"
          ).value;

          name = name.trim();
          phone = phone.trim();
          address = address.trim();

          if (!name) {
            this.$swal.showValidationMessage(
              this.$t("myMedication.modal.nameIsRequired")
            );
          } else if (!phone) {
            this.$swal.showValidationMessage(
              this.$t("myMedication.modal.phoneIsRequired")
            );
          } else if (!address) {
            this.$swal.showValidationMessage(
              this.$t("myMedication.modal.addressIsRequired")
            );
          }

          return {
            delivery_name: document.getElementById(
              "delivery-request-request-name"
            ).value,
            delivery_phone: document.getElementById(
              "delivery-request-request-phone"
            ).value,
            delivery_address: document.getElementById(
              "delivery-request-request-address"
            ).value,
          };
        },
      });
    },
  },
};
</script>

<style scoped>
.appointment-time-span span {
  white-space: nowrap;
}
.flex-backlink-with-button {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
}
</style>
