<template>
    <div class="brands-main">
        <div class="brands-header">
            <div class="heading">
                <span>{{ $t('brands') }}</span>
            </div>
        </div>
        <div class="brands-section">
            <div class="section-header">
                <div class="header-left">
                    <span>
                        {{ $t('brands') }}
                    </span>
                </div>
            </div>

            <div class="brands-wrapper w300">
                    <div class="particular-brand" v-for="(brand, index) of brands"
                        @click="goToSymptomProducts(brand.title)" :class="{ first: index === 0 }">
                        <div class="brand-circle">
                            <div class="image">
                                <img :src="brand.image" alt="">
                            </div>
                        </div>
                        <div class="brand-title">
                            {{ brand.title }}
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

        .brands-wrapper {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
                gap: 1em;

                @media screen and (max-width: 1280px) {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                }

                .particular-brand {
                    width: 150px;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;
                    align-items: center;
                    justify-content: center;
                    /* align-items: flex-end; */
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
                        


                    .category-image{
                            object-fit: cover;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            img{
                                width:40px;
                                    }
                    }

                        .brand-image {
                            object-fit: cover;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                        }

                        .image {
                            max-width:70%;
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
                        height:50px;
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
export default {
    name: 'brands',
    data() {
        return {
            brands: [
                { title: 'TABUK', image: require('../../assets/images/pharmacy/brands/tabuk.png') },
                { title: 'AMAROXS', image: require('../../assets/images/pharmacy/brands/aramox.png') },
                { title: 'BIO-REMEDY', image: require('../../assets/images/pharmacy/brands/bio-remedy.png') },
                { title: 'AXANTIA', image: require('../../assets/images/pharmacy/brands/axantia.png') },
                { title: 'ARABIO', image: require('../../assets/images/pharmacy/brands/arabio.png') },
                { title: 'BOSTON ONCOLOGY', image: require('../../assets/images/pharmacy/brands/boston-oncology.png') },
                { title: 'Austin Pharma', image: require('../../assets/images/pharmacy/brands/austin_pharma.png') },
                { title: 'Beurer', image: require('../../assets/images/pharmacy/brands/beurer.png') },
                { title: 'CareApex', image: require('../../assets/images/pharmacy/brands/careapex.png') },
                { title: 'DermaGen', image: require('../../assets/images/pharmacy/brands/dermagen.png') },
                { title: 'Hilton Pharma', image: require('../../assets/images/pharmacy/brands/hilton_pharma.png') },
                { title: 'Martin dow', image: require('../../assets/images/pharmacy/brands/martin_dow.png') },
            ]
        }
    },
    methods: {
        goToSymptomProducts(title) {
            this.$router.push({ name: 'Categorized Products', query: { title } })
        },
    }
}
</script>