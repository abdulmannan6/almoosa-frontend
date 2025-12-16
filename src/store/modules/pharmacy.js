import { set } from "core-js/core/dict";
import { userService } from "../../services";

export default {
    namespaced: true,
    state: {
        supportUnreadCount: 0,
        orderChatUnreadCount: {},
        cartCount: 0,
        cartProducts: [],
        homeProducts: [],
        homeBrands: [],
        homeSymptoms: [],
        homeCategories: [],
        homeBanners: [],
        order: {
            prescriptions: [],
            coupon: null,
            wallet_amount: 0,
            couponDetail: null,
        },
        openAuthDialog: false,
        showCustomLoader: false,
        openOrderModeDialog: false,
        deliveryAddress: userService.getDeliveryAddress(),
        deliveryBranch: userService.getDeliveryBranch(),
        orderMode: userService.getOrderMode(),
        comparisonCarts: [
            {
                branch: {
                    "id": 5,
                    "name": "Central Pharmacy ",
                    "distance": "1.78",
                    "nearest": true,
                    "status": "available",
                    "statusLabel": "available",
                    "lat": 28.409822,
                    "lng": 70.305805,
                    "raw": {
                        "ID": 5,
                        "NAME_EN": "Central Pharmacy ",
                        "NAME_AR": "الصيدلية المركزية",
                        "BRANCH_ADDRESS": "Street Number 4, Rahim Yar Khan, Punjab, 64200, Pakistan",
                        "SUB_LOCATION_ID": "357",
                        "HOSPITAL_ID": "1",
                        "LAT": 28.409822,
                        "LNG": 70.305805,
                        "IS_ACTIVE": 1,
                        "IS_CENTRALIZED": 1,
                        "BRANCH_CODE": "4565",
                        "CITY": {
                            "NAME_EN": "Rahim Yar Khan ",
                            "NAME_AR": "رحيم يار خان"
                        },
                        "DISTANCE_KM": 1.77564096466465,
                        "CART_STATUS": "available"
                    },
                    "ID": 5,
                    "NAME_EN": "Central Pharmacy ",
                    "NAME_AR": "الصيدلية المركزية",
                    "BRANCH_ADDRESS": "Street Number 4, Rahim Yar Khan, Punjab, 64200, Pakistan",
                    "SUB_LOCATION_ID": "357",
                    "HOSPITAL_ID": "1",
                    "LAT": 28.409822,
                    "LNG": 70.305805,
                    "IS_ACTIVE": 1,
                    "IS_CENTRALIZED": 1,
                    "BRANCH_CODE": "4565",
                    "CITY": {
                        "NAME_EN": "Rahim Yar Khan ",
                        "NAME_AR": "رحيم يار خان"
                    },
                    "DISTANCE_KM": 1.77564096466465,
                    "CART_STATUS": "available",
                    "expanded": false
                },
                products: [
                    {
                        "CART_ID": 3542,
                        "CART_USER_ID": 1022342118,
                        "CART_GUEST_ID": null,
                        "CART_PH_SUBLOCATION_ID": 357,
                        "CART_PH_HOSPITAL_ID": 1,
                        "CART_OFFER_ID": 144,
                        "CART_QUANTITY": 1,
                        "CART_PRICE": 3.12,
                        "CART_ORIGINAL_PRICE": 3.9,
                        "CART_CREATED_AT": "2025-12-10T07:48:40.637Z",
                        "CART_UPDATED_AT": "2025-12-10T07:48:40.637Z",
                        "PRODUCT_ID": 607,
                        "IMAGE": "products/Acetazolamide 250mg Tab.webp",
                        "PRODUCT_PRESCRIPTION_REQUIRED": 1,
                        "PRODUCT_PRICE": 0,
                        "PRODUCT_STATUS": 1,
                        "VIEWPRODUCT_MEDICINE_NAME": "Acetazolamide 250mg Tab 1\"S",
                        "VIEWPRODUCT_ARABIC_NAME": "أسيتازولاميد 250 ملغ قرص 1 بوصة",
                        "VIEWPRODUCT_CHARGE": 3,
                        "VIEWPRODUCT_ERP_CATEGORY_NAME": "Medicine.ANTI-GLUCOMA",
                        "STOCK_INV_MAST_SERVICE_ID": 8064,
                        "STOCK_BATCHNO": "VC4439",
                        "STOCK_EXPDATE": "2027-10-31T00:00:00.000Z",
                        "STOCK_BUOM_UNIT": "Tablet",
                        "STOCK_QUANTITY": 9162,
                        "STOCK_GTIN_NO": "05060014442932",
                        "STOCK_CPT_CODE": "PEYE0184",
                        "STOCK_SELLING_PRICE": 3.9,
                        "STOCK_VAT_PERCENTAGE": 0,
                        "STOCK_ERP_ITEMNUMBER": "PEYE0184",
                        "STOCK_HOSPITAL_ID": 1,
                        "STOCK_PH_SUBLOCATION_ID": 357,
                        "PRODUCT_IS_NO_STOCK": 0,
                        "FREE_PRODUCT_VIEWPRODUCT_CHARGE": null,
                        "FREE_PRODUCT_STOCK_ERP_ITEMNUMBER": null,
                        "FREE_PRODUCT_PRICE": null,
                        "FREE_PRODUCT_PRESCRIPTION_REQUIRED": null,
                        "FREE_PRODUCT_IS_LIMITED_STOCK": null,
                        "FREE_PRODUCT_IMAGE": null,
                        "FREE_PRODUCT_MEDICINE_NAME": null,
                        "FREE_PRODUCT_ARABIC_NAME": null,
                        "FREE_PRODUCT_STOCK_INV_MASTER_SERVICE_ID": null,
                        "FREE_PRODUCT_STOCK_BATCHNO": null,
                        "FREE_PRODUCT_STOCK_EXPDATE": null,
                        "FREE_PRODUCT_STOCK_BUOM_UNIT": null,
                        "FREE_PRODUCT_STOCK_QUANTITY": null,
                        "FREE_PRODUCT_STOCK_GTIN_NO": null,
                        "FREE_PRODUCT_STOCK_CPT_CODE": null,
                        "FREE_PRODUCT_STOCK_SELLING_PRICE": null,
                        "FREE_PRODUCT_STOCK_VAT_PERCENTAGE": null,
                        "FREE_PRODUCT_IS_NO_STOCK": null,
                        "OFFER_PRODUCT_IMAGE": null,
                        "ID": null,
                        "BUY_PRODUCT_ID": null,
                        "FREE_PRODUCT_ID": null,
                        "OFFER_PRODUCT_BUY_PRODUCT_QUANTITY": null,
                        "OFFER_PRODUCT_FREE_PRODUCT_QUANTITY": null,
                        "OFFER_PRODUCT_PRODUCT_ID": null,
                        "OFFER_PRODUCT_TITLE": null,
                        "OFFER_PRODUCT_TITLE_AR": null,
                        "OFFER_PRODUCT_IS_COMBO": null,
                        "OFFER_ID": null,
                        "OFFER_TYPE": null,
                        "OFFER_TITLE": null,
                        "OFFER_TITLE_AR": null,
                        "OFFER_DISCOUNT_TYPE": null,
                        "OFFER_DISCOUNT_VALUE": null,
                        "OFFER_MIN_SPEND_AMOUNT": null,
                        "OFFER_START_DATE": null,
                        "OFFER_END_DATE": null,
                        "COUPON_ID": null,
                        "COUPON_NAME": null,
                        "COUPON_CODE": null,
                        "COUPON_DISCOUNT": null,
                        "COUPON_TYPE": null,
                        "COUPON_START_DATE": null,
                        "COUPON_END_DATE": null,
                        "COUPON_MAX_USERS": null,
                        "COUPON_USED_COUNT": null,
                        "PRODUCT_COUPON_ID": null,
                        "PRODUCT_COUPON_NAME": null,
                        "PRODUCT_COUPON_CODE": null,
                        "PRODUCT_COUPON_DISCOUNT": null,
                        "PRODUCT_COUPON_TYPE": null,
                        "PRODUCT_COUPON_START_DATE": null,
                        "PRODUCT_COUPON_END_DATE": null,
                        "PRODUCT_COUPON_MAX_USERS": null,
                        "PRODUCT_COUPON_USED_COUNT": null
                    }
                ]
            }
        ],
        openStockComparisonDialog: false,
        myCart: []
    },
    actions: {
        setSupportUnreadCount({ commit }, count) {
            commit('SET_SUPPORT_UNREAD_COUNT', count);
        },
        setOrderChatUnreadCount({ commit }, count) {
            commit('SET_ORDER_CHAT_UNREAD_COUNT', count);
        },
        setCart({ commit }, data) {
            commit('SET_CART', data)
        },
        clearCart({ commit }, data) {
            commit('CLEAR_CART', data)
        },
        setOrderData({ commit }, data) {
            commit('SET_ORDER_DATA', data);
        },
        removeOrderData({ commit }) {
            commit('REMOVE_ORDER_DATA');
        },
        setOpenAuthDialog({ commit }, data) {
            commit('SET_OPEN_AUTH_DIALOG', data);
        },
        addCartProduct({ commit }, data) {
            commit('ADD_CART_PRODUCT', data);
        },
        removeCartProduct({ commit }, data) {
            commit('REMOVE_CART_PRODUCT', data)
        },
        clearCartProducts({ commit }, data) {
            commit('CLEAR_CART_PRODUCTS', data);
        },
        removeHomeProducts() {
            commit('REMOVE_HOME_PRODUCTS')
        },
        setHomeProducts({ commit }, data) {
            commit('SET_HOME_PRODUCTS', data)
        },
        setShowCustomLoader({ commit }, data) {
            commit('SET_SHOW_CUSTOM_LOADER', data);
        },
        setLoadingState({ commit }, data) {
            commit('SET_SHOW_CUSTOM_LOADER', data);
        },
        toggleCustomLoader({ commit }) {
            const currentState = this.state.pharmacy.showCustomLoader;
            commit('SET_SHOW_CUSTOM_LOADER', !currentState);
        },
        setHomeSymptoms({ commit }, data) {
            commit('SET_HOME_SYMPTOMS', data);
        },
        setHomeCategories({ commit }, data) {
            commit('SET_HOME_CATEGORIES', data);
        },
        setHomeBrands({ commit }, data) {
            commit('SET_HOME_BRANDS', data);
        },
        setHomeBanners({ commit }, data) {
            commit('SET_HOME_BANNERS', data);
        },
        setOpenOrderModeDialog({ commit }, data) {
            commit('SET_OPEN_ORDER_MODE_DIALOG', data);
        },
        setOrderMode({ commit }, data) {
            commit('SET_ORDER_MODE', data)
        },
        removeOrderMode({ commit }) {
            commit('REMOVE_ORDER_MODE')
        },
        setDeliveryAddress({ commit }, data) {
            commit('SET_DELIVERY_ADDRESS', data)
        },
        removeDeliveryAddress({ commit }) {
            commit('REMOVE_DELIVERY_ADDRESS')
        },
        setDeliveryBranch({ commit }, data) {
            commit('SET_DELIVERY_BRANCH', data)
        },
        removeDeliveryBranch({ commit }) {
            commit('REMOVE_DELIVERY_BRANCH');
        },
        setUserLocation({ commit }, data) {
            commit('SET_USER_LOCATION', data)
        },
        removeUserLocation({ commit }) {
            commit('REMOVE_USER_LOCATION');
        },
        setOpenStockComparisonDialog({ commit }, data) {
            commit('SET_OPEN_STOCK_COMPARISON_DIALOG', data);
        },
        setComparisonCarts({ commit }, data) {
            commit('SET_COMPARISON_CARTS', data)
        },
        removeComparisonCarts({ commit }) {
            commit('REMOVE_COMPARISON_CARTS')
        },
        setMyCart({ commit }, cart) {
            commit('SET_MY_CART', cart)
        },
        removeMyCart({ commit }) {
            commit('REMOVE_MY_CART');
        }
    },
    mutations: {
        SET_SUPPORT_UNREAD_COUNT(state, count) {
            state.supportUnreadCount = parseInt(count, 10) || 0;
        },
        SET_ORDER_CHAT_UNREAD_COUNT(state, unreadCount) {
            state.orderChatUnreadCount = unreadCount
        },
        SET_CART(state, count) {
            state.cartCount = count;
        },
        CLEAR_CART(state) {
            state.cartCount = 0;
        },
        SET_ORDER_DATA(state, order) {
            state.order = order;
        },
        REMOVE_ORDER_DATA(state) {
            state.order = {
                prescriptions: [],
                coupon: null,
                wallet_amount: 0,
                couponDetail: null,
            };
        },
        SET_OPEN_AUTH_DIALOG(state, openAuthDialog) {
            state.openAuthDialog = openAuthDialog;
        },
        ADD_CART_PRODUCT(state, product) {
            const products = state.cartProducts;
            const index = products.findIndex(p => p.CART_ID == product.CART_ID);
            if (index >= 0) {
                state.cartProducts[index] = product;
            } else {
                state.cartProducts.push(product);
            }
        },
        REMOVE_CART_PRODUCT(state, cartId) {
            const index = state.cartProducts.findIndex(p => p.CART_ID == cartId);
            if (index >= 0) {
                state.cartProducts.splice(index, 1);
            }
        },
        CLEAR_CART_PRODUCTS(state) {
            state.cartProducts = [];
        },
        SET_HOME_PRODUCTS(state, products) {
            state.homeProducts = products;
        },
        REMOVE_HOME_PRODUCTS() {
            state.homeProducts = [];
        },
        SET_SHOW_CUSTOM_LOADER(state, showCustomLoader) {
            state.showCustomLoader = showCustomLoader;
        },
        SET_HOME_CATEGORIES(state, categories) {
            state.homeCategories = categories;
        },
        SET_HOME_BRANDS(state, brands) {
            state.homeBrands = brands;
        },
        SET_HOME_SYMPTOMS(state, symptoms) {
            state.homeSymptoms = symptoms;
        },
        SET_HOME_BANNERS(state, banners) {
            state.homeBanners = banners;
        },
        SET_OPEN_ORDER_MODE_DIALOG(state, openOrderModeDialog) {
            state.openOrderModeDialog = openOrderModeDialog;
        },
        SET_ORDER_MODE(state, orderMode) {
            state.orderMode = orderMode;
            userService.setOrderMode(orderMode);
        },
        REMOVE_ORDER_MODE(state) {
            state.deliveryAddress = null;
            userService.removeDeliveryAddress();
        },
        SET_DELIVERY_ADDRESS(state, address) {
            state.deliveryAddress = address;
            userService.setDeliveryAddress(address);
        },
        REMOVE_DELIVERY_ADDRESS(state) {
            state.deliveryAddress = null;
            userService.removeDeliveryAddress();
        },
        SET_DELIVERY_BRANCH(state, branch) {
            state.deliveryBranch = branch;
            userService.setDeliveryBranch(branch);
        },
        REMOVE_DELIVERY_BRANCH(state) {
            state.deliveryBranch = null;
            userService.removeDeliveryBranch();
        },
        SET_USER_LOCATION(state, location) {
            state.userLocation = location;
            userService.setUserLocation(location);
        },
        REMOVE_USER_LOCATION(state) {
            state.userLocation = null;
            userService.removeUserLocation();
        },
        SET_OPEN_STOCK_COMPARISON_DIALOG(state, openStockComparisonDialog) {
            state.openStockComparisonDialog = openStockComparisonDialog;
        },
        SET_COMPARISON_CARTS(state, data) {
            state.comparisonCarts = data;
        },
        REMOVE_COMPARISON_CARTS(state) {
            state.comparisonCarts = null;
        },
        SET_MY_CART(state, cart) {
            state.myCart = JSON.parse(JSON.stringify(cart));
        },
        REMOVE_MY_CART(state) {
            state.myCart = [];
        }
    },
    getters: {
        supportUnreadCount: state => state.supportUnreadCount,
        cartCount: (state) => state.cartCount,
        orderData: (state) => state.order,
        openAuthDialog: (state) => state.openAuthDialog,
        cartProducts: state => state.cartProducts,
        orderChatUnreadCount: state => state.orderChatUnreadCount,
        homeProducts: state => state.homeProducts,
        showCustomLoader: state => state.showCustomLoader,
        homeSymptoms: state => state.homeSymptoms,
        homeCategories: state => state.homeCategories,
        homeBrands: state => state.homeBrands,
        homeBanners: state => state.homeBanners,
        openOrderModeDialog: state => state.openOrderModeDialog,
        deliveryBranch: state => state.deliveryBranch,
        deliveryAddress: state => state.deliveryAddress,
        userLocation: state => state.userLocation,
        orderMode: state => state.orderMode,
        openStockComparisonDialog: state => state.openStockComparisonDialog,
        myCart: state => state.myCart,
        comparisonCarts: state => state.comparisonCarts
    }
}