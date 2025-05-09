<template>
  <b-modal
    ref="ticketStatusModal"
    id="ticketStatusCustomModal"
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
            {{ $t("queueSystem.ticketDetails") }}
          </div>

          <div class="barcode-container text-center my-2">
            <img :src="ticket.bar_code" alt="" />
          </div>

          <div class="status-container mt-2" v-if="status">
            <div class="status-data w-100">
              <h6 class="sub-heading">
                <strong>
                  {{ $t("queueSystem.tokenNo") }}
                </strong>
                {{ status.token }}
              </h6>
              <h6 class="sub-heading">
                <strong>
                  {{ $t("queueSystem.peopleAhead") }}
                </strong>
                {{ status.people_ahead }}
              </h6>
              <h6 class="sub-heading">
                <strong>
                  {{ $t("queueSystem.waitingTime") }}
                </strong>
                {{ status.estimated_waiting_time }}
                {{ $t("queueSystem.minutes") }}
              </h6>
            </div>
          </div>
          <div v-else>
            <p>No status data available.</p>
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
    ticket: {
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
  },
  methods: {
    closeModal() {
      this.$emit("close");
      this.$refs.ticketStatusModal.hide();
    },
  },
  mounted() {},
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
