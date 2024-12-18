<template>
  <div class="connect-container full-height-container d-flex iframe-loading">
    <iframe
      v-if="getPaymentIntent"
      @load="iframeIsLoaded"
      :src="getIframeUrl"
      class="full-height-container mt-0 w-100"
      frameborder="0"
      ref="paymentIframe"
    >
    </iframe>
  </div>
</template>
  
  <script>
import { mapGetters } from "vuex";
export default {
  data() {
    return {
      testObject: {
        currency: "SAR",
        amount: 100,
        appointment_id: 129,
        method: null,
      },
    };
  },
  methods: {
    iframeIsLoaded() {
      this.setLoadingState(false);
      let currentUrl = this.$refs.paymentIframe.contentWindow.location.href;
    },
  },
  computed: {
    ...mapGetters("appointment", ["getPaymentIntent"]),
    ...mapGetters("user", ["getUserInfo"]),
    getIframeUrl() {
      if (this.getPaymentIntent) {
        return this.getPaymentIntent.checkout_url;
      }
    },
  },
  mounted() {
    if (!this.getPaymentIntent || !this.getPaymentIntent.checkout_url) {
      this.navigateTo("Upcoming Appointment");
    }
  },
};
</script>