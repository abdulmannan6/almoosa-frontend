export default{
    namespace: true,
    state: {
        productsAddedToCart: []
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
        ADD_TO_CART(state, product) {
            Vue.set(state, 'productsAddedToCart', [...state.productsAddedToCart, product]);
        },
        REMOVE_FROM_CART(state,product){
            Vue.set(state, 'productsAddedToCart', [...state.productsAddedToCart])
        }
    },
    getters: {
        productsAddedToCart: (state) => state.productsAddedToCart
    }
}