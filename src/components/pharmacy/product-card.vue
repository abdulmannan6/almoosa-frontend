<template>
    <div class="product-card">
        <div class="product-card-header">
            <div class="offer-label-wrapper">
                <div class="offer-label" v-if="product.status === 'sold-out'" :class="product.status">
                    {{ $t('sold-out') }}
                </div>
                <div class="offer-label" v-if="product.status === 'limited-stock'" :class="product.status">
                    {{ $t('limited-stock') }}
                </div>
                <div class="offer-label" v-if="product.status === 'pre-order'" :class="product.status">
                    {{ $t('pre-order') }}
                </div>
            </div>
            <div class="fav-icon">
                <img src="../../assets/images/pharmacy/empty-gray-heart.svg" alt="" v-if="!product.isFavorite">
                <img src="../../assets/images/pharmacy/green-filled-heart.svg" alt="" v-else>
            </div>
        </div>
        <div class="product-image-wrapper" @click="goToProductDetail()">
            <div class="product-image">
            <img :src="product.image" alt="">
        </div>
        </div>
        <div class="product-detail">
            <div class="remaining-quantity">
                <span v-if="product.status === 'limited-stock'">{{ $t('remaining-quantity') }} {{ product.remainingQuantity }}</span>
            </div>
            <div class="product-title w300">
                <span>{{ getTitle(product.title) }}</span>
            </div>
            <div class="prescription-req">
                <span v-if="product.prescriptionNeeded">{{ $t('prescription-needed') }}</span>
            </div>
            <div class="bottom-section">
                <div class="notify-availability-btn" v-if="product.status === 'sold-out'">
                <button>{{ $t('notify-when-available') }}</button>
            </div>
                <div class="price-section" v-else>
                    <div class="price">
                        {{$t('SAR')}} {{ product.price }}
                    </div>
                    <div class="add-button" @click="goToAddToCart()">
                        <img src="../../assets/images/pharmacy/add_circle.svg" alt="">
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    export default{
        name: 'productCard',
        props: {
            // title: {
            //     type: String,
            //     required: true
            // },
            // image: {
            //     type: String,
            //     required: true,
            // },
            // status: {
            //     type: String,
            //     required: true
            // },
            // price: {
            //     type: Number,
            //     required: true,
            // },
            // prescriptionNeeded: {
            //     type: Boolean,
            //     required: false
            // },
            // remainingQuantity: {
            //     type: Number,
            //     required: false
            // },
            // isFavorite: {
            //     type: Boolean,
            //     required: true
            // },
            product: {
                type: Object,
                required: true
            }
        },
        methods: {
            getTitle(title){
                return title.length > 30 ? title.slice(0,30) + '...' : title
            },
            goToAddToCart(){
                this.navigateTo('Add To Cart');
            },
            goToProductDetail(product){
                this.$router.push({name: 'Product Detail', query: this.product});
            }
        },
        mounted(){
        },
        computed: {
        }
    }
</script>

<style lang="scss" scoped>
.product-card {
    border-radius: 15px;
    padding-bottom: .8em;
    border: 1px solid #E2E8F0;

    .product-card-header {
        width: 100%;
        display: flex;
        justify-content: space-between;
        padding-inline-end: .8em;
        .offer-label-wrapper {
            .offer-label {
                background: #B90000;
                border-start-start-radius: 15px;
                border-end-end-radius: 15px;
                color: white;
                text-transform: uppercase;
                font-size: 12px;
                font-weight: 400;
                padding-block: .5em;
                padding-inline: 1em;

                &.pre-order{
                    background: var(--theme-default);
                }

                &.limited-stock{
                    background: #FF6B02;
                }
            }

            .fav-icon {
                padding-block-start: .5em;
            }
        }
    }

    .product-image-wrapper{
        width: 100%;
        height: 110px;
        display: flex;
        justify-content: center;

        .product-image {
        width: 70%;
        height: 100%;
        padding-block-start: 1em;
        cursor: pointer;

        img {
            width: 100%;
            max-height: 100%;
            object-fit: cover;
        }
    }
    }

    .product-detail {
        width: 100%;
        padding: 0 1em;
        display: flex;
        flex-direction: column;
        gap: .5em;

        .remaining-quantity,
        .prescription-req {
            text-transform: uppercase;
            font-size: 12px;
            font-weight: 400;
            height: 8px;
        }

        .remaining-quantity {
            color: #FF6B02;
        }

        .prescription-req {
            color: var(--theme-default);
        }

        .product-title {
            height: 48px;
            font-size: 14px;
            /* font-weight: 400; */
            text-transform: uppercase;
            color: #1E445C;
            /* line-height: 1px; */
        }

        .bottom-section {
            padding-top: 1em;
            display: flex;
            flex-direction: column;
            gap: .5em;

            .notify-availability-btn {
                button {
                    width: 100%;
                    height: 25px;
                    border-radius: 200px;
                    color: var(--theme-default);
                    font-size: 10px;
                    font-weight: 400;
                    border: 1px solid var(--theme-default);
                    background: transparent;

                    &:hover {
                        background: var(--theme-default);
                        color: white;
                    }
                }
            }

            .price-section{
                width: 100%;
                display: flex;
                justify-content: space-between;
                align-items: center;

                .price{
                    font-size: 16px;
                    font-weight: 400;
                    color: var(--theme-default);
                }
            }
        }
    }
}
</style>