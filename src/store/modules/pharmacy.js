import { userService } from "../../services";

export default{
    namespaced: true,
    state: {
        cartCount: 0,
        order: {
            prescriptions: [],
            coupon: null,
            wallet_amount: 0,
            couponDetail: null,
        },
        openAuthDialog: false,
    },
    actions: {
        setCart({ commit }, data) {
            commit('SET_CART', data)
        },
        clearCart({ commit }, data) {
            commit('CLEAR_CART', data)
        },
        setOrderData({commit}, data){
            commit('SET_ORDER_DATA', data);
        },
        removeOrderData({commit}){
            commit('REMOVE_ORDER_DATA');
        },
        setOpenAuthDialog({commit}, data){
            commit('SET_OPEN_AUTH_DIALOG', data);
        }
    },
    mutations: {
        SET_CART(state, count) {
            state.cartCount = count;
        },
        CLEAR_CART(state){
            state.cartCount = 0;
        },
        SET_ORDER_DATA(state,order){
            state.order = order;
        },
        REMOVE_ORDER_DATA(state){
            state.order = null;
        },
        SET_OPEN_AUTH_DIALOG(state, openAuthDialog){
            console.log(openAuthDialog, 'openAuthdialog')
            console.log(state.openAuthDialog, 'state')
            state.openAuthDialog = openAuthDialog;
        },
    },
    getters: {
        cartCount: (state) => state.cartCount,
        orderData: (state) => state.order,
        openAuthDialog: (state) => state.openAuthDialog
    }
}