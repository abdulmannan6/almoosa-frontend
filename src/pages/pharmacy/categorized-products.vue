<template>
    <div class="my-favorites-main">
        <div class="my-favorites-header">
            <div class="heading">
                <span>{{ $t(categoryTitle) }}</span>
            </div>
        </div>
        <div class="section product-section">
            <div class="section-header">
                <div class="header-left">
                    <span>
                        {{ $t('products') }}
                    </span>
                </div>
            </div>

            <div class="products-wrapper">
                <div class="particular-product" v-for="product of products">
                    <ProductCard :title="product.title" :price="product.price"
                        :prescriptionNeeded="product.prescriptionNeeded" :remainingQuantity="product.remainingQuantity"
                        :image="product.image" :status="product.status" :isFavorite="product.isFavorite" />
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.my-favorites-main {
    max-width: var(--standard-max-width) !important;
    width: 100% !important;
    margin: auto;
    display: flex;
    flex-direction: column;
    gap: 2em;

    .product-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;

        .section-header {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;

            .header-left {
                span {
                    font-size: 20px;
                    color: #1E445C;
                    font-weight: 600;
                }
            }
        }

        .products-wrapper {
            width: 100%;
            display: flex;
            /* grid-template-columns: repeat(auto-fit, minmax(200px, 300px)); */
            gap: 1em;
            /* flex-wrap: wrap; */

            .particular-product {
                width: calc(100% / 6);
            }
        }
    }

    .my-favorites-header{
        width: 100%;
        height: 70px;
        display: flex;
        align-items: center;
        background: #6AB654;
        border-radius: 10px;
        padding: 0 2em;

        .heading span{
            color: white;
            font-size: 20px;
            font-weight: 400;
        }
    }
}
</style>

<script>
import ProductCard from '../../components/pharmacy/product-card.vue';

export default {
    name: 'categorized-products',
    components: {
        ProductCard
    },
    watch: {
    '$route.query'(category) {
        this.categoryTitle = category.title; 
    }
  },
    data() {
        return {
            products: [
                { title: 'Rennie Fast & Effective AntaciDS AntaciDS', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/claritin medicine.png'), isFavorite: true, prescriptionNeeded: true },
                { title: 'Clarinase Repetabs, 5 mg/120 mg', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/claritin medicine.png'), isFavorite: true, prescriptionNeeded: true },
                { title: 'Strepsils Lozenge 24pcs Honey & Lemon', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/claritin medicine.png'), isFavorite: true },
                { title: 'Bronchicare Plus Syrup 150 ml', price: 12.55, status: 'limited-stock', image: require('../../assets/images/pharmacy/claritin medicine.png'), isFavorite: true, remainingQuantity: 5 },
                { title: 'Voltaren Emulgel 1% 100 gm', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/claritin medicine.png'), isFavorite: true },
                { title: 'Epimag Sachet 10pcs 5 gm', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/claritin medicine.png'), isFavorite: true },
                // { title: 'Epimag Sachet 10pcs 5 gm', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/claritin medicine.png'), isFavorite: true },
            ],
            categoryTitle: ''
        }
    },
    mounted(){
        this.categoryTitle = this.$route.query.title;
    }
}
</script>