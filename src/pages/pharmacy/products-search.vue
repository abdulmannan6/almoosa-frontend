<template>
    <div class="my-favorites-main">
        <!-- <div class="my-favorites-header">
            <div class="heading">
                <span>{{ $t(getLangSpecifiedString(title.title_en, title.title_ar)) }}</span>
            </div>
        </div> -->

        <div class="data-not-found" v-if="datalength === 0 && !isLoading && products.length === 0">
            <div class="message">
                <h3>{{ $t('dataNotFound') }}</h3>
            </div>
        </div>
        <div class="section product-section">
            <div class="section-header" v-if="products.length">
                <div class="header-left">
                    <span>
                        {{ $t('products') }}
                    </span>
                </div>
            </div>
            <div class="products-wrapper" :class="{ short: products.length < 4 }">
                <div class="particular-product" v-for="product of products">
                    <ProductCard :product="product" />
                </div>
            </div>
            <!-- <div class="load-more-btn" v-if="filters.totalPages > filters.page">
                <button @click="getProducts()">{{ $t('loadMore') }}</button>
            </div> -->


             <!-- Show only when not loading -->
                <div class="load-more-btn" v-if="!isLoading && filters.totalPages > filters.page">
                    <button @click="getProducts(true)">{{ $t('loadMore') }}</button>
                </div>

                <!-- Loader shown only when load more is clicked -->
                <div class="loader-section" v-if="isLoading">
                    <span class="loader"></span>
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


    .data-not-found {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 70vh;

        @media screen and (max-width: 920px){
            height: 50vh;
        }
    }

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

// this si the loader section from the admin panel  to here
    .loader-section {
        width: 100%;
        display: flex;
        justify-content: center;
        padding-top: 1em;

        .loader {
            width: 40px;
            height: 40px;
            border: 5px solid #6AB654;
            border-bottom-color: transparent;
            border-radius: 50%;
            display: inline-block;
            box-sizing: border-box;
            animation: rotation 1s linear infinite;
        }

        @keyframes rotation {
            0% {
                transform: rotate(0deg);
            }

            100% {
                transform: rotate(360deg);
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
            // display: grid;
            // grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            // gap: 1em;
            display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
                    gap: 1em;
                    @media screen and(max-width:457px){
                display: flex;
            justify-content: center;
            flex-wrap: wrap;
    }

            &.short {
                display: flex;
                gap: 1em;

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
import { mapGetters } from 'vuex';
import ProductCard from '../../components/pharmacy/product-card.vue';
import { EPharmacyService } from '../../services';

export default {
    name: 'categorized-products',
    components: {
        ProductCard
    },
    data() {
        return {
                        datalength:null,
            isInitialLoading: false,
    isLoadingMore: false,
            isLoading:false,
            products: [],
            search: '',
            filters: {
                page: 0,
                totalPages: 0,
                limit: 20
            },
        }
    },
    methods: {
//    getProducts(triggeredByLoadMore = false) {
//             if (triggeredByLoadMore) {
//                 console.log("condtion fo loadmore then once trigger ")
//                 this.isLoading = true;
//                 console.log("value of isLoading var", this.isLoading)
//             }




//             this.filters.page++;
//             // const query = this.getQuery();
//             const query = `?search=${this.search}&searchBy=VIEWPRODUCT.NAME&page=${this.filters.page}&perPage=${this.filters.limit}`;
//             EPharmacyService.getProducts(query).then((resp) => {
//                 const status = resp.data.status;
//                 if (status) {
//                     if (this.filters.page === 1) {
//                         this.products = [...resp.data.data.items];
//                     } else {
//                         this.products = [...this.products, ...resp.data.data.items];
//                     }
//                     this.filters.totalPages = resp.data.data.totalPages;
//                 }
//             }).
//             finally(() => {
//                     if (triggeredByLoadMore) {
//                         this.isLoading = false;
//                     }
//                 });
//         },
getProducts(triggeredByLoadMore = false) {
  this.isLoading = true; // Always set loading to true

  this.filters.page++;
  const query = `?search=${this.search}&searchBy=VIEWPRODUCT.NAME&page=${this.filters.page}&perPage=${this.filters.limit}`;

  EPharmacyService.getProducts(query)
    .then((resp) => {
      const status = resp.data.status;
       const items = resp.data.data.items;
      
      // ✅ Assign item length to datalength
      this.datalength = items.length;
      if (status) {
        const items = resp.data.data.items;
        if (this.filters.page === 1) {
          this.products = [...items];
        } else {
          this.products = [...this.products, ...items];
        }
        this.filters.totalPages = resp.data.data.totalPages;
      }
    })
    .finally(() => {
      this.isLoading = false; // Always stop loader
    });
}



        // getQuery() {
        //     return `?${this.type === 'symptom' ? `reliefIds=${this.id}` : this.type === 'category' ? `categoryIds=${this.id}` : this.type === 'brand' ? `brandId=${this.id}` : `type=${this.title.title_en}`}&perPage=${this.filters.limit}&page=${this.filters.page}`;
        // }
    },
    watch: {
        '$route.query': {
            handler(newQuery) {
                this.search = newQuery.search;
                this.filters.page = 0;
                this.getProducts();
            },
            deep: true,
            immediate: true
        }
    },
    computed: {
        ...mapGetters("user", ['getLoading']),
    }
}
</script>