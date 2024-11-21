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

            <div class="brands-wrapper">
                <div class="particular-brand" v-for="brand of brands" @click="goToSymptomProducts(brand.title)">
                    <div class="brand-logo-section">
                        <div class="brand-logo">
                            <img :src="brand.image" alt="">
                        </div>
                    </div>
                    <div class="brand-title w200">
                        <span>{{ brand.title }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.brands-main {
    max-width: var(--standard-max-width) !important;
    // width: 100% !important;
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
            // width: 100%;
            display: flex;
            gap: 2.5em 1em;
            flex-wrap: wrap;

            @media screen and (max-width:1000px) {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
            }



            .particular-brand {
                display: flex;
                flex-direction: column;
                gap: 1em;
                width: calc((100% - 5em) / 6);
                justify-content: center;
                cursor:pointer;

                @media screen and (max-width:1000px) {
                    width: auto;
                }

                .brand-logo-section {
                    width: 100%;
                    height: 160px;
                    border: 1px solid #E2E8F0;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;



                    .brand-logo {
                        width: 120px;
                        height: 60px;

                        img {
                            max-width: 100%;
                            max-height: 100%;
                            object-fit: cover;
                        }
                    }
                }

                .brand-title {
                    font-size: 24px;
                    font-weight: 400;
                    color: var(--theme-default);
                    text-transform: uppercase;
                    text-align: center;
                    height: 54px;

                    @media screen and (max-width:1000px) {
                        //    width: 260px;
                    }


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