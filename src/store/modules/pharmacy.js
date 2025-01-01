import Vue from "vue";

export default{
    namespaced: true,
    state: {
        productsAddedToCart: 0,
    },
    actions: {
        addToCart({ commit }, data) {
            commit('ADD_TO_CART', data)
        },
        removeFromCart({ commit }, data) {
            commit('REMOVE_FROM_CART', data)
        },
    },
    mutations: {
        ADD_TO_CART(state) {
            state.productsAddedToCart++;
        },
        REMOVE_FROM_CART(state){
            state.productsAddedToCart--;
        }
    },
    getters: {
        productsAddedToCart: (state) => state.productsAddedToCart
    }
}