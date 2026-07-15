<template>
    <div class="my-profile-main">
        <div class="left-section">
            <div class="heading">
                <span>{{ $t('profile.profile') }}</span>
            </div>
            <div class="tabs-section">
                <div class="tabs-wrapper">
                    <div class="particular-tab" v-for="tab of tabs" @click="handleChangeTab(tab.title)"
                        :class="{ active: tab.title == activeTab }">
                        <div class="tab-title">
                            <span>{{ $t(tab.title) }}</span>
                        </div>
                        <div class="arrow-icon">
                            <img src="../../assets/images/pharmacy/dark-blue-right-arrow.svg" alt=""
                                v-if="tab.title != activeTab">
                            <img src="../../assets/images/pharmacy/right-arrow-green-icon.svg" alt="" v-else>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="right-section">
            <div class="section-header">
                <div class="heading">
                    <span>{{ $t(activeTab) }}</span>
                </div>

                <div class="action-buttons w400">

                    <div class="update-btn small" v-if="activeTab == 'addresses' && !addAddressMode">
                        <button @click="goToCreate">{{ $t('add-new') }}</button>
                    </div>
                </div>

            </div>

            <div class="my-orders-section" v-if="activeTab == 'my-orders'">
                <div class="my-orders-tabs">
                    <div class="tabs-wrapper">
                        <div class="particular-tab" v-for="orderTab of orderTabs"
                            :class="{ active: orderTab.title == activeOrderTab }"
                            @click="changeOrderTab(orderTab.title)">
                            <div class="tab-title">
                                <span class="dot"
                                    v-if="showDotIcon(orderTab) && orderChatUnreadCount[orderTab.unread_key]">
                                    {{ orderChatUnreadCount[orderTab.unread_key] }}
                                </span>
                                <span>{{ $t(orderTab.title) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="orders-wrapper">
                    <div class="particular-order" v-for="order of orders">
                        <div class="upper-section">
                            <div class="info-part">
                                <div class="title w200">
                                    <span>{{ $t('order-id') }}</span>
                                </div>
                                <div class="info prominant info-section">
                                    <span>#{{ order.ID }}</span>
                                    <span class="dot"
                                        v-if="order.IS_PRE_ORDER_ITEM && order.preOrderAdminMessageCount">{{
                                            order.preOrderAdminMessageCount }}</span>
                                    <span class="dot"
                                        v-else-if="order.STATUS === 'rejected' && order.rejectedAdminMessageCount">{{
                                            order.rejectedAdminMessageCount }}</span>
                                    <div class="chat-icon" v-if="showRejectedChatIcon(order)"
                                        @click="goToOrderDetail(order, true)">
                                        <img src="../../assets/images/pharmacy/chat-frame.svg" alt="">
                                    </div>
                                </div>
                            </div>
                            <div class="info-part" v-if="activeOrderTab !== 'preOrder'">
                                <div class="title w200">
                                    <span>{{ $t('delivery-mode') }}</span>
                                </div>
                                <div class="info">
                                    <span>{{ $t(normalizeOrderMode(order.ORDER_MODE)) ||
                                        normalizeOrderMode(order.ORDER_MODE) }}</span>
                                </div>
                            </div>
                            <div class="info-part">
                                <div class="title w200">
                                    <span>{{ $t('order-status') }}</span>
                                </div>
                                <div class="info">
                                    <span>{{ $t(getOrderStatus(order.STATUS)) }}</span>
                                </div>
                            </div>
                            <div class="capsule-btn" @click="reorderProducts(order)">
                                <span class="text w200">{{ $t('reorder') }}</span>
                                <img src="../../assets/images/pharmacy/reset-green-icon.svg" alt="">
                            </div>
                            <div class="capsule-btn" @click="goToChat(order.ID)" v-if="showChatButton(order)">
                                <span class="text w200">{{ $t('chat') }}</span>
                            </div>
                            <div class="capsule-btn view" @click="goToOrderDetail(order)">
                                <span class="text w200">{{ $t('view') }}</span>
                            </div>
                        </div>
                        <div class="lower-section">
                            <div class="address-section">
                                <div class="address-section-left-section"
                                    v-if="order.ORDER_MODE == ORDER_MODES.NORMAL_DELIVERY || order.ORDER_MODE == ORDER_MODES.FAST_DELIVERY">
                                    <div class="location-icon">
                                        <img src="../../assets/images/pharmacy/green-location.svg" alt="">
                                    </div>
                                </div>
                                <div class="address-section-right-section"
                                    v-if="order.ORDER_MODE == ORDER_MODES.NORMAL_DELIVERY || order.ORDER_MODE == ORDER_MODES.FAST_DELIVERY">
                                    <div class="heading">
                                        <span>{{ $t('address') }}</span>
                                    </div>
                                    <div class="address w200">
                                        {{ order.ADDRESS ? order.ADDRESS.ADDRESS : '-' }}
                                    </div>
                                </div>
                            </div>
                            <div class="order-schedule-section">
                                <div class="schedule-wrapper">
                                    <div class="particular-schedule">
                                        <div class="calendar-icon">
                                            <img src="../../assets/images/pharmacy/green-calendar.svg" alt="">
                                        </div>
                                        <div class="schedule">
                                            <div class="heading">
                                                <span>{{ $t('orderCreatedDateTime') }}</span>
                                            </div>
                                            <div class="schedule-text w200">{{ order.ORDER_DATE }}</div>
                                        </div>
                                    </div>
                                    <div class="particular-schedule"
                                        v-if="activeOrderTab === 'active' && order.ORDER_MODE != ORDER_MODES.PICKUP_NOW && order.ORDER_MODE != ORDER_MODES.FAST_DELIVERY">
                                        <div class="calendar-icon">
                                            <img src="../../assets/images/pharmacy/green-calendar.svg" alt="">
                                        </div>
                                        <div class="schedule">
                                            <div class="heading">
                                                <span>{{ $t('Order Schedule Date & Time:') }}</span>
                                            </div>
                                            <div class="schedule-text w200">{{ order.SCHEDULE_DATE }}
                                            </div>
                                        </div>
                                    </div>
                                    <!-- for completed date -->
                                    <div class="particular-schedule"
                                        v-if="activeOrderTab === 'completed' && order.COMPLETED_DATE">
                                        <div class="calendar-icon">
                                            <img src="../../assets/images/pharmacy/green-calendar.svg" alt="">
                                        </div>
                                        <div class="schedule">
                                            <div class="heading">
                                                <span>{{ $t('orderCompletedDateTime') }}</span>
                                            </div>
                                            <div class="schedule-text w200">{{ order.COMPLETED_DATE }}</div>
                                        </div>
                                    </div>
                                    <!-- for  cancellation date  -->
                                    <div class="particular-schedule"
                                        v-if="activeOrderTab === 'cancelled' && order.CANCELLATION_DATE">
                                        <div class="calendar-icon">
                                            <img src="../../assets/images/pharmacy/green-calendar.svg" alt="">
                                        </div>
                                        <div class="schedule">
                                            <div class="heading">
                                                <span>{{ $t('orderCancellationDateTime') }}</span>
                                            </div>
                                            <div class="schedule-text w200">{{ order.CANCELLATION_DATE }}</div>
                                        </div>
                                    </div>
                                    <!-- for  reject date  -->
                                    <div class="particular-schedule"
                                        v-if="activeOrderTab === 'rejected' && order.REJECTION_DATE">
                                        <div class="calendar-icon">
                                            <img src="../../assets/images/pharmacy/green-calendar.svg" alt="">
                                        </div>
                                        <div class="schedule">
                                            <div class="heading">
                                                <span>{{ $t('orderRejectedDateTime') }}</span>
                                            </div>
                                            <div class="schedule-text w200">{{ order.REJECTION_DATE }}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="order-amount-section">
                                <div class="info-part">
                                    <div class="title w200">
                                        <span>{{ $t('paid-amount') }}</span>
                                    </div>
                                    <div class="info prominant">
                                        <span dir="ltr">
                                            <img src="../../assets/images/pharmacy/Riyal_black.svg" alt="">
                                            {{ formatProductPrice(order.AMOUNT) }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="bottom-section w200">
                            <div class="reason w200" v-if="order.CANCELLATION_REASON">
                                <span>{{ "Cancellation Reason" }}</span>
                                <p>{{ order.CANCELLATION_REASON.replace(/-/g, ' ') }}</p>
                            </div>
                            <div class="reason w200" v-if="order.CANCELLATION_MESSAGE">
                                <span>{{ "Cancellation Message" }}</span>
                                <p>{{ order.CANCELLATION_MESSAGE.replace(/-/g, ' ') }}</p>

                                <!-- <p>{{ order.CANCELLATION_MESSAGE }}</p> -->
                            </div>
                        </div>
                    </div>
                </div>

                <b-pagination v-model="currentPage" :total-rows="totalRows" :per-page="getPerPageSelection"
                    class="my-0 justify-content-end" v-if="getPerPageSelection" @change="onPageChange"></b-pagination>



            </div>
            <div class="address-section" v-else>
                <div class="address-wrapper" v-if="!addAddressMode">
                    <div class="particular-address" v-for="address of addresses">
                        <div class="particular-address-left-part">

                            <div class="radio-btn" v-if="addressPicker">
                                <input type="radio" accentcolor="green" @change="handlePickAddress(address)"
                                    :checked="isSelectedAddress(address)">
                            </div>

                            <div class="second-left-part">
                                <div class="address-type">
                                    <span>{{ address.ADDRESS_NAME }}</span>
                                </div>
                                <div class="street-address w200">
                                    <span>{{ address.ADDRESS }}</span>
                                </div>
                            </div>
                        </div>
                        <div class="particular-address-right-part" v-if="!addressPicker">
                            <div class="delete-icon cp" @click="handleDeleteAddress(address.ID)">
                                <img src="../../assets/images/pharmacy/delete-icon.svg" alt="">
                            </div>
                            <!-- <div class="icon cp" @click="handleOpenAddressForm(address)">
                                <img src="../../assets/images/pharmacy/green-pencil.svg" alt="">
                            </div> -->
                        </div>
                    </div>
                </div>
                <form class="add-address-section" v-if="addAddressMode" @submit.prevent="onSubmit">
                    <div class="action-buttons">
                        <div class="update-btn small green" v-if="addAddressMode">
                            <button>{{ addressForm.ID ? $t('update') : $t('save') }}</button>
                        </div>
                        <div class="update-btn small gray" v-if="addAddressMode">
                            <button @click="resetAddressForm()">{{ $t('cancel') }}</button>
                        </div>
                    </div>
                    <div class="map-section">
                        <div class="map-container">
                            <GmapMap :center="center" :zoom="12" style="width: 100%; height: 500px"
                                @click="placeMarker">
                                <GmapMarker v-if="marker.position" :position="marker.position" :clickable="true"
                                    :draggable="false" />
                            </GmapMap>
                            <!-- <img src="../../assets/images/pharmacy/dummy-gmap.png" alt=""> -->
                        </div>
                    </div>

                    <div class="fields-wrapper less-gap">
                        <div class="input-field">
                            <label for="">{{ $t('address') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="$t('enterAddress')" v-model="addressForm.ADDRESS"
                                        required>
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('address-name') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="$t('enterName')" v-model="addressForm.ADDRESS_NAME"
                                        required>
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('street') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="$t('enterName')" v-model="addressForm.STREET"
                                        required>
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('city') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="$t('enterCity')" v-model="addressForm.CITY"
                                        required>
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('state') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="$t('enterState')" v-model="addressForm.STATE"
                                        required>
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('country') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="$t('enterCountry')" v-model="addressForm.COUNTRY"
                                        required>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
<script>
import { EPharmacyService, userService } from "../../services";
import { GmapMap, GmapMarker } from "vue2-google-maps";
import { ORDER_STATUSES, ORDER_MODES, ROUTE_NAMES } from "../../constants/epharmacy";
import { mapActions, mapGetters } from "vuex";

export default {
    name: 'my-account',
    data() {
        return {
            totalRows: 1,
            currentPage: 1,
            getPerPageSelection: 10,
            totalRows: 0,
            orders: [],
            messageListener: null,
            ORDER_MODES,
            tabs: [
                { title: 'my-orders' },
                // { title: 'addresses' },
            ],
            addressForm: {
                ADDRESS: "",
                ADDRESS_NAME: "",
                STREET: "",
                CITY: "",
                STATE: "",
                COUNTRY: "",
                LATITUDE: 0,
                LONGITUDE: 0,
            },
            deliveryMethodQuery: {},
            addressPicker: false,
            center: { lat: 37.7749, lng: -122.4194 },
            marker: {
                position: null,
                details: null,
            },
            geocoder: null,
            orderTabs: [
                { title: 'active' },
                { title: 'completed' },
                { title: 'cancelled' },
                { title: 'rejected', unread_key: 'rejected' },
                { title: 'preOrder', unread_key: 'pre_order' },
            ],
            activeTab: 'my-orders',
            activeOrderTab: 'active',
            addAddressMode: false,
            selectedDeliveryAddress: null,
            addresses: []
        }
    },
    watch: {
        '$route.query': {
            handler(query) {
                const { tab = '', orderTab = '' } = query;
                if (tab) {
                    this.activeTab = tab;
                }
                if (orderTab) {
                    this.activeOrderTab = orderTab;
                } else if (this.activeOrderTab) {
                }
                this.getMyOrders();
            },
            immediate: true,
            deep: true
        }
    },
    methods: {
        ...mapActions("pharmacy", ['setOrderChatUnreadCount']),
        normalizeOrderMode(mode) {
            if (!mode) return '';
            // Add more mappings as needed
            const map = {
                normal_pickup: 'normalPickup',
                regular_pickup: 'regularPickup',
                express_delivery: 'expressDelivery',
                home_delivery: 'homeDelivery',
                normal_delivery: 'normalDelivery',
                pickup_now: 'pickupNow',
                ready_for_pickup: 'readyForPickup',
                under_process: "underProcess",
                delivered: 'delivered',
                rider_assigned: 'riderAssigned',

                // Add other modes here
            };
            // Fallback: capitalize words
            return map[mode] || mode.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        },
        goToCreate(){
            this.$router.push({name: ROUTE_NAMES.SELECT_LOCATION_MAP});
        },
        getOrderChatUnreadCount() {
            EPharmacyService.getOrderChatUnreadCount().then((resp) => {
                const { status = false, data = {} } = resp.data || {};
                if (status) {
                    const unreadCount = {
                        ...data.unreadCounts,
                        total: data.unreadCounts.rejected + data.unreadCounts.pre_order
                    }
                    this.setOrderChatUnreadCount(unreadCount);
                }
            })
        },
        listenForegroundMessages() {
            this.messageListener = () => {
                if (this.activeTab === 'my-orders') {
                    if (Notification.permission === 'granted') {
                        this.getMyOrders(false);
                    }
                }
            }

            window.addEventListener('foreground-message', this.messageListener)
        },
        unsubscribeMessageListener() {
            if (this.messageListener) {
                window.removeEventListener('foreground-message', this.messageListener);
            }
        },
        showChatButton(order) {
            const statuses = [
                ORDER_STATUSES.UNDER_PROCESS,
                ORDER_STATUSES.DELIVERED
            ]
            return order.IS_PRE_ORDER_ITEM && statuses.includes(order.STATUS);
        },
        // showChatButton(order) {
        //     return order.IS_PRE_ORDER_ITEM && order.STATUS === ORDER_STATUSES.UNDER_PROCESS
        // },
        showRejectedChatIcon(order) {
            return order.STATUS === ORDER_STATUSES.REJECTED;
        },
        normalizeOrderStatus(status) {
            if (!status) return '';
            const map = {
                active: 'active',
                completed: 'completed',
                cancelled: 'cancelled',
                rejected: 'rejected',
                preOrder: 'preOrder',
                open: 'open',
                ready_for_pickup: 'readyForPickup',
                pickup_now: 'pickupNow',
                rider_assigned: 'riderAssigned',
                under_process: "underProcess",
                delivered: 'delivered',
                // Add other statuses here
            };
            return map[status] || status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        },
        showDotIcon(orderTab) {
            return orderTab.title === 'preOrder' || ORDER_STATUSES.REJECTED
        },
        goToChat(id) {
            this.$router.push({ name: 'Order Chat', params: { id } })
        },
        handleChangeTab(tab) {
            this.$router.push({ name: 'My Account', query: { tab, orderTab: this.activeOrderTab } });
        },
        isOrderDelivered(order) {
            return order.STATUS === ORDER_STATUSES.DELIVERED;
        },
        handlePickAddress(address) {
            this.selectedDeliveryAddress = address;
            userService.setDeliveryAddress(address);
            this.$router.push({ name: 'Delivery Method', query: this.deliveryMethodQuery })
            // this.$router.back();
        },
        reorderProducts(order) {
            const { ID: orderId } = order;
            order.ITEMS = order.ITEMS || [];
            const isPreOrder = order.ITEMS.length === 1 && order.ITEMS[0].PRODUCT && order.ITEMS[0].PRODUCT.IS_PRE_ORDER_ITEM;
            if (isPreOrder) {
                const productId = order.ITEMS[0].PRODUCT.ID;
                this.$router.push({ name: 'Add To Cart', query: { productId } });
            } else {
                const query = this.getPersonalizeQuery();
                EPharmacyService.reorderProducts(orderId, query).then((resp) => {
                    const { status = false } = resp.data || {};
                    if (status) {
                        this.successToast(this.$t('productsReorderedSuccessfully'));
                        this.navigateTo('Add To Cart');
                    }
                })
            }
        },
        isSelectedAddress(address) {
            if (this.selectedDeliveryAddress) {
                return address.ID == this.selectedDeliveryAddress.ID
            } else {
                return false;
            }
        },
        async handleDeleteAddress(addressId) {
            const resp = await this.confirmModal('areYouSureYouWantToDelete', 'yes', 'no');
            const { value = false } = resp || {};
            if (value) {
                EPharmacyService.deleteUserAddress(addressId).then(() => {
                    this.$t('addressDeletedSuccessfully');
                    const deliveryAddress = userService.getDeliveryAddress();
                    if (deliveryAddress) {
                        if (deliveryAddress.ID == addressId) {
                            userService.removeDeliveryAddress();
                        }
                    }
                    this.getUserAddresses();
                })
            }
        },
        onSubmit() {
            if (!this.addressForm.LATITUDE || !this.addressForm.LONGITUDE) {
                this.warningToast(this.$t('pleaseSelectLocationOnMap'));
                return;
            }
            if (this.addressForm.ID) {
                this.updateUserAddress();
            } else {
                this.createUserAddress();
            }
        },
        createUserAddress() {
            EPharmacyService.createUserAddress(this.addressForm).then((resp) => {
                const { status } = resp.data;
                if (status) {
                    this.addAddressMode = false;
                    this.successToast(this.$t('addressCreatedSuccessfully'));
                    this.getUserAddresses();
                }
            })
        },
        updateUserAddress() {
            const body = { ...this.addressForm };
            delete body.ID;
            EPharmacyService.updateUserAddress(this.addressForm.ID, body).then((resp) => {
                const { status } = resp.data;
                if (status) {
                    this.addAddressMode = false;
                    this.successToast(this.$t('addressUpdatedSuccessfully'));
                    this.getUserAddresses();
                }
            })
        },
        placeMarker(event) {
            const lat = event.latLng.lat();
            const lng = event.latLng.lng();
            this.marker.position = { lat, lng };

            // Fetch place details using Google Maps Geocoder API
            this.geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                if (status === "OK" && results[0]) {
                    this.marker.details = results[0];
                    const place = results[0];
                    const components = place.address_components;
                    const getComponent = (types) => {
                        return (components.find(c => types.every(t => c.types.includes(t))) || {}).long_name || '';
                    }

                    this.addressForm = {
                        ADDRESS: place.formatted_address,
                        ADDRESS_NAME: '',
                        STREET: getComponent(['route']),
                        CITY: getComponent(['locality']) || getComponent(['sublocality']),
                        STATE: getComponent(['administrative_area_level_1']),
                        COUNTRY: getComponent(['country']),
                        LATITUDE: lat,
                        LONGITUDE: lng,
                        ID: this.addressForm.ID
                    };
                } else {
                    this.marker.details = { formatted_address: "No address found" };
                }
            });

        },

        handleOpenAddressForm(address = null) {
            this.addAddressMode = true;
            if (address) {
                this.addressForm = { ...address };
                this.center.lat = address.LATITUDE;
                this.center.lng = address.LONGITUDE;
                this.marker.position = { lat: address.LATITUDE, lng: address.LONGITUDE }
            } else {
                this.getUserLocation();
            }
        },
        getUserLocation() {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    this.center.lat = lat;
                    this.center.lng = lng;
                }
            );
        },

        getMyOrders(shouldLoad = true) {
            let query = `?status=${this.activeOrderTab}&page=${this.currentPage}&perPage=${this.getPerPageSelection}`;
            if (this.activeOrderTab === 'preOrder') {
                query += `&is_pre_order=1`;
            }
            if (shouldLoad) this.setLoadingState(true);
            EPharmacyService.getMyOrders(query).then((resp) => {
                const { status } = resp.data;
                if (status) {
                    const { items = [], total_records = 0 } = resp.data.data || {};
                    this.totalRows = total_records;
                    this.orders = items.map((order) => {
                        order.CREATED_AT = this.formatDateTime(order.CREATED_AT, false);
                        order.ORDER_DATE = this.formatDateTime(order.ORDER_DATE, false);
                        if (order.SCHEDULE_DATE) order.SCHEDULE_DATE = this.formatDateTime(order.SCHEDULE_DATE, false);
                        if (order.CANCELLATION_DATE) order.CANCELLATION_DATE = this.formatDateTime(order.CANCELLATION_DATE, false);
                        if (order.COMPLETED_DATE) order.COMPLETED_DATE = this.formatDateTime(order.COMPLETED_DATE, false);
                        if (order.REJECTION_DATE) order.REJECTION_DATE = this.formatDateTime(order.REJECTION_DATE, false);
                        return order;
                    });
                }
            }).finally(() => this.setLoadingState(false))
        },

        onPageChange(page) {
            this.currentPage = page;
            this.getMyOrders();
        },

        getUserAddresses() {
            EPharmacyService.getUserAddresses().then((resp) => {
                const { status } = resp.data;
                if (status) {
                    this.addresses = resp.data.data.items;
                }
            })
        },
        changeOrderTab(orderTab) {
            this.currentPage = 1;
            this.$router.push({ name: 'My Account', query: { tab: this.activeTab, orderTab } });
        },
        resetAddressForm() {
            this.addAddressMode = !this.addAddressMode;
            for (let key in this.addressForm) this.addressForm[key] = '';
        },
        goToOrderDetail(order, isChatOpen = false) {
            const query = {
                id: order.ID,
                status: this.activeOrderTab
            }
            if (this.activeOrderTab === 'rejected' && isChatOpen) {
                query['unreadCount'] = order.rejectedAdminMessageCount;
                query.isChatOpen = isChatOpen;
            }
            this.$router.push({ name: 'Order Detail', query });
        },
        getOrderStatus(status) {
            switch (status) {
                case ORDER_STATUSES.OPEN_ORDER:
                    return 'orderPlaced';
                case ORDER_STATUSES.READY_FOR_PICKUP:
                    return 'readyForPickup';
                case ORDER_STATUSES.UNDER_PROCESS:
                    return 'orderConfirmed';
                case ORDER_STATUSES.PREPARING:
                    return 'orderProcessed';
                case ORDER_STATUSES.ON_THE_WAY:
                    return 'outForDelivery';
                case ORDER_STATUSES.ARRIVED:
                    return 'arrived';
                case ORDER_STATUSES.DELIVERED:
                    return 'delivered';
                case ORDER_STATUSES.RIDER_ASSIGNED:
                    return 'readyToShip';
                case ORDER_STATUSES.ORDER_PICKED:
                    return 'outForDelivery';
                case ORDER_STATUSES.RETURNED:
                    return 'returned';
                case ORDER_STATUSES.CANCELLED:
                    return 'cancelled';
                case ORDER_STATUSES.REJECTED:
                    return 'rejected';
                default:
                    return ''
            }

        }
    },
    mounted() {
        this.addressPicker = this.$route.query.addressPicker;
        if (this.addressPicker) {
            this.tabs.splice(0, 1);
            const query = { ...this.$route.query };
            delete query.tab;
            delete query.addressPicker;
            this.deliveryMethodQuery = query;

        }
        this.$gmapApiPromiseLazy().then(() => {
            this.geocoder = new google.maps.Geocoder();
        });
        this.getUserAddresses();
        this.getOrderChatUnreadCount();
        this.selectedDeliveryAddress = userService.getDeliveryAddress();
        this.listenForegroundMessages();
    },
    beforeDestroy() {
        this.unsubscribeMessageListener();
    },
    computed: {
        ...mapGetters('pharmacy', ['orderChatUnreadCount'])
    }
}
</script>

<style lang="scss" scoped>
.my-profile-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    gap: 2em;

    .chat-icon {
        cursor: pointer;
    }

    @media screen and (max-width:1100px) {
        flex-direction: column;

    }

    @media screen and (max-width:575.98px) {
        padding-bottom: 3rem;
    }

    .left-section {
        width: 30%;
        display: flex;
        flex-direction: column;
        gap: 1.5em;

        @media screen and (max-width:1100px) {
            width: 100%;

        }

        .heading {
            font-size: 20px;
            font-weight: 400;
            color: #1E445C;
        }

        .tabs-section {
            width: 100%;

            .tabs-wrapper {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .particular-tab {
                    width: 100%;
                    height: 48px;
                    padding: 0 1.5em;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border: 1px solid #E2E8F0;
                    cursor: pointer;

                    .tab-title {
                        font-size: 16px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    .arrow-icon {
                        img {
                            &:dir(rtl) {
                                rotate: 180deg;
                            }
                        }
                    }

                    &.active {
                        background: var(--theme-default);
                        border: none;

                        .tab-title {
                            color: white;
                        }
                    }
                }
            }
        }
    }

    .right-section {
        width: 70%;
        display: flex;
        flex-direction: column;
        gap: 3.5em;

        @media screen and (max-width:1100px) {
            width: 100%;
        }


        .action-buttons {
            display: flex;
            gap: 1em;
            justify-content: flex-end;

            @media screen and (max-width:350px) {
                width: 100%;

            }
        }

        .section-header {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;

            @media screen and (max-width:500px) {
                flex-direction: column;
                gap: 10px;
                align-items: start;

            }

            .heading {
                font-size: 20px;
                font-weight: 400;
                color: #1E445C;
            }
        }

        .update-btn {
            @media screen and (max-width:350px) {
                width: 100%;
            }

            button {
                width: 160px;
                height: 56px;
                font-size: 16px;
                font-weight: 400;
                color: white;
                border-radius: 9px;
                background: #1E445C;
                border: none;
                outline: none;

                @media screen and (max-width:350px) {
                    width: 100%;
                }
            }

            &.small {
                button {
                    height: 40px;
                }
            }

            &.green {
                button {
                    background: var(--theme-default);
                }
            }

            &.gray {
                button {
                    background: none;
                    color: #808D9E;
                    border: 1px solid #E2E8F0;
                }
            }
        }

        .fields-wrapper {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(calc(50% - 1em), 1fr));
            gap: 3em 2em;

            @media screen and (max-width:800px) {
                gap: 1em 1em;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));

            }

            &.less-gap {
                gap: .8em 2em;

                .input-field {
                    gap: .5em;
                }
            }

            &.change-password {
                display: flex;
                flex-direction: column;
                gap: 1em;

                .input-field {
                    width: 440px;

                    @media screen and (max-width:1100px) {
                        width: 100%;

                    }
                }
            }

            .input-field {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1.5em;

                label {
                    color: #1E445C;
                    font-size: 14px;
                    font-weight: 400;
                }

                .field-wrap {
                    width: 100%;
                    display: flex;
                    flex-direction: column;

                    .field {
                        width: 100%;
                        height: 45px;
                        border: 1px solid #E2E8F0;
                        border-radius: 8px;
                        padding: .1em 1em;

                        input {
                            width: 100%;
                            height: 100%;
                            color: #808D9E;
                            font-size: 14px;
                            font-weight: 400;
                            border: none;
                            outline: none;
                        }
                    }
                }
            }
        }

        .profile-section {
            width: 100%;
        }

        .my-orders-section {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 1.5em;

            @media screen and (max-width:600px) {
                width: 100%;
            }

            .my-orders-tabs {
                width: 100%;

                .tabs-wrapper {
                    width: 100%;
                    display: flex;

                    .particular-tab {
                        width: 110px;
                        display: flex;
                        justify-content: center;
                        cursor: pointer;
                        border-bottom: 3px solid #E2E8F0;

                        @media screen and (width: 450px) {
                            width: unset;
                        }

                        .tab-title {
                            font-size: 16px;
                            font-weight: 400;
                            color: #808D9E;
                            padding-bottom: 1em;
                            position: relative;

                            @media screen and (max-width: 450px) {
                                font-size: 12px;
                            }

                            .dot {
                                position: absolute;
                                top: -8px;
                                right: 0px;
                                width: 18px;
                                height: 18px;
                                border-radius: 50%;
                                display: flex;
                                justify-content: center;
                                align-items: start;
                                color: white;
                                font-size: 9px;
                                font-weight: 400;
                                background-color: red;
                            }
                        }

                        &.active {
                            border-bottom: 3px solid var(--theme-default);

                            .tab-title {
                                color: var(--theme-default);
                            }
                        }
                    }
                }
            }

            .orders-wrapper {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .particular-order {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;
                    padding: 1em;
                    border-radius: 12px;
                    border: 1px solid #E2E8F0;

                    @media screen and (max-width:600px) {
                        flex-direction: column;
                    }

                    .info-part {
                        text-transform: capitalize;

                        .title {
                            font-size: 10px;
                            font-weight: 400;
                            color: #4C4C4C;
                        }

                        .info {
                            color: var(--theme-default);
                            font-size: 10px;
                            font-weight: 400;

                            &.info-section {
                                display: flex;
                                gap: .5em;
                                align-items: center;
                                justify-content: center;

                                .chat-icon img {
                                    width: 20px;
                                    height: 20px;
                                }
                            }

                            &.prominant {
                                color: #1E445C;
                                font-size: 12px;
                            }

                            .dot {
                                width: 18px;
                                height: 18px;
                                background: crimson;
                                border-radius: 50%;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                color: white;
                                font-size: 10px;
                            }

                            span {
                                img {
                                    filter: brightness(0) saturate(100%) invert(18%) sepia(40%) saturate(1203%) hue-rotate(183deg) brightness(89%) contrast(93%);
                                }
                            }
                        }
                    }

                    .upper-section {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;

                        @media screen and (max-width:600px) {
                            flex-direction: column;
                            width: 100%;
                            gap: 10px;
                        }

                        .capsule-btn {
                            padding: 0 1em;
                            height: 24px;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            gap: .5em;
                            border: 1px solid var(--theme-default);
                            border-radius: 200px;
                            cursor: pointer;

                            @media screen and (max-width:600px) {
                                width: 100%;
                                gap: 10px;
                            }


                            &.view {
                                padding: 0 2em;
                            }

                            .text {
                                color: #1E445C;
                                font-size: 10px;
                                font-weight: 400;
                            }
                        }
                    }

                    .lower-section {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        gap: 15px;

                        @media screen and (max-width:600px) {
                            flex-direction: column;
                            width: 100%;
                        }

                        .address-section {
                            width: 100%;
                            display: flex;
                            gap: .8em;
                            // /* align-items: center; */
                            color: #4C4C4C;

                            @media screen and (max-width:600px) {
                                width: 100%;
                            }

                            &-right-section {
                                width: 100%;
                                display: flex;
                                flex-direction: column;

                                .heading {
                                    font-size: 12px;
                                    font-weight: 400;
                                }

                                .address {
                                    width: 100%;
                                    word-wrap: break-word;
                                    font-size: 12px;


                                }
                            }

                            &-left-section {
                                padding: 0;
                            }
                        }

                        .order-schedule-section {
                            width: 60%;

                            @media screen and (max-width:600px) {

                                width: 100%;
                            }

                            .schedule-wrapper {
                                width: 100%;
                                display: flex;
                                flex-direction: column;
                                gap: .5em;

                                .particular-schedule {
                                    font-size: 10px;
                                    font-weight: 400;
                                    color: #4C4C4C;
                                    display: flex;
                                    gap: 1em;
                                    align-items: center;

                                    .schedule {
                                        display: flex;
                                        gap: .5em;
                                        width: 235px;

                                    }

                                    .calendar-icon {
                                        img {
                                            width: 13.5px;
                                            height: 13.5px;
                                        }
                                    }
                                }


                            }

                        }

                        .order-amount-section {

                            width: 35%;

                            @media screen and (max-width:600px) {

                                width: 100%;
                            }

                            .info-part {
                                // display: flex;
                                // gap: 10px;
                                // flex-direction: row
                                display: flex;
                                gap: 10px;
                                justify-content: end;
                                -webkit-box-orient: horizontal;
                                -webkit-box-direction: normal;
                                -ms-flex-direction: row;
                                flex-direction: column;
                                align-items: end;
                                text-transform: capitalize;
                            }

                        }
                    }

                    .bottom-section {
                        display: flex;
                        gap: 10px;

                        .reason {

                            display: flex;
                            flex-direction: column;
                            gap: 4px;

                            span {
                                color: #1E445C;
                                margin: 0;
                                font-size: 12px;
                            }

                            p {
                                margin: 0;
                                font-size: 11px;
                            }
                        }
                    }
                }
            }
        }

        .address-section {
            width: 100%;

            .address-wrapper {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1.5em;

                .particular-address {
                    width: 100%;
                    display: flex;
                    justify-content: space-between;
                    align-items: start;

                    @media screen and (max-width:510px) {
                        gap: 10px;
                    }

                    &-left-part {
                        display: flex;
                        align-items: start;
                        gap: 2em;
                        color: #1E445C;
                        font-weight: 400;

                        @media screen and (max-width:510px) {
                            gap: .4em;
                        }

                        .radio-btn {
                            padding-top: 9px;
                            cursor: pointer;

                            input {
                                cursor: pointer;
                                width: 20px;
                                height: 20px;
                                accent-color: green;

                            }
                        }

                        .address-type {
                            font-size: 16px;

                            @media screen and (max-width:510px) {
                                font-size: 14px;
                            }

                        }

                        .address {
                            font-size: 15px;
                        }
                    }

                    &-right-part {
                        display: flex;
                        gap: 1em;
                        align-items: center;

                        .delete-icon {
                            width: 19px;
                            height: 19px;

                            img {
                                width: 100%;
                                height: 100%;
                            }
                        }

                        .icon {
                            width: 19px;
                            height: 19px;

                            img {
                                width: 100%;
                                height: 100%;
                            }
                        }
                    }
                }
            }

            .add-address-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 2em;

                .map-section {
                    width: 100%;

                    .map-container {
                        width: 100%;
                        /* height: 380px; */

                        img {
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                        }

                        canvas {
                            width: 100%;
                            height: 100%;
                        }
                    }
                }
            }
        }
    }
}
</style>