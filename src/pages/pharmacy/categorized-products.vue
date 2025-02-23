<template>
    <div class="my-favorites-main">
        <div class="my-favorites-header">
            <div class="heading">
                <span>{{ $t(getLangSpecifiedString(title_en, title_ar)) }}</span>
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
                <div class="particular-product"
                    v-for="product of this.categoryTitle === 'pre-order-items' ? pre_order_products : products">
                    <ProductCard :product="product" />
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.my-favorites-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;
    padding-block-start: 1em;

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
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 1em;
        }
    }

    .my-favorites-header {
        width: 100%;
        height: 70px;
        display: flex;
        align-items: center;
        background: var(--theme-default);
        border-radius: 10px;
        padding: 0 2em;

        .heading span {
            color: white;
            font-size: 20px;
            font-weight: 400;
            text-transform: capitalize;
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
    data() {
        return {
            products: [
                { title: 'Rennie Fast & Effective AntaciDS AntaciDS', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/rennie.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Clarinase Repetabs, 5 mg/120 mg', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/claritin.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Strepsils Lozenge 24pcs Honey & Lemon', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/strepsils.png'), isFavorite: true },
                { title: 'Bronchicare Plus Syrup 150 ml', price: 12.55, status: 'limited-stock', image: require('../../assets/images/pharmacy/products/bronchicare.png'), isFavorite: true, remainingQuantity: 5 },
                { title: 'Voltaren Emulgel 1% 100 gm', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/voltaren.png'), isFavorite: false },
                { title: 'Epimag Sachet 10pcs 5 gm', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/epimag.png'), isFavorite: true },
            ],
            pre_order_products: [
                { title: 'Rennie Fast & Effective AntaciDS AntaciDS', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/illaris.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Clarinase Repetabs, 5 mg/120 mg', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/novo-thirteen.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Strepsils Lozenge 24pcs Honey & Lemon', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/zapatier.png'), isFavorite: true },
                { title: 'Bronchicare Plus Syrup 150 ml', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/tagrisso.png'), isFavorite: true, remainingQuantity: 5 },
                { title: 'Voltaren Emulgel 1% 100 gm', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/ocrevus.png'), isFavorite: false },
                { title: 'Epimag Sachet 10pcs 5 gm', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/lynparaza.png'), isFavorite: true },
            ],

            categoryTitle: ''
        }
    },
    title: {
        title_ar: '',
        title_en: '',
    },
    type: 'category',
    mounted() {
        this.title.title_en = this.$route.query.title_en;
        this.title.title_ar = this.$route.query.title_ar;
        this.type = this.$route.query.type;
    },
    methods: {
        getLangSpecifiedString(engStr, arStr) {
            return document.dir === 'ltr' ? engStr : arStr;
        },
    }
}
</script>