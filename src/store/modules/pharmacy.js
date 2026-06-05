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
        comparisonCarts: [],
        openStockComparisonDialog: false,
        myCart: [],
        skinCheckupData: {
            selectedFile: null,
            analysisResult: null,
            products: [],
            hasAnalyzed: false,
        }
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
        removeHomeProducts({ commit }) {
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
        },
        setSkinCheckupData({ commit }, data) {
            commit('SET_SKIN_CHECKUP_DATA', data);
        },
        clearSkinCheckupData({ commit }) {
            commit('CLEAR_SKIN_CHECKUP_DATA');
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
        REMOVE_HOME_PRODUCTS(state) {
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
        },
        SET_SKIN_CHECKUP_DATA(state, data) {
            state.skinCheckupData = {
                ...state.skinCheckupData,
                ...data,
            };
        },
        CLEAR_SKIN_CHECKUP_DATA(state) {
            state.skinCheckupData = {
                selectedFile: null,
                analysisResult: null,
                products: [],
                hasAnalyzed: false,
            };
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
        comparisonCarts: state => state.comparisonCarts,
        skinCheckupData: state => state.skinCheckupData
    }
}
