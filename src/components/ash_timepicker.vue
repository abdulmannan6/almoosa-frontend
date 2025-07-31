<template>
  <div
    class="custom-login-input-groups ash-timepicker-container"
    :class="className"
  >
    <b-form-timepicker
      ref="custom-timepicker"
      :id="id || 'timepicker-placeholder'"
      :placeholder="placeholder || 'Select Time'"
      v-model="content"
      :locale="locale"
      :hour12="true"
      class="w200"
      :disabled="disabled"
      :minutes-step="step ? step : ''"
      @input="handleInput"
      @change="handleChange"
    >
      <!-- <template #button-content>
        <img src="../assets/images/datepicker.svg" alt="" />
      </template> -->
    </b-form-timepicker>
  </div>
</template>

<script>
export default {
  props: [
    "time",
    "className",
    "placeholder",
    "id",
    "step",
    "disableTimes",
    "disabled",
  ],
  model: {
    prop: "time",
    event: "timeChanged",
  },
  data() {
    return {
      content: this.time,
      locale: "en-US",
    };
  },
  watch: {
    time(val) {
      this.content = val;
    },
    content(val) {
      this.$emit("timeChanged", val);
    },
    "$i18n.locale"(val) {
      this.setLocale(val);
    },
  },
  mounted() {
    this.setLocale(this.$i18n.locale);
  },
  methods: {
    handleInput(time) {
      this.$emit("input", time);
    },
    handleChange(time) {
      this.$emit("change", time);
    },
    setLocale(locale) {
      this.locale = locale.includes("ar") ? "ar-EG" : "en-US";
    },
  },
};
</script>

<style lang="scss" scoped>
.ash-timepicker-container {
  max-width: 22rem;
  &:has(.show){
    z-index: 1;
  }
  &.full-width {
    max-width: 100%;
  }
  .b-time {
    .b-time-header {
      font-size: 1rem;
    }
    .b-time-body {
      .form-control {
        text-align: center;
      }
    }
  }
}
.ash-timepicker-container ::v-deep .bi-clock {
  fill: #55b047 !important;
}

.ash-timepicker-container ::v-deep .bi-clock-fill {
  fill: #55b047 !important;
}

.ash-timepicker-container ::v-deep .b-form-btn-label-control.form-control[aria-disabled="true"] {
  background: transparent;
  opacity: 0.5;
}

.ash-timepicker-container ::v-deep .btn .b-icon.bi {
  font-size: 100% !important;
  vertical-align: super !important;
}

.ash-timepicker-container ::v-deep .b-time-header {
  display: none;
}

.ash-timepicker-container ::v-deep .b-time-footer {
  display: none;
}

.ash-timepicker-container ::v-deep .dropdown-menu {
  transform: translate3d(0px, 39px, 0px) !important;
  width: auto !important;
  font-size: 0.5rem !important;

}

@media only screen and (max-width: 575.98px) {
  .ash-timepicker-container {
    max-width: 100%;
  }
}
</style>
