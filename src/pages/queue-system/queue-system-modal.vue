<template>
  <b-modal
    ref="queueSystemModal"
    id="queueSystemCustomModal"
    centered
    hide-header
    hide-footer
    no-fade
    body-class="transparent"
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
            {{ $t("queueSystem.queueSystemTag") }}
          </div>
          <hr />
          <div class="d-flex">
            <div class="booking-time-slots mt-0 w-100 sd">
              <h5>{{ $t("queueSystem.selectOption") }}</h5>
              <div class="find-specialist-container mt-4">
                <div class="specialities-container justify-content-center">
                  <div
                    class="speciality"
                    :class="{ active: selectedOption === 'walk-in' }"
                    @click="selectOption('walk-in')"
                  >
                    <div class="speciality-image">
                      <img src="../../assets/images/walk-in.png" alt="Bell Icon" />
                    </div>
                    <div class="speciality-label">
                      {{ $t("queueSystem.walkin") }}
                    </div>
                  </div>
                  <div
                    class="speciality"
                    :class="{ active: selectedOption === 'appointment' }"
                    @click="selectOption('appointment')"
                  >
                    <div class="speciality-image">
                      <img
                        src="../../assets/images/appointment-calendar.png"
                        alt="Appointment Icon"
                      />
                    </div>
                    <div class="speciality-label">
                      {{ $t("queueSystem.appointment") }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="swal2-actions">
          <button
            type="button"
            class="swal2-confirm swal2-styled"
            aria-label=""
            style="display: inline-block; background-color: rgb(68, 102, 242)"
            @click="navigateToSelectedPage"
          >
            {{ $t("ok") }}
          </button>
          <button
            type="button"
            class="swal2-cancel swal2-styled"
            aria-label=""
            @click="closeModal"
          >
            {{ $t("cancel") }}
          </button>
        </div>
      </div>
    </div>
  </b-modal>
</template>

<script>
export default {
  data() {
    return {
      selectedOption: "walk-in", // Default selected option
    };
  },
  methods: {
    closeModal() {
      this.$refs.queueSystemModal.hide();
    },
    selectOption(option) {
      this.selectedOption = option;
    },
    navigateToSelectedPage() {
      console.log("Selected Option", this.selectedOption);
      if (this.selectedOption === "walk-in") {
        this.navigateTo("Patient Walkin");
      } else if (this.selectedOption === "appointment") {
        this.navigateTo("Queue Appointment");
      }
      this.closeModal();
    },
  },
};
</script>

<style lang="scss" scoped>
.heading {
  font-size: 1.5rem;
  color: var(--theme-secondary);
}
.sub-heading {
  font-size: 0.835rem;
  color: var(--gray);
}
.swal2-image {
  padding: 0.5rem;
}
// .language-options ::v-deep .btn-outline-secondary {
//   border-color: #2b4e66 !important;
// }
</style>
