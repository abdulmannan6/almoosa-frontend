import { userService } from "../../services";

export default{
    namespaced: true,
    state: {
        cartCount: 0,
    },
    actions: {
        setCart({ commit }, data) {
            commit('SET_CART', data)
        },
        clearCart({ commit }, data) {
            commit('CLEAR_CART', data)
        },
    },
    mutations: {
        SET_CART(state, count) {
            state.cartCount = count;
        },
        CLEAR_CART(state){
            state.cartCount = 0;
        }
    },
    getters: {
        cartCount: (state) => state.cartCount
    }
}