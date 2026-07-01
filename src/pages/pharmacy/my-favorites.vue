<template>


    <div class="my-favorites-main">
        <div class="data-not-found" v-if="!products.length && !getLoading">
            <div class="message">
                <h3>{{ $t('dataNotFound') }}</h3>
            </div>
        </div>
        <div class="my-favorites-header" v-if="products.length">
            <div class="heading">
                <span>{{ $t('my-favorites') }}</span>
            </div>
        </div>
        <div class="product-section" v-if="products.length">
            <div class="section-header">
                <div class="header-left">
                    <span>
                        {{ $t('favorite-products') }}
                    </span>
                </div>
            </div>

            <div class="products-wrapper" :class="{ short: products.length < 6 }">
                <div class="particular-product" v-for="product of products">
                    <ProductCard :product="product" @onChangeFavorite="onChangeFavorite($event)" />
                </div>
            </div>
            <div class="load-more-btn" v-if="filters.totalPages > filters.page">
                <button @click="getMyFavoriteProducts()">{{ $t('loadMore') }}</button>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.data-not-found {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 70vh;

    @media screen and (max-width: 920px) {
        height: 50vh;
    }
}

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

        .load-more-btn {
            width: 100%;
            display: flex;
            justify-content: center;
            margin-top: 2em;

            button {
                width: 120px;
                height: 45px;
                background: transparent;
                color: #6AB654;
                border: 1px solid #6AB654;
                border-radius: 4px;
            }

        }

        .products-wrapper {
            width: 100%;
            // display: flex;
            //         justify-content:start;
            //         gap: 10px;
            //         flex-wrap: wrap;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 1rem;
            align-items: stretch;
            @media screen and(max-width:457px) {
                display: flex;
                justify-content: center;
                flex-wrap: wrap;
            }

            //         display: grid;
            //         grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            //         gap: 1em;

            //         @media screen and(max-width:407px){
            //             display: flex;
            //         justify-content: center;
            //         flex-wrap: wrap;
            // }

            &.short {
                display: flex;
                gap: 1.6em;
                flex-wrap: wrap;

                /* .particular-product {
                    width: 180px;
                } */
            }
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

        @media screen and (max-width: 490px) {
            height: 60px;
        }

        .heading span {
            color: white;
            font-size: 20px;
            font-weight: 400;
        }
    }
}
</style>

<script>
import ProductCard from '../../components/pharmacy/product-card.vue';
import { EPharmacyService } from '../../services';
import { mapGetters } from 'vuex';

export default {
    name: 'my-favorites',
    components: {
        ProductCard
    },
    data() {
        return {
            products: [],
            filters: {
                page: 0,
                totalPages: 0,
                limit: 20
            },
        }
    },
    methods: {
        getMyFavoriteProducts(append = true) {
            if (append) this.filters.page++;
            else this.filters.page = 1;
            let query = this.getPersonalizeQuery();
            query += `&page=${this.filters.page}&perPage=${this.filters.limit}`;
            EPharmacyService.getFavoriteProducts(query)
                .then((resp) => {
                    const status = resp.data.status;
                    if (status) {
                        if (append) {
                            this.products = [...this.products, ...resp.data.data.items];
                        } else {
                            this.products = resp.data.data.items;
                        }
                        this.filters.totalPages = resp.data.data.totalPages;
                    }
                })
        },
        onChangeFavorite() {
            this.products = [];
            this.filters.page = 1;
            this.getMyFavoriteProducts(false);
        },
    },
    mounted() {
        this.getMyFavoriteProducts();
    },
    computed: {
        ...mapGetters("user", ['getLoading']),
    }
}
</script>