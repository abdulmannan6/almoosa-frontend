<template>
  <b-modal
    ref="onSpotConsultationModal"
    id="onSpotCustomModal"
    centered
    hide-header
    hide-footer
    no-fade
    body-class="transparent"
    @show="startTimer"
    @hide="resetTimer"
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
            class="swal2-image call-icon"
            src="../../assets/images/call-icon.svg"
            alt=""
            style="display: flex"
          />
          <h2 class="swal2-title" id="swal2-title" style="display: flex"></h2>
        </div>
        <div class="d-flex flex-column align-items-center">
          <h4 class="primary-text">
            {{ this.$i18n.locale === "ar" ? this.primaryTextAr : this.primaryText }}
          </h4>
          <h5 class="secondary-text">
            {{ this.$i18n.locale === "ar" ? this.secondaryTextAr : this.secondaryText }}
          </h5>
          <h5>
            {{ $t("onspotConsultation.pleaseWait") }}
            <span class="primary-text">{{ formattedTime }}</span>
            {{ $t("onspotConsultation.minutes") }}
          </h5>
        </div>
        <div class="swal2-actions">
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
import { systemConfigService } from "../../services";

export default {
  data() {
    return {
      timer: null,
      timeLeft: 300,
      waitTime: 300,
      primaryText: "",
      secondaryText: "",
      primaryTextAr: "",
      secondaryTextAr: "",
    };
  },
  computed: {
    formattedTime() {
      const minutes = Math.floor(this.timeLeft / 60);
      const seconds = this.timeLeft % 60;
      return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
        2,
        "0"
      )}`;
    },
  },
  methods: {
    closeModal() {
      this.resetTimer();
      this.$emit("cancel");
      this.$refs.onSpotConsultationModal.hide();
      this.navigateTo("default");
    },
    async startTimer() {
      await this.fetchOnspotConfig();
      this.resetTimer();
      this.timeLeft = this.waitTime;

      this.timer = setInterval(() => {
        if (this.timeLeft > 0) {
          this.timeLeft--;
        } else {
          this.timeLeft = this.waitTime;
        }
      }, 1000);
    },
    resetTimer() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    },
    async fetchOnspotConfig() {
      try {
        const response = await systemConfigService.fetchConfig(
          "?title=PARAMEDICS_CONFIG"
        );
        if (response.data.status) {
          let data = response.data.data.items;
          let config = JSON.parse(data[0].value);
          if (config) {
            this.waitTime = config.wait_time * 60;
            this.primaryText = config.primary_text;
            this.secondaryText = config.secondary_text;
            this.primaryTextAr = config.primary_text_ar;
            this.secondaryTextAr = config.secondary_text_ar;
          }
        } else {
          this.failureToast(response.data.message);
        }
      } catch (error) {
        if (!this.isAPIAborted(error)) {
          this.failureToast(
            error.response && error.response.data && error.response.data.message
          );
        }
      }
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
.secondary-text {
  color: var(--theme-secondary);
}
.primary-text {
  color: var(--theme-default);
}
.call-icon {
  padding: 2.5rem !important;
}
</style>
