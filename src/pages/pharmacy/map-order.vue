<template>
    <div class="select-location-map">
        <div class="map-wrapper">
            <div class="map-canvas">
                <GmapMap :center="center" :zoom="zoom" map-type-id="roadmap" :options="{ fullscreenControl: false }"
                    style="display:block; width: 100%; height: 100%" @click="onMapClick">
                    <GmapMarker v-if="marker.position" :position="marker.position" />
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

            <div class="legend">
                <div class="pill available"><span class="dot"></span>{{ $t('available') }}</div>
                <div class="pill partial"><span class="dot"></span>{{ $t('partiallyAvailable') }}</div>
                <div class="pill out"><span class="dot"></span>{{ $t('outOfStock') }}</div>
            </div>

            <div class="section-title">{{ $t('selectPickupStore') }}</div>
            <div class="section-sub">{{ $t('choosePharmacyFromListOrMap') }}</div>

            <div class="store-list">
                <label v-for="store in branches" :key="store.id" class="store-card"
                    :class="{ selected: selectedBranchId === store.id }">
                    <div class="store-top">
                        <input class="sr-only" type="radio" name="branch" :value="store.id"
                            v-model="selectedBranchId" />
                        <div class="select-dot" :class="{ active: selectedBranchId === store.id }"></div>
                        <div class="distance">{{ store.distance }} km</div>
                        <div v-if="store.nearest" class="nearest">{{ $t('nearestToYou') }}</div>
                        <!-- <div class="status" :class="store.status">
                            <span class="dot"></span>
                            <span>{{ statusLabel(store.status) }}</span>
                        </div> -->
                        <div class="status" :class="store.status">
                            <span class="dot"></span>
                            <span>{{ store.statusLabel }}</span>
                        </div>

                    </div>
                    <div class="store-name">{{ store.name }}</div>
                    <div class="store-meta">
                        <!-- <img class="clock" src="../../assets/images/pharmacy/clock" alt="" /> -->
                        <div class="left-side">
                            <span>{{ store.timings }}</span>
                            <span class="days">{{ store.days }}</span>
                        </div>

                        <div class="actions">
                            <button type="button" class="view-products" @click.stop="toggleProducts(store.id)">
                                {{ isExpanded(store.id) ? ($t('hideProducts')) : ($t('viewProducts')) }}
                                <span class="caret">{{ isExpanded(store.id) ? '▴' : '▾' }}</span>
                            </button>
                        </div>
                    </div>


                    <div class="product-list" v-if="isExpanded(store.id)">
                        <div class="product-item" v-for="(p, idx) in getProductsForStore(store.id)" :key="p.id">
                            <div class="pi-left">
                                <div class="pi-img">
                                    <img :src="p.image" alt="" />
                                </div>
                                <div class="pi-info">
                                    <div class="pi-title w200">{{ p.title }}</div>
                                    <div class="pi-tags">
                                        <span class="presc-req" v-if="p.presc">{{ $t('prescriptionNeeded') }}</span>
                                    </div>
                                    <div class="pi-qty">
                                        <div class="operator" :class="{ disabled: p.qty <= 1 }"
                                            @click.stop="decQty(store.id, idx)">−</div>
                                        <div class="quantity"><span>{{ p.qty }}</span></div>
                                        <div class="operator" @click.stop="incQty(store.id, idx)">+</div>
                                    </div>
                                </div>
                            </div>
                            <div class="pi-right">
                                <div class="pi-delete" @click.stop="removeProduct(store.id, idx)">
                                    <img src="../../assets/images/pharmacy/delete-icon.svg" alt="delete" />
                                </div>
                                <div class="pi-price" dir="ltr">
                                    <img class="currency" src="../../assets/images/pharmacy/riyal-green.svg" alt="" />
                                    <span>{{ formatPrice(p.price) }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </label>
            </div>

            <button class="confirm" @click="confirmLocation">
                {{ $t('confirmLocation') || 'Confirm Location' }}
            </button>
        </div>
    </div>
</template>

<script>
import * as VueGoogleMaps from 'vue2-google-maps'
import { EPharmacyService } from '../../services/e-pharmacy.service'
import { userService } from '../../services'
import { mapActions } from 'vuex'
import { DELIVERY_TYPES } from '../../constants/epharmacy'

export default {
    name: 'map-order',
    components: {
        GmapMap: VueGoogleMaps.Map,
        GmapMarker: VueGoogleMaps.Marker,
        GmapAutocomplete: VueGoogleMaps.Autocomplete,
    },
    data() {
        return {
            center: { lat: 24.7136, lng: 46.6753 },
            zoom: 13,
            marker: { position: null, details: null },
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
    methods: {
        ...mapActions("pharmacy", [
            "setCart",
            "addCartProduct",
            "removeCartProduct",
            "setDeliveryBranch",
            "setOrderMode",
            "setUserLocation"
        ]),

        tryGetUserLocation() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                    const lat = pos.coords.latitude
                    const lng = pos.coords.longitude
                    this.center = { lat, lng }
                    this.marker.position = { lat, lng }
                    this.userLocation = { lat, long: lng }
                    this.reverseGeocode(lat, lng)
                    this.fetchBranchesByCoords()
                })
            }
        },
        // getProductsForStore(storeId) {
        //     return this.products.filter(p => p.storeId === storeId);
        // },

        useMyLocation() {
            this.tryGetUserLocation()
        },
        onMapClick(e) {
            const lat = e.latLng.lat()
            const lng = e.latLng.lng()
            this.marker.position = { lat, lng }
            this.center = { lat, lng }
            this.userLocation = { lat, long: lng }
            this.reverseGeocode(lat, lng)
            this.fetchBranchesByCoords()
        },
        reverseGeocode(lat, lng) {
            if (!this.geocoder) return
            this.geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                if (status === 'OK' && results && results[0]) {
                    this.marker.details = results[0]
                    this.addressText = results[0].formatted_address
                }
            })
        },
        onPlaceChanged(place) {
            const p = place || (this.$refs.autocomplete && this.$refs.autocomplete.getPlace && this.$refs.autocomplete.getPlace()) || null
            const target = p || arguments[0]
            const geometry = target && target.geometry
            if (geometry && geometry.location) {
                const lat = geometry.location.lat()
                const lng = geometry.location.lng()
                this.center = { lat, lng }
                this.marker.position = { lat, lng }
                this.userLocation = { lat, long: lng }
                this.addressText = target.formatted_address || this.addressText
                this.fetchBranchesByCoords()
            }
        },
        confirmLocation() {
            if (!this.marker.position || !this.selectedBranchId) {
                if (this.$toast && typeof this.$toast.warning === 'function') {
                    this.$toast.warning(this.$t('selectPickupStore') || 'Select a branch first');
                }
                return;
            }

            const payload = {
                address: this.addressText,
                lat: this.marker.position.lat,
                lng: this.marker.position.lng,
                type: this.addressType === 'other' ? (this.otherType || 'other') : this.addressType,
                place: this.marker.details,
                branchId: this.selectedBranchId,
            }

            const selectedBranch = this.branches.find(branch => branch.id === this.selectedBranchId);
            if (selectedBranch) {
                const branchPayload = selectedBranch.raw || selectedBranch;
                this.setDeliveryBranch(branchPayload);
                this.setOrderMode(DELIVERY_TYPES.PICKUP);
            }

            if (this.userLocation.lat && this.userLocation.long) {
                this.setUserLocation(this.userLocation);
            }

            this.$emit('confirm', payload)
            this.$router.push({ name: 'Add To Cart' })
        },
        statusLabel(status) {
            if (status === 'available') return this.$t('available') || 'Available'
            if (status === 'partial') return this.$t('partiallyAvailable') || 'Partially Available'
            return this.$t('outOfStock') || 'Out of Stock'
        },
        toggleProducts(id) {
            this.$set(this.expanded, id, !this.expanded[id]);
            this.fetchBranchesCart(id)
        },
        isExpanded(id) {
            return !!this.expanded[id];
        },
        getProductsForStore(id) {
            return this.storeProducts[id] || [];
        },
        // incQty(storeId, idx) {
        //     const list = this.getProductsForStore(storeId);
        //     if (list[idx]) list[idx].qty++;
        // },
        // decQty(storeId, idx) {
        //     const list = this.getProductsForStore(storeId);
        //     if (list[idx] && list[idx].qty > 1) list[idx].qty--;
        // },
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
                            this.fetchBranchesCart(storeId);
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
        mapCartStatus(cartStatus) {
            if (!cartStatus) return { class: 'available', label: 'Available' };

            const s = cartStatus.toLowerCase();

            if (s === 'available')
                return { class: 'available', label: 'Available' };

            if (s === 'partial')
                return { class: 'partial', label: 'Partially Available' };

            if (s === 'out of stock')
                return { class: 'out', label: 'Out of Stock' };

            return { class: 'available', label: 'Available' };
        },

        fetchBranchesByCoords() {
            const queryParams = this.getPersonalizeQuery();
            this.isLoading = true;
            EPharmacyService.getBranches(queryParams)
                .then((resp) => {
                    const { status, data = {} } = resp.data || {};
                    if (status) {
                        const { items = [] } = data || {};
                        const sortedItems = [...(items || [])].sort((a, b) => {
                            const parsedA = typeof a.DISTANCE_KM === 'number' ? a.DISTANCE_KM : Number(a.DISTANCE_KM);
                            const parsedB = typeof b.DISTANCE_KM === 'number' ? b.DISTANCE_KM : Number(b.DISTANCE_KM);
                            const distA = Number.isFinite(parsedA) ? parsedA : Number.MAX_VALUE;
                            const distB = Number.isFinite(parsedB) ? parsedB : Number.MAX_VALUE;
                            return distA - distB;
                        });
                        console.log(sortedItems, 'sortedItems');
                        const normalized = sortedItems.map((branch, idx) => {
                            const statusObj = this.mapCartStatus(branch.CART_STATUS);

                            return {
                                id: branch.ID,
                                name: branch.NAME_EN || branch.NAME_AR || '',
                                distance: branch.DISTANCE_KM !== undefined
                                    ? Number(branch.DISTANCE_KM).toFixed(2)
                                    : '0.00',
                                nearest: idx === 0,

                                // 👇 Correct status results
                                status: statusObj.class,
                                statusLabel: statusObj.label,

                                lat: branch.LAT,
                                lng: branch.LNG,
                                raw: branch,
                            };
                        });

                        this.branches = normalized;
                        if (normalized.length && !this.selectedBranchId) {
                            this.selectedBranchId = normalized[0].id;
                        }
                    } else {
                        this.branches = [];
                    }
                })
                .catch(() => {
                    this.branches = [];
                })
                .finally(() => {
                    this.isLoading = false;
                });
        },

        fetchBranchesCart(id) {
            EPharmacyService.getBranchesCart(id)
                .then((resp) => {
                    const { status, data = {} } = resp.data || {};
                    if (status) {
                        const { items = [] } = data || {};

                        const mapped = items.map(item => ({
                            id: item.PRODUCT_ID,
                            CART_ID: item.CART_ID, // Add this
                            image: item.IMAGE || require('../../assets/images/pharmacy/product-placeholder.png'),
                            title: item.VIEWPRODUCT_MEDICINE_NAME,
                            presc: item.PRODUCT_PRESCRIPTION_REQUIRED == 1,
                            qty: item.CART_QUANTITY || 1,
                            price: item.VIEWPRODUCT_CHARGE,
                            STOCK_QUANTITY: item.STOCK_QUANTITY,
                            FREE_PRODUCT_STOCK_QUANTITY: item.FREE_PRODUCT_STOCK_QUANTITY,
                            isBundle: item.IS_BUNDLE,
                            buyQty: item.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY,
                            freeQty: item.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY,
                            sameBuyAndFree: item.SAME_BUY_FREE === true,
                        }));
                        this.$set(this.storeProducts, id, mapped);

                        console.log("Mapped Products for store:", id, mapped);
                    }
                })
        },
        incQty(storeId, idx) {
            const list = this.getProductsForStore(storeId);
            const p = list[idx];
            if (!p) return;

            // Optimistic Update
            this.increaseQuantityLocal(p);

            const body = { PRODUCT_ID: p.id, QUANTITY: p.qty };

            EPharmacyService.addToCart(body)
                .then(resp => {
                    const { status, data } = resp.data || {};
                    if (!status) {
                        // rollback
                        this.decreaseQuantityLocal(p);
                        return;
                    }

                    const { CART, count, GUEST_ID } = data;

                    // update global cart
                    this.setCart(count);

                    // optional save single cart item
                    this.addCartProduct({
                        CART_ID: CART.ID,
                        CART_QUANTITY: CART.QUANTITY,
                        STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
                        OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
                        PRODUCT_ID: CART.PRODUCT.ID
                    });

                    if (GUEST_ID) userService.setGuestId(GUEST_ID);

                    // Refresh the cart data for this store
                    this.fetchBranchesCart(storeId);
                })
                .catch(() => {
                    // rollback on fail
                    this.decreaseQuantityLocal(p);
                });
        },

        decQty(storeId, idx) {
            const list = this.getProductsForStore(storeId);
            const p = list[idx];
            if (!p || p.qty <= 1) return;

            // Optimistic update
            this.decreaseQuantityLocal(p);

            const body = { PRODUCT_ID: p.id, QUANTITY: p.qty };

            EPharmacyService.addToCart(body)
                .then(resp => {
                    const { status, data } = resp.data || {};
                    if (!status) {
                        // rollback
                        this.increaseQuantityLocal(p);
                        return;
                    }

                    const { CART, count, GUEST_ID } = data;
                    this.setCart(count);

                    this.addCartProduct({
                        CART_ID: CART.ID,
                        CART_QUANTITY: CART.QUANTITY,
                        STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
                        OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
                        PRODUCT_ID: CART.PRODUCT.ID
                    });

                    if (GUEST_ID) userService.setGuestId(GUEST_ID);

                    // Refresh the cart data for this store
                    this.fetchBranchesCart(storeId);
                })
                .catch(() => {
                    this.increaseQuantityLocal(p);
                });
        },

        // Helper methods for quantity management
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

        decreaseQuantityLocal(product) {
            product.qty--;
            if (this.isBundleOffer(product)) {
                let buyQuantityToIncrease = product.buyQty || 0;
                let freeQuantityToIncrease = product.freeQty || 0;
                if (this.areBuyAndFreeProductsSame(product)) {
                    const collectiveQuantity = buyQuantityToIncrease + freeQuantityToIncrease;
                    buyQuantityToIncrease = freeQuantityToIncrease = collectiveQuantity;
                }
                product.STOCK_QUANTITY = (product.STOCK_QUANTITY || 0) + buyQuantityToIncrease;
                product.FREE_PRODUCT_STOCK_QUANTITY = (product.FREE_PRODUCT_STOCK_QUANTITY || 0) + freeQuantityToIncrease;
            } else {
                product.STOCK_QUANTITY = (product.STOCK_QUANTITY || 0) + 1;
            }
        },
    },
}
</script>

<style lang="scss" scoped>
.select-location-map {
    position: relative;
    width: 100%;
    height: 100vh;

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
        width: 492px;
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

                &.partial .dot {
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

            .status.partial {
                color: #FFC107;
                border: 2px solid #FFC107;
            }

            .status.partial .dot {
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