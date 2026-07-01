<template>
    <div class="my-favorites-main">
        <div class="my-favorites-header">
            <div class="heading">
                <span>{{ getLangSpecifiedString(offer.TITLE, offer.TITLE_AR) }}</span>
            </div>
        </div>

        <!-- Valid Branches Section -->
        <div class="valid-branches-section" v-if="validBranches && validBranches.length > 0">
            <div class="branches-info"> 
                <span class="info-text">{{ $t('thisOfferAvailableAt') || 'This offer is available at:' }}</span>
            </div>
            <div class="branches-list">
                <span v-for="(branch, index) in validBranches" :key="branch.id" class="branch-name">
                    {{ getLangSpecifiedString(branch.NAME_EN,branch.NAME_AR) }}<span v-if="index < validBranches.length - 1">, </span>
                </span>
            </div>
        </div>
        <div class="product-section">
            <div class="section-header" v-if="!isSpecialOffer()">
                <div class="header-left">
                    <span>
                        {{ $t('products') }}
                    </span>
                </div>
            </div>

            <div class="special-offer-detail" v-if="isSpecialOffer()">
                {{ $t('get') }} <span>
                    <template v-if="offer.DISCOUNT_TYPE !== 'percentage'">
                        <img src="../../assets/images/pharmacy/Riyal_red.svg" />
                    </template>
                    {{ offer.DISCOUNT_VALUE + (offer.DISCOUNT_TYPE === 'percentage' ? '%' : '') }}
                </span> {{ $t('off') }} {{ $t('on') }} <span class="link" @click="goToFreeProduct">
                    {{ getLangSpecifiedString(freeProduct.VIEWPRODUCT_MEDICINE_NAME,
                        freeProduct.VIEWPRODUCT_ARABIC_NAME) }}
                </span> -
                {{ $t("whenYouSpend") }}
                <span><img src="../../assets/images/pharmacy/Riyal_red.svg" /> {{ offer.MIN_SPEND_AMOUNT }}</span> {{
                    $t('onSelectedProducts') }}
            </div>

            <div class="products-wrapper" :class="{ short: products.length < 6 }">
                <div class="particular-product" v-for="product of products">
                    <ProductCard :product="product" @onChangeFavorite="onChangeFavorite($event)" />
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import ProductCard from '../../components/pharmacy/product-card.vue';
import { OFFER_TYPES } from '../../constants/epharmacy';
import { EPharmacyService } from '../../services';

export default {
    name: 'offer-detail',
    components: {
        ProductCard
    },
    data() {
        return {
            products: [],
            offer: {},
            freeProduct: {},
            validBranches: []
        }
    },
    methods: {
        getOfferProducts() {
            let query = this.getPersonalizeQuery();

            EPharmacyService.getOfferProducts(this.offer.ID, query)
                .then((resp) => {
                    const status = resp.data.status;
                    if (status) {
                        const products = resp.data.data.items;
                        this.products = products;
                        
                        // Store valid branches from response
                        if (resp.data.data.validBranches) {
                            this.validBranches = resp.data.data.validBranches;
                        }
                        
                        if (this.isSpecialOffer()) {
                            const product = this.products[0];
                            this.freeProduct = {};
                            for (let key in product) {
                                if (key.includes('FREE_PRODUCT_')) {
                                    this.freeProduct[key.replace('FREE_PRODUCT_', '')] = product[key];
                                }
                            }
                        }
                    }
                })
        },
        goToFreeProduct() {
            this.$router.push({ name: 'Product Detail', query: { id: this.freeProduct.ID } })
        },
        isSpecialOffer() {
            return this.offer.TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT
        }
    },
    mounted() {
        const offer = this.$route.query.offer;
        if (offer) {
            this.offer = JSON.parse(offer);
            this.getOfferProducts();
        }
    }
}
</script>

<style lang="scss" scoped>
.my-favorites-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;
    padding-block-start: 1em;

    .product-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;

        .section-header {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;

            .header-left {
                span {
                    font-size: 20px;
                    color: #1E445C;
                    font-weight: 600;
                }
            }
        }

        .load-more-btn {
            width: 100%;
            display: flex;
            justify-content: center;
            margin-top: 2em;

            button {
                width: 120px;
                height: 45px;
                background: transparent;
                color: #6AB654;
                border: 1px solid #6AB654;
                border-radius: 4px;
            }
        }


        .products-wrapper {
            width: 100%;
            // display: flex;
            // justify-content:start;
            // gap: 10px;
            // flex-wrap: wrap;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 1rem;
            align-items: stretch;

            @media screen and(max-width:444px) {
                display: flex;
                justify-content: center;
                flex-wrap: wrap;
            }

            &.short {
                display: flex;
                gap: 1.6em;
                flex-wrap: wrap;
                /* .particular-product{
                            width: 180px;
                        } */
            }
        }

        // .products-wrapper {
        //     width: 100%;
        //     display: grid;
        //     grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        //     gap: 1em;
        //         &.short {
        //                 display: flex;
        //                 gap: 1.6em;
        //                 flex-wrap: wrap;
        //                 /* .particular-product{
        //                     width: 180px;
        //                 } */
        //             }
        //     // &.short {
        //     //     display: flex;
        //     //     gap: 1em;

        //     //     .particular-product {
        //     //         width: 180px;
        //     //     }
        //     // }
        // }
    }

    .my-favorites-header {
        width: 100%;
        height: 70px;
        display: flex;
        align-items: center;
        background: var(--theme-default);
        border-radius: 10px;
        padding: 0 2em;

        @media screen and (max-width: 490px) {
            height: 60px;
        }

        .heading span {
            color: white;
            font-size: 20px;
            font-weight: 400;
        }
    }

    .special-offer-detail {
        width: 100%;
        font-size: 18px;
        font-weight: 400;
        color: black;

        span {
            color: #DB2D2D;

            &.link {
                text-decoration: underline;
                cursor: pointer;
            }
        }
    }

    .valid-branches-section {
        width: 100%;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 1em 1.5em;
        display: flex;
        flex-direction: column;
        gap: 0.5em;

        &.no-branches {
            background: #fef2f2;
            border-color: #fecaca;
        }

        .branches-info {
            display: flex;
            align-items: center;
            gap: 0.5em;
            font-size: 16px;
            font-weight: 600;
            color: #1E445C;

            .info-icon {
                font-size: 18px;
            }

            .info-text {
                color: #1E445C;
            }
        }

        .branches-list {
            font-size: 15px;
            color: #64748b;

            .branch-name {
                font-weight: 500;
                color: #6AB654;
            }
        }
    }
}
</style>