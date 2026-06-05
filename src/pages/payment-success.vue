<template>
  <div class="connect-container full-height-container d-flex iframe-loading"></div>
</template>

<script>
export default {
  mounted() {
    const { isOrderPlaced, COD_PAYMENT, giftCard } = this.$route.query;
    const showOrderPlaced = isOrderPlaced == 'true' || COD_PAYMENT == 'true' || isOrderPlaced == true || COD_PAYMENT == true;
    this.successIconModal(
      giftCard ? this.$t('giftCardPurchased') : showOrderPlaced ? this.$t("selectPaymentMethod.orderPlacedSuccess") : this.$t("selectPaymentMethod.paymentSuccessful"),
      giftCard ? this.$t('giftCardPurchasedSuccessfully') : showOrderPlaced ? this.$t("selectPaymentMethod.orderPlacedSuccessText") : this.$t("selectPaymentMethod.paymentSuccessfulText"),
      "m-payment-success"
    ).then(() => {
      if (window.location.pathname.includes('pharmacy')) {
        if(giftCard){
          this.navigateTo('Gift Cards Listing');
        }else{
          this.navigateTo('Pharmacy Dashboard');
        }
      } else {
        this.navigateTo("default");
      }
    });
  },
};
</script>