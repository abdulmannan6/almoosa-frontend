<template>
  <div class="connect-container full-height-container d-flex iframe-loading"></div>
</template>

<script>
export default {
  mounted() {
    console.log(this.$i18n.locale, 'locale')
    this.successIconModal(
      this.$t("selectPaymentMethod.paymentSuccessful"),
      this.$t("selectPaymentMethod.paymentSuccessfulText"),
      "m-payment-success"
    ).then(() => {
      console.log(this.$i18n.locale, 'locale after changin')
      if (window.location.pathname.includes('pharmacy')) {
        this.navigateTo('Pharmacy Dashboard');
      } else {
        this.navigateTo("default");
      }
    });
  },
};
</script>