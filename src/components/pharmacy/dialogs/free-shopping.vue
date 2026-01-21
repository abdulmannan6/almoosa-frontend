<template>
    <div class="free-shipping-main">
        <div class="main-wrapper">
            <div class="dialog">
                <div class="heading">
                    <span>{{ $t('free-shipping') }}</span>
                </div>
                <div class="description w200" v-if="currentAmount >= amount">
                    {{ $t('youHaveGotFreeDelivery') }}
                </div>
                <div class="description w200" v-else>
                    {{ $t('youAre') }} <span class="w500">
                        <img src="../../../assets/images/pharmacy/riyal-green.svg" alt="">
                        {{ formatProductPrice(+amount -
                            +currentAmount) }}</span>
                    {{ $t('behindForFreeDelivery') }}
                </div>

                <div class="action-buttons w300">
                    <div class="particular-button">
                        <button @click="handleClose()">{{ $t('add-more-items') }}</button>
                    </div>
                    <div class="particular-button">
                        <button class="delivery-btn" @click="goToDeliveryMethods()">{{ deliveryMethodBtnText }}</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { DELIVERY_TYPES } from '../../../constants/epharmacy';
import { userService } from '../../../services';

export default {
    name: 'free-shipping-dialog',
    data() {
        return {
            productStatus: ''
        }
    },
    props: {
        amount: { type: String, default: 0 },
        currentAmount: { type: Number, default: 0 }
    },
    methods: {
        handleClose() {
            this.$emit('handleClose', false);
            this.$router.push({ name: 'Pharmacy Dashboard' })
        },
        goToDeliveryMethods() {
            // this.navigateTo('Delivery Method');
            this.$router.replace({ name: 'Delivery Method', query: { productStatus: this.productStatus } })
        }
    },
    computed: {
        deliveryMethodBtnText() {
            const orderMode = userService.getOrderMode();
            return orderMode === DELIVERY_TYPES.HOME_DELIVERY ? this.$t('selectDeliveryMethod') : this.$t('selectPickupMethod');
        },
    },
    mounted() {
        this.productStatus = this.$route.query.productStatus;
    }
}
</script>

<style lang="scss" scoped>
.free-shipping-main {
    width: 100%;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    padding: 0 1em;
    background: rgba(0, 0, 0, 0.3);

    @media screen and (max-width:490px) {

        width: 100%;
    }

    .main-wrapper {
        width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;

        .dialog {
            width: 430px;
            padding: 1.5em 1em;
            background: white;
            display: flex;
            flex-direction: column;
            gap: 2em;
            border-radius: 24px;

            .heading {
                width: 100%;
                text-align: center;
                font-size: 16px;
                font-weight: 400;
                color: #090909;
            }

            .description {
                font-size: 16px;
                font-weight: 400;
                color: #1C1C27;
                text-align: center;
                // display: flex;
                // gap: .5em;

                span {
                    width: 100px;
                    color: var(--theme-default);
                }
            }

            .action-buttons {
                width: 100%;
                display: flex;
                gap: 1em;

                @media screen and (max-width:490px) {
                    flex-direction: column;
                    width: 100%;
                }

                .particular-button {
                    width: 50%;

                    @media screen and (max-width:490px) {

                        width: 100%;
                    }

                    button {
                        width: 100%;
                        height: 50px;
                        border: 1px solid #E2E8F0;
                        border-radius: 200px;
                        outline: none;
                        font-size: 16px;
                        /* font-weight: 600; */
                        color: var(--theme-default);
                        background: transparent;

                        &.delivery-btn {
                            background: var(--theme-default);
                            color: white;
                            border: none;
                        }
                    }
                }
            }
        }
    }
}
</style>