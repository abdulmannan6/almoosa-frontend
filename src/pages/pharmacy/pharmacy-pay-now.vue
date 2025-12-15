<template>
  <div class="connect-container full-height-container d-flex iframe-loading">
    <div v-if="checkoutId && !isProcessingPayment" class="payment-widget-container w-100">
      <form class="paymentWidgets" :data-brands="brands" :action="paymentStatusUrl"></form>
    </div>
    <div v-else class="loading-container d-flex align-items-center justify-content-center">
      <div class="spinner-border" role="status">
        <span class="sr-only">Processing payment...</span>
      </div>
    </div>
  </div>
</template>

<script>
import { EPharmacyService } from "../../services/e-pharmacy.service";

export default {
  data() {
    return {
      checkoutId: "",
      // brands: "VISA MASTER MADA",
      scriptLoaded: false,
      isProcessingPayment: false,
    };
  },
  computed: {
    paymentStatusUrl() {
      const baseUrl = window.location.origin;
      const path = this.$route.path;
      return `${baseUrl}${path}`;
    },
    brands() {
      const paymentMethod = this.$route.query.payment_method;
      if (paymentMethod === "applepay") {
        return "APPLEPAY";
      }
      if (paymentMethod === "googlepay") {
        return "GOOGLEPAY";
      }
      if (paymentMethod === "hyperpay") {
        return "VISA MASTER MADA";
      }
      return "VISA MASTER MADA APPLEPAY GOOGLEPAY";
    },
  },
  methods: {
    loadPaymentWidget() {
      if (!this.checkoutId || this.scriptLoaded) return;
      // Remove existing script if any
      const existingScript = document.querySelector(
        'script[src*="paymentWidgets.js"]'
      );
      if (existingScript) {
        existingScript.remove();
      }

      // Load HyperPay payment widget script
      // Determine environment from checkoutId or use default
      // checkoutId format: XXXXXXXX.uat01-vm-tx04 (UAT) or XXXXXXXX.prod01-vm-tx04 (Production)
      let oppwaBaseUrl = "https://test.oppwa.com"; // Default to test
      if (this.checkoutId) {
        // Check if it's production based on checkoutId format
        if (this.checkoutId.includes('.prod') || this.checkoutId.includes('prod')) {
          oppwaBaseUrl = "https://oppwa.com";
        } else if (this.checkoutId.includes('.uat') || this.checkoutId.includes('uat')) {
          oppwaBaseUrl = "https://test.oppwa.com";
        }
      }

      // Allow override via env variable
      if (process.env.VUE_APP_OPPWA_BASE_URL) {
        oppwaBaseUrl = process.env.VUE_APP_OPPWA_BASE_URL;
      }

      const script = document.createElement("script");
      script.src = `${oppwaBaseUrl}/v1/paymentWidgets.js?checkoutId=${this.checkoutId}`;
      script.async = true;
      script.onload = () => {
        this.scriptLoaded = true;
        this.setLoadingState(false);
      };
      script.onerror = () => {
        this.failureToast("Failed to load payment widget");
        this.setLoadingState(false);
      };
      document.body.appendChild(script);
    },

    getCheckoutId() {
      const resourcePath = this.$route.query.resourcePath;
      if (resourcePath) {
        this.processPaymentVerification(resourcePath);
        return;
      }

      const sessionId = this.$route.query.session_id;
      if (sessionId) {
        this.checkoutId = sessionId;
        this.loadPaymentWidget();
        return;
      }
      this.failureToast("Payment checkout ID not found");
      this.$router.push({ name: "Delivery Method" });
    },
    async processPaymentVerification(resourcePath) {
      if (this.isProcessingPayment) return;
      this.isProcessingPayment = true;
      this.setLoadingState(true);
      const response = await EPharmacyService.hyperpayPaymentVerify({
        resourcePath: resourcePath,
      });
      
      this.setLoadingState(false);
      const status = response && response.data && response.data.data && response.data.data.status;
      if (status) {
        if (status === 'success') {
          this.$router.push({ name: 'Pharmacy Payment Success' });
          this.isProcessingPayment = false;
        }
      } else {
        this.$router.push({ name: 'Pharmacy Payment Failure' });
        this.isProcessingPayment = false;
      }
    }

  },
  watch: {
    // Watch for route changes (when HyperPay redirects back with resourcePath/id)
    '$route'(to, from) {
      // Only process if route actually changed and we're not already processing
      if (to.path === from.path && !this.isProcessingPayment) {
        this.setLoadingState(true);
        this.getCheckoutId();
      }
    },
  },
  mounted() {
    this.setLoadingState(true);
    this.getCheckoutId();
  },
};
</script>

<style lang="scss" scoped>
.payment-widget-container {
  padding: 2rem;
  max-width: 600px;
  margin: 0 auto;
}

.loading-container {
  min-height: 400px;
}

.paymentWidgets {
  width: 100%;
}
</style>
