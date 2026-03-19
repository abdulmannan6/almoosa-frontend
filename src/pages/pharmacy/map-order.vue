<template>
    <div class="select-location-map">
        <div class="map-wrapper">
            <div class="map-canvas">
                <GmapMap :center="center" :zoom="zoom" map-type-id="roadmap" :options="{ fullscreenControl: false }"
                    style="display:block; width: 100%; height: 100%">
                    <template v-if="branchMarkers.length">
                        <GmapMarker v-for="(marker, index) of branchMarkers" :key="index"
                            :position="{ lat: marker.lat, lng: marker.lng }" :icon="marker.icon" :clickable="true"
                            :draggable="false" @click="onClickMarker(marker)" />
                        <GmapInfoWindow v-if="selectedMarker"
                            :position="{ lat: selectedMarker.lat, lng: selectedMarker.lng }" :opened="true"
                            @closeclick="selectedMarker = null">
                            <div class="branch-detail">
                                <span class="distance">
                                    <template v-if="userLocation.lat && userLocation.long">
                                        {{ selectedMarker.distance }} KM
                                    </template>
                                </span>
                                <span class="branch-name">
                                    {{ getLangSpecifiedString(selectedMarker.NAME_EN, selectedMarker.NAME_AR) }}
                                </span>
                                <!-- <span class="city">
                                    {{ getLangSpecifiedString(selectedMarker.CITY.NAME_EN, selectedMarker.CITY.NAME_AR)
                                    }}
                                </span> -->
                            </div>
                        </GmapInfoWindow>
                    </template>
                </GmapMap>
            </div>
        </div>

        <div class="panel">
            <div class="panel-header">
                <button class="back-btn" @click="$router.back()">
                    <span class="icon-dark" aria-hidden="true"></span>
                </button>
                <span>{{ $t('selectBranch') }}</span>
            </div>

            <div class="legend" v-if="!isHomeDeliveryMode() && !isPreOrderCase">
                <div class="pill available"><span class="dot"></span>{{ $t('available') }}</div>
                <div class="pill partially"><span class="dot"></span>{{ $t('partiallyAvailable') }}</div>
                <div class="pill out"><span class="dot"></span>{{ $t('outOfStock') }}</div>
            </div>

            <div class="section-title">{{ isHomeDeliveryMode() ? $t('selectDeliveryStore') : $t('selectPickupStore') }}
            </div>
            <div class="section-sub">{{ $t('choosePharmacyFromListOrMap') }}</div>

            <div class="store-list" v-if="branches.length">
                <label v-for="(branch) in branches" :key="branch.id" class="store-card"
                    :class="{ selected: isBranchSelected(branch.id) }">
                    <div class="store-top">
                        <input class="sr-only" type="radio" name="branch" :value="branch.id" @change="onSelectBranch"
                            v-model="selectedBranchId" />
                        <div class="select-dot" :class="{ active: isBranchSelected(branch.id) }"></div>
                        <template v-if="userLocation.lat && userLocation.long">
                            <div class="distance">{{ branch.distance }} km</div>
                            <div v-if="branch.nearest" class="nearest">{{ $t('nearestToYou') }}</div>
                        </template>
                        <div class="direction-btn" v-if="!isHomeDeliveryMode()">
                            <button @click="getDirections(branch)">{{ $t('getDirections') }}</button>
                        </div>
                        <div class="status" v-if="!isHomeDeliveryMode() && !isPreOrderCase"
                            :class="showLocalBranchStatus(branch.id) ? selectedBranchStatus.class : branch.status">
                            <span class="dot"></span>
                            <span>{{ showLocalBranchStatus(branch.id) ? $t(selectedBranchStatus.label) :
                                $t(branch.statusLabel) }}</span>
                        </div>

                    </div>
                    <div class="store-name">{{ getLangSpecifiedString(branch.NAME_EN, branch.NAME_AR) }}</div>
                    <div class="store-meta">
                        <div class="left-side">
                            <!-- <span class="city-name">{{ getLangSpecifiedString(branch.CITY.NAME_EN, branch.CITY.NAME_AR)
                                }}</span> -->
                            <!-- <span class="days">{{ branch.days }}</span> -->
                        </div>

                        <div class="actions" v-if="showExpandBtn(branch.id) && !isPreOrderCase">
                            <button type="button" class="view-products" @click="toggleExpand(branch)">
                                {{ branch.expanded ? ($t('hideProducts')) : ($t('viewProducts')) }}
                                <span class="caret">{{ branch.expanded ? '▴' : '▾' }}</span>
                            </button>
                        </div>
                    </div>

                    <div class="products-section" v-if="branch.expanded">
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
                                            <span class="presc-req no-stock" v-else-if="isOfferNotAvailable(product)">
                                                {{ $t("offerNotAvailableOnBranch") }}
                                            </span>
                                            <span class="presc-req" v-else-if="isProductPrescriptionRequired(product)">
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
                                                v-if="!isProductOutOfStock(product) && !product.FREE_PRODUCT_IS_NO_STOCK && !isProductOfferExpired(product) && !isOfferNotAvailable(product)">
                                                <div class="product-price"
                                                    :class="{ 'black': !isOfferAppliedOnProduct(product) }">
                                                    <span v-if="isDiscountedProduct(product)">
                                                        <!-- {{ $t("SAR") }} -->
                                                        <div class="img">
                                                            <img class="currency"
                                                                src="../../assets/images/pharmacy/Riyal_red.svg" alt=""
                                                                v-if="isOfferAppliedOnProduct(product)">
                                                            <img class="currency"
                                                                src="../../assets/images/pharmacy/Riyal_black.svg"
                                                                alt="" v-else>
                                                        </div>
                                                        {{ formatProductPrice(product.TOTAL_PRICE_AFTER_DISCOUNT) }}
                                                    </span>
                                                    <span :class="{ strike: isDiscountedProduct(product) }">
                                                        <div class="img" v-if="!isDiscountedProduct(product)">
                                                            <img class="currency"
                                                                src="../../assets/images/pharmacy/Riyal_red.svg" alt=""
                                                                v-if="isOfferAppliedOnProduct(product)">
                                                            <img class="currency"
                                                                src="../../assets/images/pharmacy/Riyal_black.svg"
                                                                alt="" v-else>
                                                        </div>

                                                        {{ formatProductPrice(product.TOTAL_PRICE_WITHOUT_DISCOUNT) }}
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
                                                <div class="product-coupon-field" v-if="hasProductCoupon(product)">
                                                    <div class="coupon-min-quantity-note" v-if="productCouponMinQtyDisplay(product) !== null">
                                                        {{ $t("couponMinQuantityCard", { min: productCouponMinQtyDisplay(product) }) }}
                                                    </div>
                                                    <div class="field-container">
                                                        <div class="field-part readonly">
                                                            <input type="text" :value="product.COUPON_CODE" readonly disabled />
                                                        </div>
                                                        <div class="apply-btn" v-if="!isCouponAppliedOnProduct(product)">
                                                            <button @click="applyProductCoupon(product)">
                                                                {{ $t("apply") }}
                                                            </button>
                                                        </div>
                                                        <div class="remove-btn" v-if="isCouponAppliedOnProduct(product)">
                                                            <button @click="removeProductCoupon(product)">
                                                                {{ $t("remove") }}
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div class="after-coupon-price">
                                                        <!-- Show expired message without badge when coupon is expired -->
                                                        <div v-if="isProductCouponExpired(product)" class="price-wrapper after-coupon-badge">
                                                            <div class="expire-text">
                                                                {{ $t("couponExpired") }}
                                                            </div>
                                                        </div>
                                                        <!-- Show normal badge with price when coupon is valid and applied -->
                                                        <div class="price-wrapper after-coupon-badge"
                                                            v-else-if="hasProductCoupon(product) && isCouponAppliedOnProduct(product)">
                                                            <div class="price">
                                                                <img src="../../assets/images/pharmacy/Riyal_red.svg" alt="" />
                                                                {{ formatProductPrice(product.PRICE_AFTER_COUPON) }}
                                                            </div>
                                                            <div class="after-coupon-text">
                                                                {{ $t("after-coupon") }}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </template>
                                        </div>
                                    </div>
                                    <div class="action-section">
                                        <div class="add-remove-section">
                                            <div class="delete-icon" @click="removeFromCart(product.CART_ID, index)">
                                                <img src="../../assets/images/pharmacy/delete-icon.svg" alt="" />
                                            </div>
                                        </div>
                                        <div class="quantity-section w200" v-if="
                                            !productId &&
                                            !isProductOutOfStock(product) &&
                                            !isProductOfferExpired(product)
                                        ">
                                            <div class="operator" @click="decreaseProductQuantity(product)"
                                                :class="{ disabled: !canDecreaseProductQuantity(product) }">
                                                -
                                            </div>
                                            <div class="quantity">
                                                <span>{{ product.CART_COUNT }}</span>
                                            </div>
                                            <div class="operator" @click="increaseProductQuantity(product)">
                                                +
                                            </div>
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
                                                            v-if="product.OFFER_DISCOUNT_TYPE !== 'percentage'" /> {{
                                                                product.OFFER_DISCOUNT_VALUE + (product.OFFER_DISCOUNT_TYPE ===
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
                        <div class="loader-section" v-else-if="isLoading && !products.length">
                            <div class="loader"></div>
                        </div>
                    </div>


                </label>
            </div>

            <div class="loader-section" v-else-if="isLoading && !branches.length">
                <div class="loader"></div>
            </div>

            <button class="confirm" @click="onSubmit" :disabled="!selectedBranchId">
                {{ $t('confirmLocation') }}
            </button>
        </div>
    </div>
</template>

<script>
import * as VueGoogleMaps from 'vue2-google-maps'
import { EPharmacyService } from '../../services/e-pharmacy.service'
import { userService } from '../../services'
import { mapActions } from 'vuex'
import { DELIVERY_TYPES, OFFER_TYPES, ROUTE_NAMES, BRANCH_STOCK_STATUSES, GMAP_MARKER_COLORS, getCouponMinProductQuantityForDisplay } from '../../constants/epharmacy'

export default {
    name: 'map-order',
    components: {
        GmapMap: VueGoogleMaps.Map,
        GmapMarker: VueGoogleMaps.Marker,
        GmapAutocomplete: VueGoogleMaps.Autocomplete,
        GmapInfoWindow: VueGoogleMaps.InfoWindow
    },
    data() {
        return {
            center: { lat: 24.7136, lng: 46.6753 },
            zoom: 13,
            geocoder: null,
            addressText: '',
            addressType: 'other',
            otherType: '',
            autocompleteOptions: { fields: ['formatted_address', 'geometry', 'address_components'] },
            branches: [],
            selectedBranchId: null,
            expanded: {},
            storeProducts: {},
            isLoading: false,
            userLocation: { lat: null, long: null },
            currentCartBranchId: null,
            products: [],
            productId: null,
            selectedMarker: null,
            pickupDistanceLimit: 0,
            cartTimeout: null,
            OFFER_TYPES: OFFER_TYPES,
            freeProductLoading: false
        }
    },
    methods: {
        ...mapActions("pharmacy", [
            "setCart",
            "addCartProduct",
            "removeCartProduct",
            "setDeliveryBranch",
            "setOrderMode",
            "setUserLocation"
        ]),
        ...mapActions("user", ["toggleAuthDialog"]),
        doesSpecialProductsExistAgainstFreeProduct(product) {
            return this.products.some(p => p.FREE_PRODUCT_ID === product.PRODUCT_ID);
        },
        isOfferNotAvailable(product) {
            return this.isBundleOffer(product) && !product.IS_OFFER_AVAILABLE_ON_BRANCH;
        },
        isAnyOfferNotAvailable() {
            return this.cartProducts.some(p => this.isOfferNotAvailable(p));
        },
        clearCartTimeout() {
            if (this.cartTimeout) {
                clearTimeout(this.cartTimeout);
            }
        },
        isPickupBranchWithinRange(branch) {
            return this.pickupDistanceLimit >= branch.DISTANCE_KM;
        },
        onSelectBranch(event) {
            const { checked, value } = event.target;
            if (checked) {
                this.unExpandAllBranches();
                this.getCartByBranchId(+value);
            }
        },
        onClickMarker(marker) {
            this.selectedMarker = marker;
        },
        showProductQuantity(product) {
            return (product.STOCK_QUANTITY || 0) > 0;
        },
        showExpandBtn(branchId) {
            const orderMode = userService.getOrderMode();
            return branchId == this.selectedBranchId && !this.isHomeDeliveryMode();
        },
        isHomeDeliveryMode() {
            const orderMode = userService.getOrderMode();
            return orderMode === DELIVERY_TYPES.HOME_DELIVERY;
        },
        getDirections(branch) {
            const { LAT, LNG } = branch;
            const origin = `${this.userLocation.lat},${this.userLocation.long}`;
            const destination = `${LAT},${LNG}`;
            const url = `https://www.google.com/maps/dir/?api=1&origin=${this.doesUserLocationExist() ? origin : 'Current+Location'}&destination=${destination}&travelmode=driving`
            window.open(url, '_blank');
        },
        doesUserLocationExist() {
            return this.userLocation.lat && this.userLocation.long;
        },
        unExpandAllBranches() {
            this.branches = [...this.branches.map((branch) => {
                branch.expanded = false;
                return branch;
            })];
        },
        showLocalBranchStatus(branchId) {
            return this.isBranchSelected(branchId) && this.products.length;
        },
        isCriteriaMetForSpecialOffer(product) {
            let purchaseAmount = 0;
            let minSpendAmount = 0;
            this.cartProducts.forEach((p) => {
                if (p.OFFER_ID === product.OFFER_ID) {
                    purchaseAmount += p.TOTAL_PRICE_WITHOUT_DISCOUNT;
                    minSpendAmount = p.OFFER_MIN_SPEND_AMOUNT;
                }
            });

            return purchaseAmount >= minSpendAmount;
        },

        isBranchSelected(branchId) {
            return this.selectedBranchId == branchId;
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

        removeFromCart(cartId, index) {
            if (this.productId) {
                this.navigateTo('Pharmacy Dashboard');
            } else {
                const productsBeforeRemoving = [...this.products.map(p => ({ ...p }))];
                this.products.splice(index, 1);
                EPharmacyService.removeFromCart(cartId).then((resp) => {
                    const { status = false, data = {} } = resp.data || {};
                    if (status) {
                        this.removeCartProduct(cartId);
                        this.successToast(this.$t("itemRemovedFromCart"));
                        this.setCart(data.count);
                        if (!this.products.length) this.navigateTo('Pharmacy Dashboard');
                        this.fireBeginCartEvent();
                    } else {
                        this.produts = productsBeforeRemoving
                    }
                }).catch(() => this.produts = productsBeforeRemoving);
            }
        },

        canDecreaseProductQuantity(product) {
            return product.CART_COUNT > 1;
        },
        isDiscountProductAlreadyInTheCart(product) {
            return this.products.find((p) => p.PRODUCT_ID === product.FREE_PRODUCT_ID);
        },

        getProductCouponQuantityBounds(product) {
            const rawMin = product.COUPON_MIN_PRODUCT_QUANTITY;
            const rawMax = product.COUPON_MAX_PRODUCT_QUANTITY;
            const min =
                rawMin != null && rawMin !== "" ? Number(rawMin) : null;
            const max =
                rawMax != null && rawMax !== "" ? Number(rawMax) : null;
            return {
                hasMin: min != null && !Number.isNaN(min),
                hasMax: max != null && !Number.isNaN(max),
                min,
                max,
            };
        },
        wouldQuantityViolateAppliedCouponLimits(product, newQuantity) {
            if (!this.isCouponAppliedOnProduct(product)) {
                return false;
            }
            const { hasMin, hasMax, min, max } =
                this.getProductCouponQuantityBounds(product);
            if (!hasMin && !hasMax) {
                return false;
            }
            const q = Number(newQuantity);
            const qty = Number.isFinite(q) ? q : 0;
            if (hasMin && qty < min) {
                return true;
            }
            if (hasMax && qty > max) {
                return true;
            }
            return false;
        },
        couponQuantityChangeConfirmParams(product) {
            const { hasMin, hasMax, min, max } =
                this.getProductCouponQuantityBounds(product);
            return {
                min: hasMin ? min : "—",
                max: hasMax ? max : "—",
            };
        },
        async removeCouponThenAdjustQuantity(product, delta) {
            this.clearCartTimeout();

            if (!this.isPreOrderItem(product)) {
                try {
                    const removeResp = await EPharmacyService.removeCoupon({
                        PRODUCT_ID: product.PRODUCT_ID,
                    });
                    const { status } = removeResp.data || {};
                    if (!status) {
                        return;
                    }
                } catch {
                    return;
                }
            }

            this.locallyRemoveProductCoupon(product);

            if (delta > 0) {
                this.increaseQuantity(product);
            } else {
                this.decreaseQuantity(product);
            }

            try {
                const { PRODUCT_ID } = product;
                const personalizeBody = this.getPersonalizeBody();
                const body = {
                    PRODUCT_ID,
                    QUANTITY: product.CART_COUNT,
                    ...personalizeBody,
                };
                const cartResp = await EPharmacyService.addToCart(body);
                const { status = false, data = {} } = cartResp.data || {};
                const { GUEST_ID, CART, count = 0 } = data;
                if (!status) {
                    if (delta > 0) this.decreaseQuantity(product);
                    else this.increaseQuantity(product);
                } else {
                    this.setCart(count);
                    const productToSave = {
                        CART_ID: CART.ID,
                        CART_QUANTITY: CART.QUANTITY,
                        STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
                        OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
                        PRODUCT_ID: CART.PRODUCT.ID,
                    };
                    this.addCartProduct(productToSave);
                    if (GUEST_ID) {
                        userService.setGuestId(GUEST_ID);
                    }
                    this.fireBeginCartEvent();
                }
            } catch {
                if (delta > 0) this.decreaseQuantity(product);
                else this.increaseQuantity(product);
            }
        },

        async decreaseProductQuantity(product) {
            if (!this.canDecreaseProductQuantity(product)) {
                return;
            }
            const newQty = product.CART_COUNT - 1;
            if (
                this.isCouponAppliedOnProduct(product) &&
                this.wouldQuantityViolateAppliedCouponLimits(product, newQty)
            ) {
                const resp = await this.$swal({
                    text: this.$t(
                        "productCouponRemoveOnQuantityChange",
                        this.couponQuantityChangeConfirmParams(product)
                    ),
                    type: "question",
                    showCancelButton: true,
                    confirmButtonText: this.$t("yes"),
                    confirmButtonColor: "#4466f2",
                    cancelButtonText: this.$t("no"),
                    cancelButtonColor: "#4466f2",
                });
                if (resp && (resp.value || resp.isConfirmed)) {
                    await this.removeCouponThenAdjustQuantity(product, -1);
                }
                return;
            }
            this.decreaseQuantity(product);
            this.clearCartTimeout();
            this.cartTimeout = setTimeout(() => {
                const { PRODUCT_ID } = product;
                const personalizeBody = this.getPersonalizeBody();
                const body = { PRODUCT_ID, QUANTITY: product.CART_COUNT, ...personalizeBody };
                EPharmacyService.addToCart(body).then((resp) => {
                    const { status = false, data = {} } = resp.data;
                    const { GUEST_ID, CART, count = 0 } = data;
                    if (!status) {
                        this.increaseQuantity(product);
                    } else {
                        this.setCart(count);
                        const productToSave = {
                            CART_ID: CART.ID,
                            CART_QUANTITY: CART.QUANTITY,
                            STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
                            OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
                            PRODUCT_ID: CART.PRODUCT.ID
                        }
                        this.addCartProduct(productToSave);
                        if (GUEST_ID) {
                            userService.setGuestId(GUEST_ID);
                        }
                        this.fireBeginCartEvent();
                    }
                }).catch(() => {
                    this.increaseQuantity(product);
                })
            }, 1000);
        },

        fireBeginCartEvent() {
            setTimeout(() => {
                if (userService.isAuthenticatedUser() && this.products.length) {
                    let totalAmount = 0;
                    const items = this.cartProducts.map((item) => {
                        const quantity = item.CART_COUNT;
                        const productPrice = this.isBundleOffer(item) ? ((item.STOCK_SELLING_PRICE * item.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) + (item.FREE_PRODUCT_STOCK_SELLING_PRICE * item.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY)) : (item.STOCK_SELLING_PRICE || item.VIEWPRODUCT_CHARGE || item.PRODUCT_PRICE);
                        const price = +this.formatProductPrice(productPrice * quantity);
                        totalAmount += price;
                        return {
                            item_id: item.PRODUCT_ID.toString() || "",
                            name: item.OFFER_PRODUCT_TITLE || item.VIEWPRODUCT_MEDICINE_NAME || "",
                            item_category: item.VIEWPRODUCT_ERP_CATEGORY_NAME || '',
                            quantity,
                            price: productPrice
                        }
                    });

                    const body = {
                        currency: "SAR",
                        value: +this.formatProductPrice(totalAmount),
                        items,
                    };

                    EPharmacyService.fireBeginCartEvent(body)
                        .then((resp) => {
                            const { status } = resp.data || {};
                        })
                }
            }, 1000);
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

        tryGetUserLocation() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                    const lat = pos.coords.latitude
                    const lng = pos.coords.longitude
                    this.center = { lat, lng }
                    this.userLocation = { lat, long: lng }
                    this.reverseGeocode(lat, lng)
                    this.getBranches();
                }, () => {
                    this.getBranches();
                    // this.warningToast(this.$t('allowLocAccessToGetBranches'));
                })
            }
        },
        useMyLocation() {
            this.tryGetUserLocation()
        },
        onPlaceChange(e) {
            const lat = e.latLng.lat()
            const lng = e.latLng.lng()
            this.userLocation = { lat, long: lng }
            this.reverseGeocode(lat, lng)
            this.getBranches()
        },
        reverseGeocode(lat, lng) {
            if (!this.geocoder) return
            this.geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                if (status === 'OK' && results && results[0]) {
                    this.addressText = results[0].formatted_address
                }
            })
        },
        async onSubmit() {
            if (this.selectedBranchId) {
                const orderMode = userService.getOrderMode();
                const selectedBranch = this.branches.find(b => b.id == this.selectedBranchId);
                const productId = this.$route.query.productId;
                const query = productId ? { productId } : {};
                if (orderMode === DELIVERY_TYPES.PICKUP && !this.isPickupBranchWithinRange(selectedBranch)) {
                    const title = this.$t('pickupDistanceLimitWarning', { distance: this.pickupDistanceLimit });
                    this.confirmModal(title, this.$t('yes'), this.$t('no')).then((resp) => {
                        if (resp.value) {
                            this.setDeliveryBranch(selectedBranch);
                            this.$router.push({ name: ROUTE_NAMES.ADD_TO_CART, query });
                        }
                    })
                } else {
                    this.setDeliveryBranch(selectedBranch);
                    this.$router.push({ name: ROUTE_NAMES.ADD_TO_CART, query });
                }
            } else {
                this.warningToast(this.$t('pleaseSelectBranch'))
            }
        },
        canIncreaseProductQuantity(product) {
            if (this.isBundleOffer(product)) {
                if (this.areBuyAndFreeProductsSame(product)) {
                    return product.STOCK_QUANTITY >= (product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY + product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY)
                } else {
                    return (product.STOCK_QUANTITY >= product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) && (product.FREE_PRODUCT_STOCK_QUANTITY >= product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY);
                }
            } else {
                return (product.STOCK_QUANTITY || 0) > 0;
            }
        },
        toggleExpand(branch) {
            const { expanded = false } = branch;
            this.branches = [...this.branches.map((store) => {
                if (store.id == branch.id) {
                    store.expanded = !store.expanded;
                } else {
                    store.expanded = false;
                }

                return store;
            })]
        },
        getProductsForStore(id) {
            return this.storeProducts[id] || [];
        },
        removeProduct(storeId, idx) {
            const list = this.getProductsForStore(storeId);
            const p = list[idx];
            if (!p) return;

            // Get CART_ID if available (might need to store it in product mapping)
            const cartId = p.CART_ID || p.id; // Adjust based on your data structure

            // Optimistic removal
            list.splice(idx, 1);

            // If product has CART_ID, remove via API
            if (p.CART_ID) {
                EPharmacyService.removeFromCart(p.CART_ID)
                    .then((resp) => {
                        const { status = false, data = {} } = resp.data || {};
                        if (status) {
                            this.removeCartProduct(p.CART_ID);
                            if (this.$toast && typeof this.$toast.success === 'function') {
                                this.$toast.success(this.$t("itemRemovedFromCart") || "Item removed from cart");
                            }
                            this.setCart(data.count || 0);
                            // Refresh the cart data for this store
                            this.getCartByBranchId(storeId);
                        } else {
                            // rollback - add product back
                            list.splice(idx, 0, p);
                        }
                    })
                    .catch(() => {
                        // rollback - add product back
                        list.splice(idx, 0, p);
                    });
            }
        },
        formatPrice(val) {
            return (+val).toFixed(2);
        },
        getBranchStatus(cartStatus) {
            return {
                label: cartStatus.replaceAll(' ', '-'),
                class: cartStatus.split(' ')[0],
                status: cartStatus
            }
        },

        getBranches() {
            let query = `?getCartInfo=1`;
            const orderMode = userService.getOrderMode();
            if (orderMode === DELIVERY_TYPES.HOME_DELIVERY && !this.isPreOrderCase) {
                const { LATITUDE, LONGITUDE } = userService.getDeliveryAddress();
                query += `&lat=${LATITUDE}&long=${LONGITUDE}&isCentralized=1`;
            } else if(this.userLocation.lat && this.userLocation.long){
                query += `&lat=${this.userLocation.lat}&long=${this.userLocation.long}`
            }
            this.isLoading = true;
            this.branches = [];
            this.selectedBranchId = null;
            EPharmacyService.getBranches(query)
                .then((resp) => {
                    const { status, data = {} } = resp.data || {};
                    if (status) {
                        const { branches: items = [], pickup_distance = 0 } = data || {};
                        this.pickupDistanceLimit = pickup_distance;
                        const sortedBranches = [...(items || [])].sort((a, b) => {
                            const parsedA = typeof a.DISTANCE_KM === 'number' ? a.DISTANCE_KM : Number(a.DISTANCE_KM);
                            const parsedB = typeof b.DISTANCE_KM === 'number' ? b.DISTANCE_KM : Number(b.DISTANCE_KM);
                            const distA = Number.isFinite(parsedA) ? parsedA : Number.MAX_VALUE;
                            const distB = Number.isFinite(parsedB) ? parsedB : Number.MAX_VALUE;
                            return distA - distB;
                        });
                        const branches = sortedBranches.map((branch, idx) => {
                            const statusObj = this.getBranchStatus(branch.CART_STATUS || 'available');

                            return {
                                id: branch.ID,
                                name: branch.NAME_EN || branch.NAME_AR || '',
                                NAME_EN: branch.NAME_EN,
                                NAME_AR: branch.NAME_AR,
                                distance: branch.DISTANCE_KM !== undefined
                                    ? Number(branch.DISTANCE_KM).toFixed(2)
                                    : '0.00',
                                nearest: idx === 0,

                                status: statusObj.class,
                                statusLabel: statusObj.label,

                                lat: branch.LAT,
                                lng: branch.LNG,
                                raw: branch,
                                ...branch
                            };
                        });

                        this.branches = branches;
                        const currentBranch = userService.getDeliveryBranch();
                        if (currentBranch) {
                            const foundBranch = this.branches.find(b => b.id == currentBranch.id);
                            if (foundBranch) {
                                this.selectedBranchId = foundBranch.id;
                                this.getCartByBranchId(this.selectedBranchId);
                            }
                        }
                    }
                }).finally(() => {
                    this.isLoading = false;
                });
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
        canIncreaseProductQuantity(product) {
            if (this.isBundleOffer(product)) {
                if (this.areBuyAndFreeProductsSame(product)) {
                    return product.STOCK_QUANTITY >= (product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY + product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY)
                } else {
                    return (product.STOCK_QUANTITY >= product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) && (product.FREE_PRODUCT_STOCK_QUANTITY >= product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY);
                }
            } else {
                return (product.STOCK_QUANTITY || 0) > 0;
            }
        },
        async increaseProductQuantity(product) {
            if (!this.canIncreaseProductQuantity(product)) {
                this.warningToast(this.$t("productStockFull"));
                return;
            }
            const newQty = product.CART_COUNT + 1;
            if (
                this.isCouponAppliedOnProduct(product) &&
                this.wouldQuantityViolateAppliedCouponLimits(product, newQty)
            ) {
                const resp = await this.$swal({
                    text: this.$t(
                        "productCouponRemoveOnQuantityChange",
                        this.couponQuantityChangeConfirmParams(product)
                    ),
                    type: "question",
                    showCancelButton: true,
                    confirmButtonText: this.$t("yes"),
                    confirmButtonColor: "#4466f2",
                    cancelButtonText: this.$t("no"),
                    cancelButtonColor: "#4466f2",
                });
                if (resp && (resp.value || resp.isConfirmed)) {
                    await this.removeCouponThenAdjustQuantity(product, 1);
                }
                return;
            }
            this.increaseQuantity(product);
            this.clearCartTimeout();
            this.cartTimeout = setTimeout(() => {
                const { PRODUCT_ID } = product;
                const personalizeBody = this.getPersonalizeBody();
                const body = { PRODUCT_ID, QUANTITY: product.CART_COUNT, ...personalizeBody };
                EPharmacyService.addToCart(body).then((resp) => {
                    const { status = false, data = {} } = resp.data;
                    const { GUEST_ID, CART, count = 0 } = data;
                    if (!status) {
                        this.decreaseQuantity(product);
                    } else {
                        this.setCart(count);
                        const productToSave = {
                            CART_ID: CART.ID,
                            CART_QUANTITY: CART.QUANTITY,
                            STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
                            OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
                            PRODUCT_ID: CART.PRODUCT.ID
                        }
                        this.addCartProduct(productToSave);
                        if (GUEST_ID) {
                            userService.setGuestId(GUEST_ID);
                        }
                        this.fireBeginCartEvent();
                    }
                }).catch(() => {
                    this.decreaseQuantity(product);
                })
            }, 1000);
        },
        increaseQuantity(product) {
            product.CART_COUNT++;
            if (this.isBundleOffer(product)) {
                let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
                let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
                if (this.areBuyAndFreeProductsSame(product)) {
                    const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
                    buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
                }
                product.STOCK_QUANTITY -= buyQuantityToDecrease;
                product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
            } else {
                product.STOCK_QUANTITY--;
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

        canIncreaseProductQuantity(product) {
            if (this.isBundleOffer(product)) {
                const buyQty = product.buyQty || 0;
                const freeQty = product.freeQty || 0;
                if (this.areBuyAndFreeProductsSame(product)) {
                    return (product.STOCK_QUANTITY || 0) >= (buyQty + freeQty);
                } else {
                    return (
                        (product.STOCK_QUANTITY || 0) >= buyQty &&
                        (product.FREE_PRODUCT_STOCK_QUANTITY || 0) >= freeQty
                    );
                }
            } else {
                return (product.STOCK_QUANTITY || 0) > 0;
            }
        },

        increaseQuantityLocal(product) {
            product.qty++;
            if (this.isBundleOffer(product)) {
                let buyQuantityToDecrease = product.buyQty || 0;
                let freeQuantityToDecrease = product.freeQty || 0;
                if (this.areBuyAndFreeProductsSame(product)) {
                    const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
                    buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
                }
                product.STOCK_QUANTITY = (product.STOCK_QUANTITY || 0) - buyQuantityToDecrease;
                product.FREE_PRODUCT_STOCK_QUANTITY = (product.FREE_PRODUCT_STOCK_QUANTITY || 0) - freeQuantityToDecrease;
            } else {
                product.STOCK_QUANTITY = (product.STOCK_QUANTITY || 0) - 1;
            }
        },
        decreaseQuantity(product) {
            product.CART_COUNT--;
            if (this.isBundleOffer(product)) {
                let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
                let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
                if (this.areBuyAndFreeProductsSame(product)) {
                    const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
                    buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
                }
                product.STOCK_QUANTITY += buyQuantityToDecrease;
                product.FREE_PRODUCT_STOCK_QUANTITY += freeQuantityToDecrease;
            } else {
                product.STOCK_QUANTITY++;
            }
        },
        getMarkerIcon(branch) {
            let icon = '';
            let color = '';
            if (this.isHomeDeliveryMode()) {
                color = GMAP_MARKER_COLORS.GREEN;
            } else {
                const branchStatus = (this.isBranchSelected(branch.id) && this.showLocalBranchStatus(branch.id)) ? this.selectedBranchStatus.status : branch.CART_STATUS;
                if (branchStatus === BRANCH_STOCK_STATUSES.AVAILABLE) {
                    color = GMAP_MARKER_COLORS.GREEN;
                } else if (branchStatus === BRANCH_STOCK_STATUSES.OUT_OF_STOCK) {
                    color = GMAP_MARKER_COLORS.RED;
                } else {
                    color = GMAP_MARKER_COLORS.YELLOW;
                }
            }

            icon = "data:image/svg+xml;charset=UTF-8," +
                encodeURIComponent(`
          <svg width="32" height="32" viewBox="0 0 24 24" fill="${color}" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C8.14 2 5 5.14 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.86-3.14-7-7-7z"/>
          </svg>`)

            return {
                url: icon,
                scaledSize: new google.maps.Size(30, 30)
            };
        },
        goToFreeProductDetail(id) {
            this.$router.push({
                name: 'Product Detail',
                query: { id }
            })
        },
        addDiscountProductToCart(product) {
            this.freeProductLoading = true;
            const body = {
                QUANTITY: 1,
                PRODUCT_ID: product.FREE_PRODUCT_ID,
            }

            EPharmacyService.addToCart(body).then((resp) => {
                const { status = false, data = {} } = resp.data || {};
                if (status) {
                    this.setCart(data.count);
                    this.getCartByBranchId(this.currentCartBranchId);
                }
            }).catch(() => this.freeProductLoading = false);
        },
        isCouponAlreadyUsed(product) {
            return product.COUPON_IS_ALREADY_USED;
        },
        isProductCouponExpired(product) {
            return !this.hasProductCoupon(product) && product.CART_COUPON_ID;
        },
        locallyApplyProductCoupon(product) {
            product.CART_COUPON_ID = product.COUPON_ID;
            product.CART_COUPON_NAME = product.COUPON_NAME;
            product.CART_COUPON_CODE = product.COUPON_CODE;
            product.CART_COUPON_DISCOUNT = product.COUPON_DISCOUNT;
            product.CART_COUPON_TYPE = product.COUPON_TYPE;
            product.CART_COUPON_START_DATE = product.COUPON_START_DATE;
            product.CART_COUPON_END_DATE = product.COUPON_END_DATE;
            product.CART_COUPON_MAX_USERS = product.COUPON_MAX_USERS;
            product.CART_COUPON_USED_COUNT = product.COUPON_USED_COUNT;
        },
        locallyRemoveProductCoupon(product) {
            product.CART_COUPON_ID = null;
            product.CART_COUPON_NAME = null;
            product.CART_COUPON_CODE = null;
            product.CART_COUPON_DISCOUNT = null;
            product.CART_COUPON_TYPE = null;
            product.CART_COUPON_START_DATE = null;
            product.CART_COUPON_END_DATE = null;
            product.CART_COUPON_MAX_USERS = null;
            product.CART_COUPON_USED_COUNT = null;
        },
        hasProductCoupon(product) {
            return !this.isCouponAlreadyUsed(product) && product.COUPON_ID
        },
        productCouponMinQtyDisplay(product) {
            if (!this.hasProductCoupon(product)) return null;
            return getCouponMinProductQuantityForDisplay(product);
        },
        isCouponAppliedOnProduct(product) {
            return product.CART_COUPON_ID && !this.isProductCouponExpired(product);
        },
        isProductCouponQuantityEligible(product) {
            const qty = Number(product.CART_COUNT);
            const quantity = Number.isFinite(qty) ? qty : 0;
            const { hasMin, hasMax, min, max } =
                this.getProductCouponQuantityBounds(product);
            if (!hasMin && !hasMax) {
                return true;
            }
            if (hasMin && quantity < min) {
                if (hasMax) {
                    this.warningToast(
                        this.$t("productCouponQtyRangeInvalid", {
                            min,
                            max,
                            quantity,
                        })
                    );
                } else {
                    this.warningToast(
                        this.$t("productCouponQtyBelowMin", { min, quantity })
                    );
                }
                return false;
            }
            if (hasMax && quantity > max) {
                if (hasMin) {
                    this.warningToast(
                        this.$t("productCouponQtyRangeInvalid", {
                            min,
                            max,
                            quantity,
                        })
                    );
                } else {
                    this.warningToast(
                        this.$t("productCouponQtyAboveMax", { max, quantity })
                    );
                }
                return false;
            }
            return true;
        },
        applyProductCoupon(product) {
            if (!userService.isAuthenticatedUser()) {
                this.toggleAuthDialog();
            } else {
                if (!this.isProductCouponQuantityEligible(product)) {
                    return;
                }
                if (this.isPreOrderItem(product)) {
                    this.locallyApplyProductCoupon(product);
                } else {
                    const body = {
                        COUPON_CODE: product.COUPON_CODE || product.CART_COUPON_CODE,
                        PRODUCT_ID: product.PRODUCT_ID
                    }
                    EPharmacyService.applyCoupon(body).then((resp) => {
                        const { status } = resp.data;
                        if (status) {
                            this.locallyApplyProductCoupon(product);
                            this.successToast(this.$t('couponApplied'));
                            this.getCartByBranchId(this.currentCartBranchId);
                        }
                    })
                }
            }
        },
        removeProductCoupon(product) {
            if (!userService.isAuthenticatedUser()) {
                this.toggleAuthDialog();
            } else {
                if (this.isPreOrderItem(product)) {
                    this.locallyRemoveProductCoupon(product);
                } else {
                    const body = {
                        PRODUCT_ID: product.PRODUCT_ID
                    }
                    EPharmacyService.removeCoupon(body).then((resp) => {
                        const { status } = resp.data;
                        if (status) {
                            this.locallyRemoveProductCoupon(product);
                            this.successToast(this.$t('couponRemoved'));
                            this.getCartByBranchId(this.currentCartBranchId);
                        }
                    })
                }
            }
        },
    },
    computed: {
        isPreOrderCase() {
            // Check if productId is in route query (pre-order item from product detail)
            if (this.$route.query.productId) {
                return true;
            }
            // Check if any product in cart is a pre-order item
            return this.products.some(product => product.PRODUCT_IS_PRE_ORDER_ITEM);
        },
        cartProducts() {
            return this.products.map((product) => {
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

                product["PRE_PRODUCT_COUPON_AFTER_DISCOUNT_AMOUNT"] = product["TOTAL_PRICE_AFTER_DISCOUNT"] - product['STOCK_VAT_AMOUNT'];

                product['PRICE_AFTER_COUPON'] = product["TOTAL_PRICE_AFTER_DISCOUNT"];

                if (this.isCouponAppliedOnProduct(product) && !this.isProductCouponExpired(product)) {
                    let priceAfterCoupon = product.PRE_PRODUCT_COUPON_AFTER_DISCOUNT_AMOUNT;
                    let couponDiscount = product.CART_COUPON_DISCOUNT;
                    const couponType = product.CART_COUPON_TYPE;
                    if (couponType === 'percentage') {
                        couponDiscount = (priceAfterCoupon * (couponDiscount / 100));
                    }
                    priceAfterCoupon -= couponDiscount;

                    product['PRICE_AFTER_COUPON'] = priceAfterCoupon;
                    product['PRODUCT_COUPON_DISCOUNT_AMOUNT'] = couponDiscount;
                    const stockVatAmount =
                        (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100
                            : 0) * priceAfterCoupon;
                    product['PRICE_AFTER_COUPON'] += stockVatAmount;
                    product["STOCK_VAT_AMOUNT"] = stockVatAmount;
                }

                if (product.PRICE_AFTER_COUPON < 0) {
                    product.PRICE_AFTER_COUPON = 0;
                    product['PRODUCT_COUPON_DISCOUNT_AMOUNT'] = product["PRE_PRODUCT_COUPON_AFTER_DISCOUNT_AMOUNT"];
                }

                return product;
            })
        },
        selectedBranchStatus() {
            if (this.areAllProductsOutOfStock()) {
                return this.getBranchStatus(BRANCH_STOCK_STATUSES.OUT_OF_STOCK);
            } else if (this.isAnyProductOutOfStock()) {
                return this.getBranchStatus(BRANCH_STOCK_STATUSES.PARTIALLY_AVAILABLE);
            } else {
                return this.getBranchStatus(BRANCH_STOCK_STATUSES.AVAILABLE);
            }
        },
        branchMarkers() {
            return this.branches.map((branch) => {
                return {
                    ...branch,
                    icon: this.getMarkerIcon(branch),
                }
            })
        }
    },
    mounted() {
        if (this.$gmapApiPromiseLazy) {
            this.$gmapApiPromiseLazy().then(() => {
                this.geocoder = new window.google.maps.Geocoder()
                this.apiReady = true
                this.tryGetUserLocation()
            })
        } else {
            if (window.google && window.google.maps) {
                this.geocoder = new window.google.maps.Geocoder()
            }
            this.tryGetUserLocation()
        }
    },
}
</script>

<style lang="scss" scoped>
.select-location-map {
    position: relative;
    width: 100%;
    height: 100vh;

    .branch-detail {
        display: flex;
        flex-direction: column;
        gap: .5em;

        .distance {
            font-size: 18px;
            font-weight: 600;
            color: #0f172a;
        }

        .branch-name {
            font-size: 14px;
            font-weight: 600;
            color: #12374b;
        }

        .city {
            font-size: 14px;
            color: #6AB654;
            font-weight: 500;
        }
    }

    .direction-btn {
        button {
            border: 1px solid #6AB654;
            border-radius: 200px;
            padding: .5em 1em;
            color: #6ab654;
            background: transparent;
            font-size: 10px;
        }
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

                    .product-coupon-field {
                        margin-top: 0.5em;
                        width: 100%;

                        .coupon-min-quantity-note {
                            font-size: 12px;
                            font-weight: 500;
                            color: #1e445c;
                            margin-bottom: 0.4em;
                        }

                        .field-container {
                            width: 100%;
                            display: flex;
                            align-items: center;
                            gap: 10px;

                            .field-part {
                                flex: 1;
                                height: 45px;
                                border: 1px solid #e2e8f0;
                                padding: 0.1em 0.1em 0.1em 1em;
                                border-radius: 10px;

                                &.readonly {
                                    border: 1px dashed #e2e8f0;
                                    background: #f9f9f9;
                                    cursor: not-allowed;
                                }

                                input {
                                    border: none;
                                    outline: none;
                                    width: 100%;
                                    height: 100%;
                                    background: transparent;
                                    color: #1c1c27;
                                    font-size: 14px;
                                    border-radius: 10px;

                                    &:read-only {
                                        cursor: not-allowed;
                                    }
                                }
                            }

                            .apply-btn {
                                button {
                                    text-transform: uppercase;
                                    background: #6AB654;
                                    font-size: 14px;
                                    font-weight: 400;
                                    border-radius: 10px;
                                    width: 110px;
                                    height: 45px;
                                    border: none;
                                    outline: none;
                                    color: white;
                                    cursor: pointer;
                                }
                            }

                            .remove-btn {
                                button {
                                    text-transform: uppercase;
                                    background: #B900001A;
                                    font-size: 14px;
                                    font-weight: 400;
                                    border-radius: 10px;
                                    width: 110px;
                                    height: 45px;
                                    border: 1px solid #B90000;
                                    outline: none;
                                    color: #B90000;
                                    cursor: pointer;
                                }
                            }
                        }

                        .after-coupon-price {
                            margin-top: 0.5em;

                            .price-wrapper {
                                display: flex;
                                align-items: center;
                                gap: 0.5em;

                                &.after-coupon-badge {
                                    background: #DB2D2D1A;
                                    padding: 2px 8px;
                                    border-radius: 4px;
                                    align-items: center;
                                    width: max-content;
                                }

                                .price {
                                    font-size: 18px;
                                    font-weight: 400;
                                    color: #DB2D2D;
                                    display: flex;
                                    align-items: center;
                                    gap: 6px;

                                    img {
                                        width: 15px;
                                        height: 16px;
                                    }
                                }

                                .after-coupon-text {
                                    color: #DB2D2D;
                                    font-size: 12px;
                                    font-weight: 400;
                                    white-space: nowrap;
                                    border-left: 1px solid #DB2D2D;
                                    padding-left: 0.5em;
                                    display: flex;
                                    align-items: center;
                                }

                                .expire-text {
                                    color: #DB2D2D;
                                    font-size: 12px;
                                    font-weight: 400;
                                    white-space: nowrap;
                                    padding-left: 0.5em;
                                    display: flex;
                                    align-items: center;
                                }
                            }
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

    .map-wrapper {
        position: absolute;
        inset: 0;
    }

    .map-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
    }

    .panel {
        position: absolute;
        top: 16px;
        left: 16px;
        width: 540px;
        background: #fff;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        padding: 16px;
        max-height: calc(100vh - 32px);
        overflow: auto;

        .panel-header {
            display: flex;
            align-items: center;
            justify-content: start;
            gap: 175px;
            font-weight: 600;
            margin-bottom: 12px;

            .back-btn {
                background: transparent;
                border: 0;
                padding: 0;
                display: inline-flex;
                align-items: center;

                .icon-dark {
                    width: 9px;
                    height: 16px;
                    display: inline-block;
                    background-color: #1C1C27;
                    -webkit-mask: url('../../assets/images/pharmacy/chevron_backward.svg') no-repeat center / contain;
                    mask: url('../../assets/images/pharmacy/chevron_backward.svg') no-repeat center / contain;
                }

            }
        }

        .legend {
            display: flex;
            gap: 30px;
            align-items: center;
            justify-content: center;
            flex-wrap: wrap;
            margin-bottom: 12px;
            padding: 8px 12px;
            background: #f8fafc;
            border-bottom: 1px solid #e5e7eb;
            border-radius: 12px;
            box-shadow: 0 1px 0 rgba(0, 0, 0, 0.03);

            .pill {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                font-size: 13px;
                color: #0f172a;

                .dot {
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                    display: inline-block;
                }

                &.available .dot {
                    background: #16a34a;
                }

                &.partially .dot {
                    background: #FFC107;
                }

                &.out .dot {
                    background: #ef4444;
                }
            }
        }

        .section-title {
            font-size: 16px;
            font-weight: 400;
            color: #0f172a;
            margin-bottom: 4px;
        }

        .section-sub {
            color: #64748b;
            font-size: 13px;
            margin-bottom: 12px;
        }

        .field {
            margin-bottom: 10px;

            input {
                width: 100%;
                height: 42px;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                padding: 0 12px;
                outline: none;
            }

            &.search {
                display: flex;
                align-items: center;
                gap: 8px;

                .search-input {
                    flex: 1;

                    input {
                        width: 100%;
                    }
                }
            }
        }

        .loc-btn {
            width: 42px;
            height: 42px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
            background: #f8fafc;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        .hint {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #64748b;
            font-size: 12px;
            margin-bottom: 12px;
        }

        .store-list {
            display: grid;
            gap: 10px;
            margin-bottom: 12px;
        }

        .store-card {
            display: block;
            padding: 12px;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            background: #fff;
            box-shadow: 0 1px 2px rgba(0, 0, 0, .04);

            // &.selected {
            //     // border-color: rgba(34, 197, 94, 0.45);
            //     box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.08);
            // }
        }

        .store-top {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 8px;

            .sr-only {
                position: absolute;
                width: 1px;
                height: 1px;
                padding: 0;
                margin: -1px;
                overflow: hidden;
                clip: rect(0, 0, 0, 0);
                white-space: nowrap;
                border: 0;
            }

            .select-dot {
                width: 28px;
                height: 28px;
                border-radius: 50%;
                border: 2px solid #e2e8f0;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                background: #fff;
                position: relative;
                cursor: pointer;
            }

            .select-dot.active {
                background: #6AB654;
                border-color: #6AB654;
                color: #fff;
            }

            .select-dot.active::after {
                content: '';
                position: absolute;
                width: 13px;
                height: 6px;
                border: 2px solid #fff;
                border-top: 0;
                border-right: 0;
                -webkit-transform: rotate(-45deg);
                transform: rotate(-52deg);
                top: 7px;
                left: 6px;
            }

            .tick {
                font-size: 16px;
                line-height: 1;
            }

            .distance {
                font-weight: 700;
                color: #0f172a;
                margin-left: 4px;
            }

            .nearest {
                margin-left: 6px;
                font-size: 14px;
                color: #6A7282;
                font-weight: 400;
            }

            .status {
                margin-left: auto;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 4px 10px;
                border-radius: 999px;
                font-size: 12px;
                font-weight: 700;
                background: #fff;
            }

            .status .dot {
                width: 10px;
                height: 10px;
                border-radius: 50%;
            }

            .status.available {
                color: #065f46;
                border: 2px solid #16a34a;
            }

            .status.available .dot {
                background: #16a34a;
            }

            .status.partially {
                color: #FFC107;
                border: 2px solid #FFC107;
            }

            .status.partially .dot {
                background: #f59e0b;
            }

            .status.out {
                color: #991b1b;
                border: 2px solid #ef4444;
            }

            .status.out .dot {
                background: #ef4444;
            }

        }

        .store-name {
            font-weight: 500;
            font-size: 16px;
            color: #0f172a;
            margin-bottom: 6px;
        }

        .store-meta {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            color: #64748b;
            font-size: 12px;

            .left-side {
                .city-name {
                    color: #6AB654;
                }

                .store-meta .days {
                    margin-left: 8px;
                }

                .clock {
                    width: 16px;
                    height: 16px;
                }

            }
        }


        .actions {
            display: flex;
            justify-content: flex-end;
            margin-top: 8px;
        }

        .view-products {
            background: #6AB654;
            color: #fff;
            border: 0;
            border-radius: 2px;
            padding: 6px 10px;
            font-weight: 400;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
        }

        .view-products .caret {
            opacity: .9;
        }

        /* Product list under each store */
        .product-list {
            margin-top: 10px;
            padding-top: 8px;
            border-top: 1px dashed #e2e8f0;
            display: grid;
            gap: 10px;
        }

        .product-item {
            display: flex;
            align-items: stretch;
            gap: 10px;
        }

        .product-item+.product-item {
            padding-top: 10px;
            border-top: 1px solid #f1f5f9;
        }

        .pi-left {
            display: flex;
            gap: 10px;
            align-items: center;
            flex: 1;
        }

        .pi-img {
            width: 64px;
            height: 64px;
            border-radius: 8px;
            overflow: hidden;
            background: #f8fafc;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .pi-img img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .pi-info {
            display: grid;
            gap: 6px;
        }

        .pi-title {
            font-size: 14px;
            color: #0f172a;
        }

        .pi-tags .presc-req {
            color: #6AB654;
            font-size: 11px;
            font-weight: 700;
        }

        .pi-qty {
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .pi-qty .operator {
            width: 32px;
            height: 32px;
            border-radius: 8px;
            background: #fff;
            border: 1px solid #6AB654;
            color: #6AB654;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-weight: 700;
        }

        .pi-qty .operator.disabled {
            border-color: #cbd5e1;
            color: #94a3b8;
            pointer-events: none;
        }

        .pi-qty .quantity {
            min-width: 28px;
            text-align: center;
            font-weight: 700;
            color: #0f172a;
        }

        .pi-right {
            margin-left: auto;
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            justify-content: space-between;
        }

        .pi-price {
            color: #6AB654;
            font-weight: 700;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;

            span {
                font-size: 16px;
                margin-bottom: 8px;
            }
        }

        .pi-price .currency {
            width: 14px;
            height: 14px;
        }

        .pi-delete img {
            width: 20px;
            height: 20px;
        }

        .confirm {
            position: sticky;
            bottom: 0;
            width: 100%;
            height: 48px;
            border: 0;
            border-radius: 10px;
            background: #12374b;
            color: #fff;
            font-weight: 700;
            margin-top: 12px;
        }
    }

    @media (max-width: 480px) {
        .panel {
            width: calc(100% - 24px);
            left: 12px;
            right: 12px;
        }
    }
}
</style>