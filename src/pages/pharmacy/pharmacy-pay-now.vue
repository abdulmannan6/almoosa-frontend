<template>
  <div class="connect-container full-height-container d-flex iframe-loading">
    <div v-if="checkoutId" class="payment-widget-container w-100">
      <form
        class="paymentWidgets"
        :data-brands="brands"
        :action="paymentStatusUrl"
      ></form>
    </div>
    <div v-else class="loading-container d-flex align-items-center justify-content-center">
      <div class="spinner-border" role="status">
        <span class="sr-only">Loading...</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      checkoutId: "",
      // brands: "VISA MASTER MADA",
      scriptLoaded: false,
    };
  },
  computed: {
    paymentStatusUrl() {
      // HyperPay payment widget redirects to this URL after payment
      // We use frontend payment-status page which will receive resultCode from HyperPay
      // and redirect to appropriate success/failure page
      const baseUrl = window.location.origin;
      const path = '/pharmacy/payment-status';
      return `${baseUrl}${path}`;
    },
    brands() {
      // Get payment method from query params
      const paymentMethod = this.$route.query.payment_method;
      
      // For Apple Pay, show only APPLEPAY
      if (paymentMethod === "applepay") {
        return "APPLEPAY";
      }
      
      // For Google Pay, show only GOOGLEPAY
      if (paymentMethod === "googlepay") {
        return "GOOGLEPAY";
      }
      
      // For credit/debit card (hyperpay), show all brands
      if (paymentMethod === "hyperpay") {
        return "VISA MASTER MADA";
      }
      
      // Default: show all brands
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
    extractCheckoutIdFromUrl(url) {
      if (!url) return null;
      
      try {
        // Try to extract from standard OPPWA format: checkouts/{checkoutId}
        let match = url.match(/checkouts\/([^\/\?]+)/);
        if (match) {
          return match[1];
        }
        
        // Try to extract from custom backend format: ?id=checkoutId
        try {
          const urlObj = new URL(url);
          const idParam = urlObj.searchParams.get('id');
          if (idParam) {
            return idParam;
          }
        } catch (e) {
          // URL constructor failed, try regex
        }
        
        // Try regex for id parameter
        match = url.match(/[?&]id=([^&]+)/);
        if (match) {
          return decodeURIComponent(match[1]);
        }
      } catch (e) {
        // Error extracting checkoutId
      }
      
      return null;
    },
    getCheckoutId() {
      // Try to get checkoutId from query params first
      const checkoutIdFromQuery = this.$route.query.checkoutId;
      if (checkoutIdFromQuery) {
        this.checkoutId = checkoutIdFromQuery;
        this.loadPaymentWidget();
        return;
      }

      // Try to get checkoutId from checkout_url in query
      const checkoutUrl = this.$route.query.checkout_url;
      if (checkoutUrl) {
        const extractedId = this.extractCheckoutIdFromUrl(checkoutUrl);
        if (extractedId) {
          this.checkoutId = extractedId;
          this.loadPaymentWidget();
          return;
        }
      }
      this.failureToast("Payment checkout ID not found");
      this.$router.push({ name: "Delivery Method" });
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

