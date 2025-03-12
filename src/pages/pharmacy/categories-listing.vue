<template>

    <div class="sections-wrapper">
        <div class="section brands-section">
            <!-- <div class="section-header">
                    <div class="header-left">
                        <span>
                            {{ $t('Categories') }} 
                        </span>
                    </div>
                    <div class="header-right w200">
                        <span class="view-all" >
                            {{ $t('view-all') }}
                        </span>
                    </div>
                </div> -->

            <div class="brands-header">
                <div class="heading">
                    <span>{{ $t('Categories') }} </span>
                </div>
            </div>

            <div class="brands-wrapper w300">
                <div class="particular-brand" v-for="(category, index) of categories" :class="{ first: index === 0 }" @click="goToCategoryProducts(category)">
                    <div class="category-circle">
                        <div class="category-image">
                            <img :src="basePath + category.IMAGE_URL" alt="">
                        </div>
                    </div>
                    <div class="category-title">
                        {{ getLangSpecifiedString(category.NAME_EN, category.NAME_AR) }}
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>


<style lang="scss" scoped>
.sections-wrapper {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 3em;
    // padding-inline:2rem;

    .section {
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
    }

    .brands-section {

        // padding-top: 2em;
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

        .brands-wrapper {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
            gap: 1em;
            flex-wrap: wrap;
            padding-top: 2em;

            .particular-brand {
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
                        max-width: 90%;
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
}
</style>

<script>
// import productCard from '../../components/pharmacy/product-card.vue';
import { EPharmacyService } from '../../services';
import { CATEGORIZED_PROD_TYPES } from '../../constants/enums.js'

export default {
    name: 'categories-listing',
    data() {
        return {
            categories: [],
            basePath: 'http://172.18.3.196:3000/',
        }
    },
    methods: {
        getCategories() {
            EPharmacyService.getCategories().then((resp) => {
                const status = resp.data.status;
                if (status) {
                    this.categories = resp.data.data.items;
                }
            })
        },
        getLangSpecifiedString(engStr, arStr) {
            return document.dir === 'ltr' ? engStr : arStr;
        },
        goToCategoryProducts(item) {
            const title_en = item.NAME_EN ? item.NAME_EN : item.title_en;
            const title_ar = item.NAME_AR ? item.NAME_AR : item.title_ar;
            const id = item.ID;
            this.$router.push({ name: 'Categorized Products', query: { title_en, title_ar, id, type: CATEGORIZED_PROD_TYPES.CATEGORY  } })
        },
    },
    mounted() {
        this.getCategories();
    }
}
</script>