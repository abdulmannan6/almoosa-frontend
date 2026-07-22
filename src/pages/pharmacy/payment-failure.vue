<template>
    <div class="connect-container full-height-container d-flex iframe-loading"></div>
</template>

<script>
export default {
    data() {
        return {};
    },
    methods: {
        showModal() {
            const { payment_method } = this.$route.query;
            const isTabby = payment_method === 'tabby';
            this.successIconModal(
                this.$t("selectPaymentMethod.paymentFailed"),
                isTabby ? this.$t('tabbyPaymentFailedMsg') : this.$t("selectPaymentMethod.paymentFailedText"),
                "m-payment-failure"
            ).then(() => {
                if(isTabby){
                    this.navigateTo('Add To Cart');
                }else {
                    this.navigateTo('Pharmacy Dashboard');
                }
            });
        },
    },
    computed: {},
    mounted() {
        this.showModal();
    },
};
</script>