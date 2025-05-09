<template>
  <b-modal
    ref="checkinAppointmentModal"
    id="checkinAppointmentCustomModal"
    centered
    hide-header
    hide-footer
    no-fade
    body-class="transparent"
    @close="$emit('close')"
  >
    <div
      class="swal2-container swal2-center swal-custom-icon-top-padding swal2-shown custom-swal2"
      style="overflow-y: auto"
    >
      <div
        aria-labelledby="swal2-title"
        aria-describedby="swal2-content"
        class="swal2-popup swal2-modal swal2-show"
        tabindex="-1"
        role="dialog"
        aria-live="assertive"
        aria-modal="true"
        style="display: flex"
      >
        <div class="swal2-header">
          <img
            class="swal2-image"
            src="../../assets/images/m-check.svg"
            alt=""
            style="display: flex"
          />
          <h2 class="swal2-title" id="swal2-title" style="display: flex"></h2>
        </div>
        <div>
          <div class="heading text-center">
            {{ $t("queueSystem.appointmentDetails") }}
          </div>


          <div class="status-container mt-3" v-if="status">
            <div class="status-data w-100">
              <h6 class="sub-heading">
                <strong>
                  {{ $t("queueSystem.patientName") }}
                </strong>
                {{ getFullName(this.getUserInfo) }}
              </h6>
              <h6 class="sub-heading">
                <strong>
                  {{ $t("queueSystem.doctorName") }}
                </strong>
                  {{ getFullName(appointment.doctor) }}
              </h6>
              <h6 class="sub-heading">
                <strong>
                  {{ $t("queueSystem.mrnNo") }}
                </strong>
                {{ appointment.mrn_number }}
              </h6>
              <h6 class="sub-heading">
                <strong>
                  {{ $t("queueSystem.billNo") }}
                </strong>
                {{ status.billNo }}
              </h6>
              <h6 class="sub-heading">
                <strong>
                  {{ $t("queueSystem.date&Time") }}
                </strong>
                {{ status.allocationDate }}
              </h6>
            </div>
          </div>
          <div class="text-center" v-else>
            <p>{{ $t("noData") }}</p>
          </div>
        </div>
        <div class="swal2-actions">
          <button
            type="button"
            class="swal2-cancel swal2-styled"
            aria-label=""
            @click="closeModal"
          >
            {{ $t("close") }}
          </button>
        </div>
      </div>
    </div>
  </b-modal>
</template>

<script>
import { mapActions, mapGetters } from "vuex";

export default {
  props: {
    status: {
      type: Object,
      required: false,
    },
    appointment: {
      type: Object,
      required: false,
    },
  },
  computed: {
    ...mapGetters("appointment", [
      "getBookingSpeciality",
      "getBookingSelectedSpeciality",
      "getSelectedAppointment",
      "getTicketData",
    ]),
    ...mapGetters("user", ["getUserInfo"]),
  },
  methods: {
    closeModal() {
      this.$emit("close");
      this.$refs.checkinAppointmentModal.hide();
    },
  },
  mounted() {
    // console.log("Appt. Data is:", this.status, this.status);
  },
};
</script>

<style lang="scss" scoped>
.heading {
  font-size: 1.5rem !important;
  color: var(--theme-secondary) !important;
}
.sub-heading {
  font-size: 1.2rem !important;
}
.swal2-image {
  padding: 0.5rem !important;
}

.barcode-container > img {
  width: 10rem !important;
  height: 4rem !important;
}

.status-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-data > .sub-heading {
  display: flex;
  justify-content: space-between;
}
</style>
