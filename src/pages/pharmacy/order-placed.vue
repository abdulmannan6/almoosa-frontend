<template>
    <div class="order-placed-main">
        <div class="content-section">
            <div class="success-icon">
                <img src="../../assets/images/pharmacy/order-placed-success.svg" alt="">
            </div>
            <div class="content-part">
                <div class="heading">
                    <span>{{ $t('thank-you') }}</span>
                </div>
                <div class="description">
                    {{ $t('Your Order will be delivered with invoice') }} <span>9ds69hs</span> {{ $t( "You can track the delivery in the order section") }}
                </div>
            </div>

            <div class="shop-btn">
                <button @click="goToProductsDashboard()">{{ $t('go-to-shop') }}</button>
            </div>
        </div>
    </div>
</template>

<script>
    export default{
        name: 'order-placed',
        methods: {
            goToProductsDashboard(){
                this.navigateTo('Pharmacy Dashboard')
            }
        }
    }
</script>

<style lang="scss" scoped>
.order-placed-main {
    max-width: var(--standard-max-width) !important;
    width: 100% !important;
    margin: 0 auto;
    height: 100%;
    display: flex;
    justify-content: center;
    padding-top: 10vh;

    .content-section{
        width: 450px;
        display: flex;
        flex-direction: column;
        gap: 2em;

        .success-icon{
            width: 100%;
            height: 190px;

            img{
                width: 100%;
                height: 100%;
            }
        }

        .content-part{
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 3em;

            .heading{
                width: 100%;
                font-size: 24px;
                font-weight: 400;
                color: var(--theme-default);
                text-align: center;
            }

            .description{
                width: 100%;
                display: flex;
                gap: .5em;
                justify-content: center;
                color: #808D9E;
                font-size: 14px;
                font-weight: 400;
                text-align: center;
                flex-wrap: wrap;

                span{
                    color: var(--theme-default);
                }
            }
        }

        .shop-btn {
                    width: 100%;
                    padding-top: 4em;

                    button {
                        width: 100%;
                        height: 56px;
                        border-radius: 9px;
                        font-size: 16px;
                        font-weight: 400;
                        background: #1E445C;
                        outline: none;
                        border: none;
                        color: white;
                    }
                }
    }
}
</style>