<template>
    <div class="offer-branches-listing">
        <div class="dialog">
            <div class="header-section">
                <div class="left-section">
                    <div class="heading">
                        <span>{{ $t('changingBranch') }}</span>
                    </div>
                </div>
                <div class="right-section">
                    <span class="close-icon cp" aria-hidden="true" @click="onClose"></span>
                </div>
            </div>

            <div class="content-section">
                <div class="branches-list">
                    <div class="particular-branch">
                        <div class="upper-section"></div>
                        <div class="lower-section">
                            <div class="products-listing" v-if="products.length">
                                <div class="particular-product" v-for="(product, index) of cartProducts">
                                    <div class="upper-section">
                                        <div class="product-detail">
                                            <div class="product-image" @click="goToProductDetail(product)">
                                                <template
                                                    v-if="product.IMAGE || product.OFFER_PRODUCT_IMAGE || (product.IMAGES && product.IMAGES.length)">
                                                    <img :src="getProductImage(product)" alt="" />
                                                </template>
                                                <template v-else>
                                                    <img :src="require('../../assets/images/pharmacy/product-placeholder.png')
                                                        " @error="onProductImageNotFound($event)" />
                                                </template>
                                            </div>
                                            <div class="product-desc">
                                                <div class="product-title w200">
                                                    <span>{{ isBundleOffer(product) ?
                                                        getLangSpecifiedString(product.OFFER_PRODUCT_TITLE,
                                                            product.OFFER_PRODUCT_TITLE_AR) :
                                                        getLangSpecifiedString(
                                                            product.VIEWPRODUCT_MEDICINE_NAME,
                                                            product.VIEWPRODUCT_ARABIC_NAME
                                                        )
                                                    }}</span>
                                                </div>
                                                <span class="product-stock" v-if="showProductQuantity(product)">
                                                    {{ $t('quantity') }}: {{ product.CART_COUNT }} / {{
                                                        product.STOCK_QUANTITY
                                                    }}
                                                </span>
                                                <span class="product-stock-empty" v-if="!showProductQuantity(product)">
                                                    {{ $t('quantity') }}: {{ product.CART_COUNT }} / {{
                                                        0
                                                    }}
                                                </span>
                                                <div class="offer-detail" v-if="isOfferedProduct(product)">
                                                    <div class="img">
                                                        <img src="../../assets/images/pharmacy/offer-icon.svg">
                                                    </div>
                                                    <div class="detail-section" dir="ltr">
                                                        <div class="img"
                                                            v-if="product.OFFER_TYPE === 'FLAT_DISCOUNT' && product.OFFER_DISCOUNT_TYPE === 'flat'">
                                                            <img src="../../assets/images/pharmacy/Riyal_red.svg" />
                                                        </div>
                                                        <template v-if="!isBundleOffer(product)">
                                                            {{ offerTitle(product) }}
                                                        </template>
                                                        <div v-else-if="isBundleOffer(product)"
                                                            v-html="offerTitle(product)">
                                                        </div>
                                                    </div>
                                                </div>

                                                <span class="presc-req no-stock" v-if="isProductOutOfStock(product)">
                                                    {{ $t("outOfStock") }}
                                                </span>
                                                <span class="presc-req"
                                                    v-else-if="isProductPrescriptionRequired(product)">
                                                    {{ $t("prescriptionReq") }}
                                                </span>
                                                <span class="presc-req no-stock"
                                                    v-else-if="isProductOfferExpired(product) && !isProductInactive(product)">
                                                    {{ $t("offerExpired") }}
                                                </span>
                                                <span class="presc-req no-stock" v-else-if="isProductInactive(product)">
                                                    {{ $t("productDiscontinued") }}
                                                </span>
                                                <template
                                                    v-if="!isProductOutOfStock(product) && !product.FREE_PRODUCT_IS_NO_STOCK && !isProductOfferExpired(product)">
                                                    <div class="product-price"
                                                        :class="{ 'black': !isOfferAppliedOnProduct(product) }">
                                                        <span v-if="isDiscountedProduct(product)">
                                                            <!-- {{ $t("SAR") }} -->
                                                            <div class="img">
                                                                <img class="currency"
                                                                    src="../../assets/images/pharmacy/Riyal_red.svg"
                                                                    alt="" v-if="isOfferAppliedOnProduct(product)">
                                                                <img class="currency"
                                                                    src="../../assets/images/pharmacy/Riyal_black.svg"
                                                                    alt="" v-else>
                                                            </div>
                                                            {{ formatProductPrice(product.TOTAL_PRICE_AFTER_DISCOUNT) }}
                                                        </span>
                                                        <span :class="{ strike: isDiscountedProduct(product) }">
                                                            <div class="img" v-if="!isDiscountedProduct(product)">
                                                                <img class="currency"
                                                                    src="../../assets/images/pharmacy/Riyal_red.svg"
                                                                    alt="" v-if="isOfferAppliedOnProduct(product)">
                                                                <img class="currency"
                                                                    src="../../assets/images/pharmacy/Riyal_black.svg"
                                                                    alt="" v-else>
                                                            </div>

                                                            {{ formatProductPrice(product.TOTAL_PRICE_WITHOUT_DISCOUNT)
                                                            }}
                                                        </span>
                                                        <span
                                                            v-if="product.STOCK_VAT_PERCENTAGE && !isBundleOffer(product)">({{
                                                                formatProductPrice(product.STOCK_VAT_PERCENTAGE) }}%
                                                            {{ $t("VAT") }})</span>
                                                        <span v-else-if="isBundleOffer(product)">{{ $t("VAT") }} ({{
                                                            product.STOCK_VAT_PERCENTAGE }}% + {{
                                                                product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE }}%
                                                            )</span>
                                                        <span class="strike" v-if="product.OBSELETE_PRE_OFFER_PRICE">
                                                            {{ formatProductPrice(product.OBSELETE_PRE_OFFER_PRICE) }}
                                                        </span>
                                                    </div>
                                                </template>
                                            </div>
                                        </div>
                                        <div class="action-section">
                                            <div class="quantity">
                                                <span>{{ product.CART_COUNT }}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="lower-section">
                                        <div class="offer-message" v-if="showOfferMessage(product)">
                                            <span v-if="isBuyXGetXOffer(product)" class="info">
                                                <div class="img">
                                                    <img src="../../assets/images/pharmacy/Info.svg" />
                                                </div>
                                                {{ $t('buyXGetXOfferMessage', {
                                                    moreRequired:
                                                        product.REQUIRED_MORE_FOR_OFFER,
                                                    freeProducts: product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY
                                                }) }}
                                            </span>
                                            <template v-if="product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT">
                                                <span v-if="!isCriteriaMetForSpecialOffer(product)">
                                                    <div class="img">
                                                        <img src="../../assets/images/pharmacy/Info.svg" />
                                                    </div>
                                                    {{ $t('specialOfferMessage', {
                                                        moreRequired: formatProductPrice(product.OFFER_MIN_SPEND_AMOUNT -
                                                            product.TOTAL_PRICE_WITHOUT_DISCOUNT),
                                                    }) }}<span dir="ltr">
                                                        <img class="currency"
                                                            src="../../assets/images/pharmacy/Riyal_red.svg"
                                                            v-if="product.OFFER_DISCOUNT_TYPE !== 'percentage'" /> {{
                                                                product.OFFER_DISCOUNT_VALUE + (product.OFFER_DISCOUNT_TYPE ===
                                                                    'percentage' ?
                                                                    '%' : '') }}
                                                    </span> {{
                                                        $t('of') }}
                                                    <span class="link"
                                                        @click="goToFreeProductDetail(product.FREE_PRODUCT_ID)">{{
                                                            getLangSpecifiedString(product.FREE_PRODUCT_MEDICINE_NAME,
                                                                product.FREE_PRODUCT_ARABIC_NAME).split(' ')[0] }}</span>
                                                </span>
                                                <div class="eligible-product-detail"
                                                    v-else-if="!isDiscountProductAlreadyInTheCart(product)">
                                                    <span>
                                                        {{ $t('youAreEligibleFor') }} <span class="price" dir="ltr">
                                                            <img class="currency"
                                                                src="../../assets/images/pharmacy/Riyal_red.svg"
                                                                v-if="product.OFFER_DISCOUNT_TYPE !== 'percentage'" />
                                                            {{
                                                                product.OFFER_DISCOUNT_VALUE + (product.OFFER_DISCOUNT_TYPE
                                                                    ===
                                                                    'percentage'
                                                                    ? '%' : '')
                                                            }}</span> {{ $t('on') }} <span class="link"
                                                            @click="goToFreeProductDetail(product.FREE_PRODUCT_ID)">{{
                                                                getLangSpecifiedString(product.FREE_PRODUCT_MEDICINE_NAME,
                                                                    product.FREE_PRODUCT_ARABIC_NAME).split(' ')[0] }}</span>
                                                    </span>
                                                    <div class="add-btn" v-if="!freeProductLoading">
                                                        <button @click="addDiscountProductToCart(product)">{{ $t('add')
                                                            }}</button>
                                                    </div>
                                                    <div class="loader-section" v-else>
                                                        <div class="loader"></div>
                                                    </div>
                                                </div>
                                            </template>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <button class="submit-button" type="button" :disabled="!isValidForm()" @click="onSubmit">
                    {{ $t('confirm') }}
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import { mapActions } from 'vuex';
import { DELIVERY_TYPES } from '../../../constants/epharmacy';
import { userService } from '../../../services';

export default {
    props: {
        branches: { type: Array, default: [] }
    },
    data() {
        return {
            selectedBranchId: null
        }
    },
    methods: {
        ...mapActions("pharmacy", [
            "setDeliveryBranch",
            "removeDeliveryBranch",
        ]),
        onClose() {
            this.$emit('onClose')
        },
        isValidForm() {
            return !!this.selectedBranchId;
        },
        onSubmit() {
            if (this.isValidForm()) {
                const branch = this.branches.find(b => b.ID == this.selectedBranchId);
                if (branch) this.setDeliveryBranch(branch);
                this.onClose();
            }
        },
        areBuyAndFreeProductsSame(product) {
            return product.BUY_PRODUCT_ID === product.FREE_PRODUCT_ID
        },
        isBundleOffer(product) {
            return product.isBundle === true;
        },
        areBuyAndFreeProductsSame(product) {
            return product.sameBuyAndFree === true;
        },
        getCartByBranchId(branchId) {
            this.products = [];
            this.isLoading = true;
            EPharmacyService.getBranchesCart(branchId)
                .then((resp) => {
                    const { status, data = null } = resp.data;

                    if (status && data) {
                        this.currentCartBranchId = branchId;
                        let products = data.items;
                        products.sort((a, b) => {
                            const aId = a.OFFER_ID || -Infinity;
                            const bId = b.OFFER_ID || -Infinity;
                            return bId - aId;
                        })
                        this.products = products.map((product) => {
                            product.CART_COUNT = product.CART_QUANTITY;
                            if (this.isBundleOffer(product)) {
                                product.PRODUCT_IS_NO_STOCK = product.PRODUCT_IS_NO_STOCK || product.FREE_PRODUCT_IS_NO_STOCK;
                                if (!this.canIncreaseProductQuantity(product)) {
                                    product.PRODUCT_IS_NO_STOCK = 1;
                                }
                                for (let i = 0; i < product.CART_COUNT; i++) {
                                    let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
                                    let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
                                    if (this.areBuyAndFreeProductsSame(product)) {
                                        const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
                                        buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
                                    }
                                    product.STOCK_QUANTITY -= buyQuantityToDecrease;
                                    product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
                                }
                            } else {
                                product.STOCK_QUANTITY -= product.CART_COUNT;
                            }
                            return product;
                        });
                    }
                }).finally(() => this.isLoading = false)
        },
        isPreOrderItem(product) {
            return product.PRODUCT_IS_PRE_ORDER_ITEM
        },
        isBundleOffer(product) {
            return product.OFFER_ID && product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT
        },
        isFreeProductOfValueBasedDiscount(product) {
            return product.IS_SPECIAL_DISCOUNTED_PRODUCT && this.products.some(p => p.FREE_PRODUCT_ID === product.PRODUCT_ID);
        },
        showOfferMessage(product) {
            return product.REQUIRED_MORE_FOR_OFFER || product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT
        },
        isBuyXGetXOffer(product) {
            return product.OFFER_TYPE.match(/^BUY_(\d+)_GET_(\d+)$/)
        },

        isOfferAppliedOnProduct(product) {
            return this.isFreeProductOfValueBasedDiscount(product) || (product.OFFER_ID && ((product.CURRENT_FREE_PRODUCTS) || (product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) || (product.TOTAL_PRICE_WITHOUT_DISCOUNT != product.TOTAL_PRICE_AFTER_DISCOUNT)));
        },

        isProductInactive(product) {
            return product.PRODUCT_STATS === 0;
        },

        isProductOfferExpired(product) {
            return (product.OFFER_TYPE && product.OFFER_IS_ACTIVE == -1) || this.isProductInactive(product);
        },

        isProductPrescriptionRequired(product) {
            return (
                product.PRODUCT_PRESCRIPTION_REQUIRED || product.PRESCRIPTION_REQUIRED || product.FREE_PRODUCT_PRESCRIPTION_REQUIRED
            );
        },

        isProductOutOfStock(product) {
            return product.PRODUCT_IS_NO_STOCK || product.IS_NO_STOCK;
        },

        isAnyProductOutOfStock() {
            return this.cartProducts.some(
                (p) => p.PRODUCT_IS_NO_STOCK || p.IS_NO_STOCK);
        },

        areAllProductsOutOfStock() {
            return this.cartProducts.length && this.cartProducts.every((p) => p.PRODUCT_IS_NO_STOCK || p.IS_NO_STOCK)
        },
        isOfferedProduct(product) {
            return product.OFFER_ID || product.TOTAL_PRICE_AFTER_DISCOUNT !== product.TOTAL_PRICE_WITHOUT_DISCOUNT;
        },
        goToProductDetail({ PRODUCT_ID: id }) {
            this.$router.push({
                name: "Product Detail",
                query: { id },
            });
        },

        getProductImage(product) {
            if (this.isPreOrderItem(product) && product.IMAGES && product.IMAGES.length > 0) {
                return this.getPharmacyImageUrl(product.IMAGES[0]);
            }
            if (this.isBundleOffer(product)) {
                return product.OFFER_PRODUCT_IMAGE
                    ? this.getPharmacyImageUrl(product.OFFER_PRODUCT_IMAGE)
                    : require('../../assets/images/pharmacy/product-placeholder.png')
            } else {
                return product.IMAGE
                    ? this.getPharmacyImageUrl(product.IMAGE)
                    : require('../../assets/images/pharmacy/product-placeholder.png')
            }

        },

        onProductImageNotFound(event) {
            event.target.src = require('../../assets/images/pharmacy/product-placeholder.png')
        },

        offerTitle(product) {
            if (product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
                if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
                    return `${product.OFFER_DISCOUNT_VALUE}% ${this.$t('off')}`;
                } else {
                    return `${this.formatProductPrice(product.OFFER_DISCOUNT_VALUE)} ${this.$t('off')}`;

                }
            } else if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
                let tag = `<img src="${require('../../assets/images/pharmacy/Riyal_red.svg')}" alt="SAR" class="currency-icon" /> ${product.OFFER_DISCOUNT_VALUE}`;
                if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
                    tag = `${product.OFFER_DISCOUNT_VALUE}%`;
                }
                tag += ` ${this.$t('offOnSecondPc')}`;
                return tag;
                // return this.$t('bundleOffer')
            } else if (product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT || product.IS_SPECIAL_DISCOUNTED_PRODUCT) {
                return this.$t('specialOffer')
            } else {
                const result = (product.OFFER_TYPE || '').replace(/BUY_(\d+)_GET_(\d+)/, (_, x, y) => `${x} + ${y} ${this.$t('free')}`);
                return result;
            }
        },

        isDiscountedProduct(product) {
            return (
                product.TOTAL_PRICE_WITHOUT_DISCOUNT !=
                product.TOTAL_PRICE_AFTER_DISCOUNT
            );
        },
    },
    mounted() {
        const orderMode = userService.getOrderMode();
        const branch = userService.getDeliveryBranch();
        if (orderMode === DELIVERY_TYPES.PICKUP && branch) {
            const doesBranchExist = this.branches.find(b => b.ID == branch.ID)
            if (doesBranchExist) this.selectedBranchId = branch.ID;
        }
    }
}
</script>

<style lang="scss">
$green: #6ab654;
$ink: #2b4e66;
$border: #e6eaee;
$soft: #f4f6f8;

.offer-branches-listing {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 1000;

    .submit-button {
        width: 100%;
        height: 40px;
        border: none;
        border-radius: 200px;
        font-size: 14px;
        font-weight: 400;
        cursor: pointer;
        transition: all 0.2s;
        background: #6AB654 !important;
        /* border: 1px solid #6AB654 !important; */
        color: white !important;
        margin-top: 1rem;
    }

    .loader-section {
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        padding-top: 1em;

        .loader {
            width: 40px;
            height: 40px;
            border: 5px solid #6ab654;
            border-bottom-color: transparent;
            border-radius: 50%;
            display: inline-block;
            box-sizing: border-box;
            animation: rotation 1s linear infinite;
        }

        @keyframes rotation {
            0% {
                transform: rotate(0deg);
            }

            100% {
                transform: rotate(360deg);
            }
        }
    }

    .dialog {
        width: 420px;
        max-height: 50vh;
        background: #fff;
        border-radius: 20px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, .15);
        display: flex;
        flex-direction: column;
        gap: 1em;
        padding: 1em 0;

        .header-section {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 1.5rem;

            .left-section {
                color: black;

                .heading {
                    font-size: 18px;
                    font-weight: 600;
                }

                .description {
                    font-size: 12px;
                    font-weight: 400;
                }
            }

            .right-section {
                .close-icon {
                    width: 18px;
                    height: 18px;
                    display: inline-block;
                    color: #99A1AF;
                    /* base */
                    background-color: currentColor;
                    -webkit-mask-image: url('~@/assets/images/header/white-cross.svg');
                    mask-image: url('~@/assets/images/header/white-cross.svg');
                    -webkit-mask-repeat: no-repeat;
                    -webkit-mask-position: center;
                    -webkit-mask-size: contain;
                    mask-repeat: no-repeat;
                    mask-position: center;
                    mask-size: contain;
                }
            }
        }

        .content-section {
            width: 100%;
            padding: 0 1.5rem;
            overflow: auto;

            .branches-list {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 2em;

                .particular-branch {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;
                    padding: 1rem;
                    .upper-section {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                    }

                    .lower-section {
                        .products-listing {
                            width: 100%;
                            display: flex;
                            flex-direction: column;
                            gap: 1em;
                            padding-top: 1em;

                            .particular-product {
                                width: 100%;
                                border: 1px solid #e2e8f0;
                                padding: .5em 1em;
                                border-radius: 12px;

                                @media screen and (max-width: 535px) {
                                    gap: 10px;
                                }

                                .upper-section {
                                    width: 100%;
                                    display: flex;
                                    justify-content: space-between;
                                }

                                .lower-section {
                                    width: 100%;

                                    .offer-message {
                                        font-size: 14px;
                                        font-weight: 400;
                                        color: #DB2D2D;

                                        span {
                                            display: flex;
                                            gap: 7px;

                                            &.link {
                                                text-decoration: underline;
                                                cursor: pointer;
                                            }
                                        }
                                    }

                                    .eligible-product-detail {
                                        width: 100%;
                                        display: flex;
                                        gap: .5em;
                                        flex-wrap: wrap;

                                        .add-btn button {
                                            color: white;
                                            background: #6AB654;
                                            border-radius: 7px;
                                            border: none;
                                            outline: none;
                                            font-size: 14px;
                                            width: 52px;
                                            height: 26px;
                                        }
                                    }

                                    span {
                                        img.currency {
                                            width: 15px;
                                            height: 16px;
                                            margin-top: .5em;
                                            margin-right: -.3em;
                                        }
                                    }
                                }

                                .product-detail {
                                    display: flex;
                                    gap: 1em;
                                    align-items: center;

                                    .product-image {
                                        width: 70px;
                                        height: 65px;
                                        display: flex;
                                        align-items: center;
                                        cursor: pointer;

                                        img {
                                            max-width: 100%;
                                            max-height: 100%;
                                        }
                                    }

                                    .product-desc {
                                        display: flex;
                                        flex-direction: column;
                                        font-size: 14px;

                                        .presc-req {
                                            color: #ff6b6b;
                                        }

                                        .no-stock {
                                            color: crimson;
                                        }

                                        /* gap: .5em; */

                                        .product-title {
                                            font-size: 14px;
                                            font-weight: 400;
                                            color: #1e445c;
                                        }

                                        .product-stock {
                                            color: #6AB654;
                                            font-size: 10px;
                                        }

                                        .product-stock-empty {
                                            color: #DB2D2D;
                                            font-size: 10px;
                                        }

                                        .offer-detail {
                                            font-size: 12px;
                                            font-weight: 400;
                                            color: #DB2D2D;
                                            display: flex;
                                            gap: 7px;

                                            .img {
                                                width: 15px;
                                                height: 16px;

                                                img {
                                                    width: 100%;
                                                    height: 100%;
                                                }
                                            }
                                        }

                                        .product-price {
                                            font-size: 16px;
                                            font-weight: 400;
                                            color: #DB2D2D;
                                            display: flex;
                                            align-items: center;
                                            gap: 0.5em;

                                            &.black {
                                                color: black;
                                            }

                                            span {
                                                display: flex;
                                                gap: 5px;
                                                direction: ltr !important;

                                                .img {
                                                    width: 15px;
                                                    height: 16px;

                                                    img {
                                                        width: 100%;
                                                        height: 100%;
                                                    }
                                                }
                                            }


                                            span.strike {
                                                text-decoration: line-through;
                                                color: rgb(196, 189, 189);
                                            }
                                        }
                                    }
                                }

                                .action-section {
                                    display: flex;
                                    flex-direction: column;
                                    gap: 1em;

                                    .add-remove-section {
                                        display: flex;
                                        gap: 0.5em;
                                        align-items: center;
                                        justify-content: flex-end;

                                        button {
                                            width: 25px;
                                            height: 25px;
                                            display: flex;
                                            justify-content: center;
                                            align-items: center;
                                            background: #6ab654;
                                            color: white;
                                            border-radius: 2px;
                                            border: none;
                                            outline: none;
                                        }
                                    }

                                    .delete-icon {
                                        display: flex;
                                        justify-content: flex-end;
                                        cursor: pointer;
                                        /* width: 25px;
              height: 24px;

              img {
                width: 100%;
                height: 100%;
              } */
                                    }

                                    .quantity-section {
                                        display: flex;
                                        gap: 1em;
                                        align-items: center;

                                        &.margin {
                                            margin-top: 2em;
                                        }

                                        @media screen and (max-width: 535px) {
                                            flex-direction: column;
                                            gap: 3px;
                                        }

                                        .free-quantity {
                                            color: #6ab654;
                                            font-size: 16px;
                                            font-weight: 400;
                                        }

                                        .operator {
                                            width: 26px;
                                            height: 26px;
                                            border-radius: 6px;
                                            display: flex;
                                            justify-content: center;
                                            align-items: center;
                                            border: 1px solid var(--theme-default);
                                            font-size: 16px;
                                            color: var(--theme-default);
                                            cursor: pointer;

                                            &.disabled {
                                                opacity: 0.5;
                                                cursor: not-allowed;
                                            }
                                        }

                                        .quantity {
                                            width: 15px;
                                            font-size: 16px;
                                            font-weight: 400;
                                            color: #090909;
                                            padding-bottom: 0.5em;
                                        }
                                    }
                                }
                            }

                            .add-more-btn {
                                width: 100%;

                                button {
                                    width: 100%;
                                    height: 56px;
                                    font-size: 16px;
                                    font-weight: 400;
                                    color: var(--theme-default);
                                    border: 2px solid var(--theme-default);
                                    border-radius: 9px;
                                    background: transparent;
                                    outline: none;
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
</style>