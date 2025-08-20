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
        showCustomLoader: false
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
        homeBanners: state => state.homeBanners
    }
}