<template>
  <div
    class="connect-container full-height-container d-flex iframe-loading"
  ></div>
</template>
  
  <script>
export default {
  data() {
    return {};
  },
  methods: {
    showModal() {
      this.setBookingState();
      this.successIconModal(
        this.$t("selectPaymentMethod.paymentFailed"),
        this.$t("selectPaymentMethod.paymentFailedText"),
        "m-payment-failure"
      ).then(() => {
        if(window.location.pathname.includes('pharmacy')){
        this.navigateTo('Pharmacy Dashboard');
      }else{
        this.navigateTo("default");
      }      });
    },
  },
  computed: {},
  mounted() {
    this.showModal();
  },
};
</script>