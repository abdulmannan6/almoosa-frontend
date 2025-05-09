<template>
    <div class="brands-main">
        <div class="brands-header" v-if="brands.length">
            <div class="heading">
                <span>{{ $t('categories') }}</span>
            </div>
        </div>
        <div class="brands-section">
            <!-- <div class="section-header">
                <div class="header-left">
                    <span>
                        {{ $t('categories') }}
                    </span>
                </div>
            </div> -->
            <!-- <h2>this is brand length  class="brands-wrapper w300" {{ brands.length }}</h2> -->

            <div class="data-not-found" v-if="!brands.length && !getLoading">
                <div class="message">
                    <h3>{{ $t('dataNotFound') }}</h3>
                </div>
            </div>





            <div class="brands-wrapper w300">
                <div class="particular-brand" v-for="(brand, index) of brands" @click="goToCategoryProducts(brand)"
                    :class="{ first: index === 0 }">
                    <div class="brand-circle">
                        <div class="image">
                            <img :src="getPharmacyImageUrl(brand.IMAGE_URL)" alt="">
                        </div>
                    </div>
                    <div class="brand-title">
                        {{ getLangSpecifiedString(brand.NAME_EN, brand.NAME_AR) }}
                    </div>
                </div>
            </div>


        </div>
    </div>
</template>

<style lang="scss" scoped>
.brands-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;

    @media screen and (max-width:1000px) {
        margin: 1rem;
    }


    .brands-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;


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




        .flex-data {
            display: flex;
            align-items: center;
        }

        .brands-wrapper {
            display: flex;
            align-items: center;
            justify-content: start;
            gap: 1em;
            flex-wrap: wrap;
            // display: grid;
            // grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
            // gap: 1em;

            // @media screen and (max-width: 1280px) {
            //     display: grid;
            //     grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            // }

            &.short {
                @media screen and (min-width: 768px) {
                    justify-content: flex-start !important;
                }
            }

            .particular-brand {
                width: 150px;
                display: flex;
                flex-direction: column;
                gap: 1em;
                align-items: center;
                justify-content: center;
                cursor: pointer;

                @media screen and (max-width: 1280px) {
                    align-items: center;
                }

                @media screen and (max-width: 360px) {
                    width: 100%;
                }

                .brand-circle {
                    width: 100px;
                    height: 100px;
                    border-radius: 50%;
                    border: 2px solid var(--theme-default);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 1em;



                    .category-image {
                        object-fit: cover;
                        display: flex;
                        align-items: center;
                        justify-content: center;

                        img {
                            width: 40px;
                        }
                    }

                    .brand-image {
                        object-fit: cover;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }

                    .image {
                        max-width: 70%;
                        // width: 120px;
                        // height: 56px;

                        img {
                            width: 100%;
                            height: 100%;
                            // object-fit: cover;
                            object-fit: contain;
                        }
                    }
                }

                .brand-title {
                    word-wrap: break-word;
                    font-size: 16px;
                    font-weight: 500;
                    text-transform: uppercase;
                    color: var(--theme-default);
                    text-align: center;
                    height: 50px;
                }
            }
        }
    }

    .brands-header {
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
        }
    }
}
</style>

<script>
import { EPharmacyService } from '../../services';
import { CATEGORIZED_PROD_TYPES } from '../../constants/enums.js'
import { mapGetters } from 'vuex';

export default {
    name: 'brands',
    data() {
        return {
            brands: [],
            search: ''
        }
    },
    methods: {
        goToCategoryProducts(item) {
            const title_en = item.NAME_EN ? item.NAME_EN : item.title_en;
            const title_ar = item.NAME_AR ? item.NAME_AR : item.title_ar;
            const id = item.ID;
            this.$router.push({ name: 'Categorized Products', query: { title_en, title_ar, id, type: CATEGORIZED_PROD_TYPES.CATEGORY } })
        },
        getCategories() {
            let query = '?status=1';
            if (this.search) {
                query += `&search=${this.search}`
            }
            EPharmacyService.getCategories(query).then((resp) => {
                const status = resp.data.status;
                if (status) {
                    this.brands = resp.data.data.items;
                }
            })
        },
    },
    watch: {
        '$route.query': {
            handler(newQuery) {
                const search = newQuery.search;
                if (typeof search === 'string') {
                    this.search = newQuery.search;
                }
                this.getCategories();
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