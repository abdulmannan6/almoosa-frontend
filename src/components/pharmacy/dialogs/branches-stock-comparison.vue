<template>
    <div class="branches-stock-comparison-main">
        <div class="dialog">
            <div class="header-section">
                <div class="left-section">
                    <div class="heading">
                        <span>{{ $t('changingBranch') }}</span>
                    </div>
                </div>
                <div class="right-section">
                    <span class="close-icon cp" aria-hidden="true" @click="onKeepCurrentBranch"></span>
                </div>
            </div>

            <div class="content-section">
                <div class="branches-list">
                    <div class="particular-branch" v-for="cart of carts">
                        <div class="upper-section">
                            <div class="left-section">
                                <div class="branch-type">
                                    {{ cart.branch.isCurrent ? $t('currentBranch') : $t('newBranch') }}
                                </div>
                                <div class="branch-name">{{ getLangSpecifiedString(cart.branch.NAME_EN,
                                    cart.branch.NAME_AR) }}</div>
                            </div>
                            <div class="right-section">
                                <div class="dropdown-icon" :class="{ isOpen: cart.isDropdownOpen }"
                                    @click="toggleProductsDropdown(cart)">
                                    <img src="../../../assets/images/pharmacy/arrow-down.svg" alt="">
                                </div>
                            </div>
                        </div>
                        <div class="lower-section" v-if="cart.isDropdownOpen">
                            <div class="products-listing" v-if="cart.products.length">
                                <div class="particular-product" v-for="product of cart.cartProducts">
                                    <div class="upper-section">
                                        <div class="product-detail">
                                            <div class="product-image">
                                                <template
                                                    v-if="product.IMAGE || product.OFFER_PRODUCT_IMAGE || (product.IMAGES && product.IMAGES.length)">
                                                    <img :src="getProductImage(product)" alt="" />
                                                </template>
                                                <template v-else>
                                                    <img :src="require('../../../assets/images/pharmacy/product-placeholder.png')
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
                                                <div class="offer-detail" v-if="isOfferedProduct(product) && !isProductOutOfStock(product)">
                                                    <div class="img">
                                                        <img src="../../../assets/images/pharmacy/offer-icon.svg">
                                                    </div>
                                                    <div class="detail-section" dir="ltr">
                                                        <div class="img"
                                                            v-if="product.OFFER_TYPE === 'FLAT_DISCOUNT' && product.OFFER_DISCOUNT_TYPE === 'flat'">
                                                            <img src="../../../assets/images/pharmacy/Riyal_red.svg" />
                                                        </div>
                                                        <template v-if="!isBundleOffer(product)">
                                                            {{ offerTitle(product) }}
                                                        </template>
                                                        <div v-else-if="isBundleOffer(product)"
                                                            v-html="offerTitle(product)"></div>
                                                    </div>
                                                </div>

                                                <span class="presc-req no-stock" v-if="isProductOutOfStock(product)">
                                                    {{ $t("outOfStock") }}
                                                </span>
                                                <!-- <span class="presc-req"
                                                    v-else-if="isProductPrescriptionRequired(product)">
                                                    {{ $t("prescriptionReq") }}
                                                </span> -->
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
                                                                    src="../../../assets/images/pharmacy/Riyal_red.svg"
                                                                    alt="" v-if="isOfferAppliedOnProduct(product)">
                                                                <img class="currency"
                                                                    src="../../../assets/images/pharmacy/Riyal_black.svg"
                                                                    alt="" v-else>
                                                            </div>
                                                            {{ formatProductPrice(product.TOTAL_PRICE_AFTER_DISCOUNT) }}
                                                        </span>
                                                        <span :class="{ strike: isDiscountedProduct(product) }">
                                                            <div class="img" v-if="!isDiscountedProduct(product)">
                                                                <img class="currency"
                                                                    src="../../../assets/images/pharmacy/Riyal_red.svg"
                                                                    alt="" v-if="isOfferAppliedOnProduct(product)">
                                                                <img class="currency"
                                                                    src="../../../assets/images/pharmacy/Riyal_black.svg"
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
                                            <span></span>
                                            <span></span>
                                            <div class="quantity-section w200" v-if="
                                                !isProductOutOfStock(product) &&
                                                !isProductOfferExpired(product)
                                            ">
                                                <div class="quantity">
                                                    <span>{{ product.CART_COUNT }}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="lower-section">
                                        <div class="offer-message" v-if="showOfferMessage(product) && !isProductOutOfStock(product)">
                                            <span v-if="isBuyXGetXOffer(product)" class="info">
                                                <div class="img">
                                                    <img src="../../../assets/images/pharmacy/Info.svg" />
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
                                                        <img src="../../../assets/images/pharmacy/Info.svg" />
                                                    </div>
                                                    {{ $t('specialOfferMessage', {
                                                        moreRequired: formatProductPrice(product.OFFER_MIN_SPEND_AMOUNT -
                                                            product.TOTAL_PRICE_WITHOUT_DISCOUNT),
                                                    }) }}<span dir="ltr">
                                                        <img class="currency"
                                                            src="../../../assets/images/pharmacy/Riyal_red.svg"
                                                            v-if="product.OFFER_DISCOUNT_TYPE !== 'percentage'" /> {{
                                                                product.OFFER_DISCOUNT_VALUE + (product.OFFER_DISCOUNT_TYPE ===
                                                                    'percentage' ? '%' : '') }}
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
                                                                src="../../../assets/images/pharmacy/Riyal_red.svg"
                                                                v-if="product.OFFER_DISCOUNT_TYPE !== 'percentage'" />
                                                            {{
                                                                product.OFFER_DISCOUNT_VALUE + (product.OFFER_DISCOUNT_TYPE
                                                                    === 'percentage' ? '%' : '')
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
                <div class="bottom-section">
                    <div class="description">{{ $t('cartPricesUpdationNote') }}</div>
                    <div class="submit-buttons">
                        <button class="current" @click="onKeepCurrentBranch">{{ $t('keepCurrentBranch') }}</button>
                        <button @click="onChangeBranch">{{ $t('changeBranch') }}</button>
                    </div>
                    <div class="offers-section">
                        <div class="description">
                            {{ $t('eachBranchOffersNote') }}
                        </div>
                        <div class="description hiperlink" @click="goToOffers">{{ $t('viewAllBranchOffers') }}</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapActions, mapGetters } from 'vuex';
import { OFFER_TYPES, ROUTE_NAMES } from '../../../constants/epharmacy';
import { userService } from '../../../services';

export default {
    data() {
        return {
            carts: [],
            OFFER_TYPES: OFFER_TYPES
        }
    },
    methods: {
        ...mapActions("pharmacy", [
            "setDeliveryBranch",
            "removeDeliveryBranch",
            'removeComparisonCarts',
            'removeMyCart'
        ]),
        goToOffers(){
            this.onKeepCurrentBranch();
            this.$router.push({name: ROUTE_NAMES.OFFERS_LISTING})
        },
        onKeepCurrentBranch() {
            this.removeComparisonCarts();
            this.toggleStockComparisonDialog();
        },
        isValidForm() {
            return !!this.selectedBranchId;
        },
        onSubmit() {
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
        doesProductContainOffer(product){
            return product.OFFER_ID;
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
                    : require('../../../assets/images/pharmacy/product-placeholder.png')
            } else {
                return product.IMAGE
                    ? this.getPharmacyImageUrl(product.IMAGE)
                    : require('../../../assets/images/pharmacy/product-placeholder.png')
            }

        },

        onProductImageNotFound(event) {
            event.target.src = require('../../../assets/images/pharmacy/product-placeholder.png')
        },

        offerTitle(product) {
            if (product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
                if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
                    return `${product.OFFER_DISCOUNT_VALUE}% ${this.$t('off')}`;
                } else {
                    return `${this.formatProductPrice(product.OFFER_DISCOUNT_VALUE)} ${this.$t('off')}`;

                }
            } else if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
                let tag = `<img src="${require('../../../assets/images/pharmacy/Riyal_red.svg')}" alt="SAR" class="currency-icon" /> ${product.OFFER_DISCOUNT_VALUE}`;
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
        getCalcCartProducts(products) {
            return products.map((product) => {
                if (product.PRODUCT_IS_PRE_ORDER_ITEM) {
                    const viewCharge = Number(product.VIEWPRODUCT_CHARGE) || 0;
                    const prodPrice = Number(product.PRODUCT_PRICE) || 0;
                    const stockPrice = Number(product.STOCK_SELLING_PRICE) || 0;

                    product.STOCK_SELLING_PRICE = viewCharge > 0
                        ? viewCharge
                        : (prodPrice > 0 ? prodPrice : stockPrice);
                }
                const {
                    OFFER_DISCOUNT_VALUE = 0,
                    OFFER_DISCOUNT_TYPE = "flat",
                    CART_COUNT,
                    OFFER_TYPE = null,
                } = product;
                if (product.OFFER_ID && this.isBuyXGetXOffer(product)) {
                    const match = product.OFFER_TYPE.match(/BUY_(\d+)_GET_(\d+)/);
                    product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY = match[1] ? parseInt(match[1]) : 0;
                    product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY = match[2] ? parseInt(match[2]) : 0;
                    const offerPair = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY + product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
                    const currentBoughtOffers = Math.floor(product.CART_COUNT / offerPair);
                    const moreProductsToBuyForNextOffer = (currentBoughtOffers + 1) * offerPair - product.CART_COUNT
                    product.REQUIRED_MORE_FOR_OFFER = moreProductsToBuyForNextOffer !== offerPair ? moreProductsToBuyForNextOffer : 0;
                    product.CURRENT_FREE_PRODUCTS = currentBoughtOffers * product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
                }

                if (product.OFFER_TYPE !== OFFER_TYPES.BUNDLE_DISCOUNT) {
                    product["STOCK_PRICE_X_QUANTITY"] = +product.STOCK_SELLING_PRICE * (+CART_COUNT - (product.CURRENT_FREE_PRODUCTS || 0));
                    const obseleteStockXPriceX = +product.STOCK_SELLING_PRICE * +CART_COUNT;
                    product["TOTAL_PRICE_AFTER_DISCOUNT"] = product.STOCK_PRICE_X_QUANTITY;
                    product["TOTAL_PRICE_WITHOUT_DISCOUNT"] = product["STOCK_PRICE_X_QUANTITY"] +
                        ((product.STOCK_VAT_PERCENTAGE
                            ? product.STOCK_VAT_PERCENTAGE / 100
                            : 0) *
                            product["STOCK_PRICE_X_QUANTITY"]);

                    if (product.CURRENT_FREE_PRODUCTS) {
                        product.OBSELETE_PRE_OFFER_PRICE = obseleteStockXPriceX + (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100 : 0) * obseleteStockXPriceX;
                    } else if ('OBSELETE_PRE_OFFER_PRICE' in product) {
                        delete product.OBSELETE_PRE_OFFER_PRICE;
                    }
                }


                if (product.OFFER_ID) {
                    if (OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
                        if (OFFER_DISCOUNT_TYPE === "percentage") {
                            product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
                                (+OFFER_DISCOUNT_VALUE / 100) *
                                product["TOTAL_PRICE_AFTER_DISCOUNT"];
                        } else {
                            product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
                                +OFFER_DISCOUNT_VALUE * CART_COUNT;
                        }
                        if (product["TOTAL_PRICE_AFTER_DISCOUNT"] < 0) {
                            product["TOTAL_PRICE_AFTER_DISCOUNT"] = 0;
                        }
                    } else if (product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT) {
                        let purchaseAmount = 0;
                        let minSpendAmount = 0;
                        this.products.forEach((p) => {
                            if (p.OFFER_ID === product.OFFER_ID) {
                                purchaseAmount += p.TOTAL_PRICE_WITHOUT_DISCOUNT;
                                minSpendAmount = p.OFFER_MIN_SPEND_AMOUNT;
                            }
                        });

                        if (purchaseAmount >= minSpendAmount) {
                            delete product.REQUIRED_MORE_FOR_OFFER;
                            const discountedProduct = this.isDiscountProductAlreadyInTheCart(product);
                            if (discountedProduct) {
                                if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
                                    discountedProduct.SPECIAL_DISCOUNT = (discountedProduct.STOCK_SELLING_PRICE) *
                                        (product.OFFER_DISCOUNT_VALUE / 100);
                                } else {
                                    discountedProduct.SPECIAL_DISCOUNT = product.OFFER_DISCOUNT_VALUE;
                                }
                                discountedProduct.IS_SPECIAL_DISCOUNTED_PRODUCT = true;
                                if ('TOTAL_PRICE_AFTER_DISCOUNT' in discountedProduct) {
                                    discountedProduct.TOTAL_PRICE_AFTER_DISCOUNT -= discountedProduct.SPECIAL_DISCOUNT;
                                }
                            }
                        } else {
                            const discountedProduct = this.isDiscountProductAlreadyInTheCart(product);
                            if (discountedProduct && 'IS_SPECIAL_DISCOUNTED_PRODUCT' in discountedProduct) {
                                delete discountedProduct.IS_SPECIAL_DISCOUNTED_PRODUCT;
                                delete discountedProduct.SPECIAL_DISCOUNT;
                            }
                            product.REQUIRED_MORE_FOR_OFFER = minSpendAmount - product.TOTAL_PRICE_WITHOUT_DISCOUNT;
                        }
                    } else if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
                        product.TOTAL_PRICE_WITHOUT_DISCOUNT = 0;
                        product.TOTAL_PRICE_AFTER_DISCOUNT = 0;
                        product.STOCK_VAT_AMOUNT = 0;
                        let totalAmount = 0;
                        let buyProductVatAmount = 0;
                        let freeProductVatAmount = 0;
                        let buyProductAmount = 0;
                        let freeProductAmount = 0;
                        let freeProductOriginalAmount = 0;
                        const buyQuantity = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY * product.CART_COUNT;
                        const freeQuantity = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY * product.CART_COUNT;
                        buyProductAmount = buyQuantity * product.STOCK_SELLING_PRICE;
                        if (product.STOCK_VAT_PERCENTAGE) {
                            buyProductVatAmount = (buyProductAmount * (product.STOCK_VAT_PERCENTAGE / 100));
                            buyProductAmount += buyProductVatAmount
                        }
                        freeProductAmount = freeQuantity * product.FREE_PRODUCT_STOCK_SELLING_PRICE;
                        freeProductOriginalAmount = freeProductAmount;
                        if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
                            freeProductAmount -= freeProductAmount * (product.OFFER_DISCOUNT_VALUE / 100);
                        } else {
                            freeProductAmount -= (product.OFFER_DISCOUNT_VALUE * freeQuantity);
                        }

                        freeProductAmount = freeProductAmount >= 0 ? freeProductAmount : 0;
                        if (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE) {
                            freeProductVatAmount = (freeProductAmount * (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE / 100));
                            freeProductOriginalAmount += (freeProductOriginalAmount * (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE / 100))
                            freeProductAmount += freeProductVatAmount
                        }
                        totalAmount = freeProductAmount + buyProductAmount;
                        product.TOTAL_PRICE_WITHOUT_DISCOUNT = freeProductOriginalAmount + buyProductAmount;
                        product.TOTAL_PRICE_AFTER_DISCOUNT = totalAmount;
                        product.STOCK_VAT_AMOUNT += (buyProductVatAmount + freeProductVatAmount);
                    }
                } else if (product.IS_SPECIAL_DISCOUNTED_PRODUCT && this.doesSpecialProductsExistAgainstFreeProduct(product)) {
                    product["TOTAL_PRICE_AFTER_DISCOUNT"] -= product.SPECIAL_DISCOUNT;
                }

                if (product.OFFER_TYPE !== OFFER_TYPES.BUNDLE_DISCOUNT) {
                    product["STOCK_VAT_AMOUNT"] =
                        (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100
                            : 0) * product["TOTAL_PRICE_AFTER_DISCOUNT"];
                    product["TOTAL_PRICE_AFTER_DISCOUNT"] += product.STOCK_VAT_AMOUNT;
                }

                if (product.TOTAL_PRICE_AFTER_DISCOUNT < 0) {
                    product.TOTAL_PRICE_AFTER_DISCOUNT = 0;
                }

                if (product.TOTAL_PRICE_WITHOUT_DISCOUNT < 0) {
                    product.TOTAL_PRICE_WITHOUT_DISCOUNT = 0;
                }

                if (!product["STOCK_VAT_AMOUNT"]) {
                    product["STOCK_VAT_AMOUNT"] = 0;
                }

                return product;
            })
        },
        toggleProductsDropdown(cart) {
            cart.isDropdownOpen = !cart.isDropdownOpen;
            this.carts = [...this.carts];
        },
        simplifyProducts(products) {
            return products.map((product) => {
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
        },
        onChangeBranch(){
            const newCart = this.carts.find(c => !c.branch.isCurrent);
            this.setDeliveryBranch(newCart.branch);
            this.removeComparisonCarts();
            this.removeMyCart();
            this.toggleStockComparisonDialog();
        }
    },
    computed: {
        ...mapGetters('pharmacy', ['comparisonCarts'])
    },
    mounted() {
        const currentBranch = userService.getDeliveryBranch();
        this.carts = this.comparisonCarts.map((cart) => {
            cart.branch.isCurrent = currentBranch.ID == cart.branch.ID;
            const products = cart.branch.isCurrent ? cart.products.filter(i => this.doesProductContainOffer(i)) : cart.products;
            const simplifiedProducts = this.simplifyProducts(products);
            cart.cartProducts = this.getCalcCartProducts(simplifiedProducts);
            cart.isDropdownOpen = true;
            return cart;
        })
    }
}
</script>

<style lang="scss">
$green: #6ab654;
$ink: #2b4e66;
$border: #e6eaee;
$soft: #f4f6f8;

.branches-stock-comparison-main {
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
        width: 500px;
        max-height: 90vh !important;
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
                gap: 1rem;

                .particular-branch {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: .5rem;
                    padding: .5rem 1rem;
                    border: 1px solid lightgray;
                    border-radius: 8px;

                    .upper-section {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;

                        .left-section {
                            font-size: 14px;

                            .branch-type {
                                font-weight: 600;
                            }

                            .branch-name {
                                color: #6AB654;
                            }
                        }

                        .right-section {
                            .dropdown-icon {
                                cursor: pointer;

                                &.isOpen {
                                    rotate: 180deg;
                                }
                            }
                        }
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
                                background: #F9FAFB;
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

                                        .quantity {
                                            font-size: 16px;
                                            font-weight: 500;
                                            color: $green;
                                            padding-bottom: 0.5em;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        .bottom-section{
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 1em;
            padding-top: .5rem;

            .description{
                color: #6A7282;
                font-size: 12px;
                font-weight: 400;
                text-align: center;

                &.hiperlink{
                    color: #6AB654;
                    text-align: center;
                    text-decoration: underline;
                    cursor: pointer;
                }
            }

            .offers-section{
                width: 100%;
                display: flex;
                flex-direction: column;
                /* gap: .5em; */
                padding-bottom: .5rem;
            }

            .submit-buttons{
                width: 100%;
                display: flex;
                justify-content: space-between;
                gap: 1.5rem;

                button{
                    width: 50%;
                    height: 35px;
                    border-radius: 7px;
                    font-size: 12px;
                    color: white;
                    background: $green;
                    border: none;
                    outline: none;

                    &.current{
                        border: 1px solid black;
                        color: black;
                        background: transparent;
                    }
                }
            }
        }
    }
}
</style>