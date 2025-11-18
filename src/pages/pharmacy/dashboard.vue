<template>
    <div class="pharmacy-dashboard-main">
        <div class="sliders-wrapper" v-if="offers.length">
            <div class="section offers-section">
                <div class="header">
                    <div class="header-left">
                        <span>
                            {{ $t('offers-and-announcements') }}
                        </span>
                    </div>
                    <div class="header-right w200">
                        <span class="view-all" @click="goToOffersListing()">
                            {{ $t('view-all') }}
                        </span>
                    </div>
                </div>
                <div class="slider-main">
                    <div class="slider-wrapper" :style="{
                        transform: isRTL
                            ? `translateX(${currentIndex * (slideWidthWithGap)}%)`  // ← move right
                            : `translateX(-${currentIndex * (slideWidthWithGap)}%)` // → move left
                    }">
                        <div class="slide" :class="{ 'link': slide.URL || !slide.IS_ANNOUNCEMENT }"
                            v-for="(slide, index) in offers" :key="index" @click="goToOfferDetail(slide)">
                            <img :src="getPharmacyImageUrl(slide.IS_ANNOUNCEMENT ? slide.IMAGE_URL : slide.BANNER_URL)"
                                :alt="'Slide ' + index" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="sections-wrapper">

            <div class="section services-section">
                <div class="section-header">
                    <div class="header-left">
                        <span>
                            {{ $t('our-services') }}
                        </span>
                    </div>
                </div>

                <div class="services-wrapper" dir="ltr">
                    <div class="service-card" dir="ltr">
                        <div class="image-section">
                            <div class="image-background">
                                <img src="../../assets/images/pharmacy/services-man.png" alt="">
                            </div>
                        </div>
                        <div class="consult-part">
                            <div class="top-part">
                                <div class="icon">
                                    <img src="../../assets/images/pharmacy/strethoscope-primary.svg" alt="">
                                </div>
                                <div class="heading">
                                    <span>{{ $t('consult-a-doctor') }}</span>
                                </div>
                            </div>
                            <div class="bottom-part">
                                <div class="go-button">
                                    <button @click="handleOpenConsultDialog">{{ $t('go') }}</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="service-card" dir="ltr">
                        <div class="image-section">
                            <div class="image-background">
                                <img src="../../assets/images/pharmacy/blue-half-eclipse.svg" alt="">
                            </div>
                            <div class="person-image">
                                <img src="../../assets/images/pharmacy/male-pharmacist.png" alt="">
                            </div>
                        </div>
                        <div class="consult-part">
                            <div class="top-part">
                                <div class="icon">
                                    <img src="../../assets/images/pharmacy/whatsapp.svg" alt="">
                                </div>
                                <div class="heading">
                                    <span>{{ $t('consult-a-pharmacist') }}</span>
                                </div>
                            </div>
                            <div class="bottom-part">
                                <div class="go-button">
                                    <button @click="goToConsultPharmacist">{{ $t('go') }}</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- this is brand section -->
            <div class="section brands-section" v-if="categories.length">
                <div class="section-header">
                    <div class="header-left">
                        <span>
                            {{ $t('categories') }}
                        </span>
                    </div>
                    <div class="header-right w200">
                        <span class="view-all" @click="navigateTo('Categories Listing')">
                            {{ $t('view-all') }}
                        </span>
                    </div>
                </div>
                <div class="brands-wrapper w300" :class="{ short: categories.length < 6 }">
                    <div class="particular-brand" v-for="(category, index) of categories"
                        @click="goToCategorizedProducts(category, 'category')" :class="{ first: index === 0 }">
                        <div class="brand-circle brand">
                            <div class="image">
                                <img :src="getPharmacyImageUrl(category.IMAGE_URL)" alt="">
                            </div>
                        </div>
                        <div class="brand-title w600">
                            {{ getLangSpecifiedString(category.NAME_EN, category.NAME_AR) }}
                        </div>
                    </div>
                </div>
            </div>

            <div class="section brands-section" v-if="brands.length">
                <div class="section-header">
                    <div class="header-left">
                        <span>
                            {{ $t('brands') }}
                        </span>
                    </div>
                    <div class="header-right w200">
                        <span class="view-all" @click="goToBrandsListing()">
                            {{ $t('view-all') }}
                        </span>
                    </div>
                </div>
                <div class="brands-wrapper w300">
                    <div class="particular-brand" v-for="(brand, index) of brands"
                        @click="goToCategorizedProducts(brand, 'brand')" :class="{ first: index === 0 }">
                        <div class="brand-circle brand">
                            <div class="image">
                                <img :src="getPharmacyImageUrl(brand.IMAGE_URL)" alt="">
                            </div>
                        </div>
                        <div class="brand-title w600">
                            {{ getLangSpecifiedString(brand.NAME_EN, brand.NAME_AR) }}
                        </div>
                    </div>
                </div>
            </div>
            <div class="section symptoms-section" v-if="symptoms.length">
                <div class="section-header">
                    <div class="header-left">
                        <span>
                            {{ $t('symptoms.symptom') }}
                        </span>
                    </div>
                    <div class="header-right w200">
                        <span class="view-all" @click="goToSymptomsListing()">
                            {{ $t('view-all') }}
                        </span>
                    </div>
                </div>
                <div class="symptoms-wrapper w200">
                    <div class="particular-symptom" v-for="symptom of symptoms"
                        @click="goToCategorizedProducts(symptom, 'symptom')">
                        {{ getLangSpecifiedString(symptom.NAME_EN, symptom.NAME_AR) }}
                    </div>
                </div>
            </div>
            <div class="product-sections">
                <div class="section product-section" v-for="section of productSections">
                    <template v-if="section.products.length">
                        <div class="section-header">
                            <div class="header-left">
                                <span>
                                    {{ getLangSpecifiedString(section.title_en, section.title_ar) }}
                                </span>
                            </div>
                            <div class="header-right w200">
                                <span class="view-all" @click="goToCategorizedProducts(section, section.title_en)">
                                    {{ $t('view-all') }}
                                </span>
                            </div>
                        </div>

                        <div class="products-wrapper" :class="{ short: section.products.length < 6 }">
                            <div class="particular-product" v-for="product of section.products">
                                <productCard :product="product" />
                            </div>
                        </div>
                    </template>
                </div>
            </div>
        </div>
        <template v-if="openConsultDoctorDialog">
            <ConsultDoctor @close="handleCloseConsultDialog" />
        </template>
    </div>
</template>

<script>
import productCard from '../../components/pharmacy/product-card.vue';
import { swiper, swiperSlide } from "vue-awesome-swiper";
import "swiper/dist/css/swiper.css";
import { EPharmacyService, userService } from '../../services';
import { Carousel, Slide } from 'vue-carousel';
import ConsultDoctor from '../../components/pharmacy/dialogs/consult-doctor.vue';
import { mapActions, mapGetters, mapState } from 'vuex';
export default {
    name: 'pharmacy-dashboard',
    components: {
        productCard,
        swiper,
        swiperSlide,
        Carousel,
        Slide,
        ConsultDoctor
    },
    data() {
        return {
            currentIndex: 0,
            openConsultDoctorDialog: false,
            isAnnouncementResolved: false,
            isOfferResolved: false,
            annoumcements: [],
            intervalId: null,
            slideWidthWithGap: 94,
            symptoms: [],
            categories: [],
            brands: [],
            products: [],
            productSections: [],
            offers: []
        }
    },
    methods: {
        ...mapActions('pharmacy', ['setHomeProducts', 'setHomeBrands', 'setHomeSymptoms', 'setHomeCategories', 'setHomeBanners', 'setLoadingState']),
        ...mapActions('user', ['toggleAuthDialog']),
        ...mapActions('pharmacy', ['toggleCustomLoader']),
        goToBrandsListing() {
            this.navigateTo('Brands Listing');
        },
        goToSymptomsListing() {
            this.navigateTo('Symptoms Listing')
        },
        goToConsultPharmacist() {
            const number = '+966920022920';
            window.open(`https://wa.me/${number}`, '_blank')
        },
        goToCategorizedProducts(item, type) {
            const title_en = item.NAME_EN ? item.NAME_EN : item.title_en;
            const title_ar = item.NAME_AR ? item.NAME_AR : item.title_ar;
            const id = item.ID;
            this.$router.push({ name: 'Categorized Products', query: { title_en, title_ar, id, type } })
        },
        handleCloseConsultDialog() {
            this.openConsultDoctorDialog = false;
        },
        handleOpenConsultDialog() {
            if (userService.isAuthenticatedUser()) {
                this.openConsultDoctorDialog = true;
            } else {
                this.toggleAuthDialog();
            }
        },
        goToOffersListing() {
            this.navigateTo('Offers Listing')
        },
        getHomePageListing(preventLoader = false) {
            let query = '';
            // Get order type and location from user service local storage
            const orderMode = userService.getOrderMode();
            const deliveryAddress = userService.getDeliveryAddress();
            const userLocation = userService.getUserLocation();
            // console.log("this is deliery address", deliveryAddress);
            // console.log("this is deliery address", deliveryAddress.LONGITUDE);
            // Build query parameters
            const queryParams = [];
            if (orderMode) {
                queryParams.push(`orderType=${orderMode}`);
            }
            if (deliveryAddress && deliveryAddress.LATITUDE && deliveryAddress.LONGITUDE) {
                queryParams.push(`lat=${deliveryAddress.LATITUDE}`);
                queryParams.push(`long=${deliveryAddress.LONGITUDE}`);
            }
            if (queryParams.length > 0) {
                query += '?' + queryParams.join('&');
            }
            if (!preventLoader) {
                this.setLoadingState(true);
                if (query) {
                    query += '&keepLoading=true';
                } else {
                    query = '?keepLoading=true';
                }
            } else {
                this.toggleCustomLoader();
            }
            EPharmacyService.homePageListing(query).then((resp) => {
                const { status = false, data = {} } = resp.data;
                if (status) {
                    this.productSections = [];
                    this.productSections = data.items;
                    this.setHomeProducts(data.items);
                }
            }).finally(() => {
                if (!preventLoader) {
                    this.setLoadingState(false)
                } else {
                    this.toggleCustomLoader();
                }
            })
        },


        //      getHomePageListing(preventLoader = false) {
        //     let query = '';
        //     if (!preventLoader) {
        //         this.setLoadingState(true);
        //         query += '?keepLoading=true'
        //     } else {
        //         this.toggleCustomLoader();
        //     }
        //     EPharmacyService.homePageListing(query).then((resp) => {
        //         const { status = false, data = {} } = resp.data;
        //         if (status) {
        //             this.productSections = [];
        //             this.productSections = data.items;
        //             this.setHomeProducts(data.items);
        //         }
        //     }).finally(() => {
        //         if (!preventLoader) {
        //             this.setLoadingState(false)
        //         } else {
        //             this.toggleCustomLoader();
        //         }
        //     })
        // },
        getBrands(preventLoader = false) {
            let query = `?page=1&perPage=7&status=1`;
            if (!preventLoader) query += '&keepLoading=true';
            EPharmacyService.getBrands(query).then((resp) => {
                const status = resp.data.status;
                if (status) {
                    this.brands = resp.data.data.items;
                }
            })
        },
        getCategories(preventLoader = false) {
            let query = `?page=1&perPage=7&status=1`;
            if (!preventLoader) query += '&keepLoading=true';
            EPharmacyService.getCategories(query).then((resp) => {
                const status = resp.data.status
                if (status) {
                    this.categories = resp.data.data.items;
                    this.setHomeCategories(this.categories);
                }
            })
        },
        getSymptoms(preventLoader = false) {
            let query = `?page=1&perPage=7&status=1`;
            if (!preventLoader) query += '&keepLoading=true';
            EPharmacyService.getSymptoms(query).then((resp) => {
                const { status = false, data = {} } = resp.data || {};
                if (status) {
                    this.symptoms = data.items;
                    this.setHomeSymptoms(this.symptoms);
                }
            })
        },
        getAnnouncements(preventLoader = false) {
            return new Promise((resolve) => {
                let query = '';
                if (!preventLoader) query += '&keepLoading=true';
                EPharmacyService.getAnnouncements(query).then((resp) => {
                    const status = resp.data.status;
                    if (status) {
                        const announcements = resp.data.data.items.map(i => ({ ...i, IS_ANNOUNCEMENT: true }));
                        resolve(announcements);
                    } else {
                        resolve([]);
                    }
                }).catch(() => {
                    resolve([]);
                })
            });
        },
        getOffers(preventLoader = false) {
            return new Promise((resolve) => {
                let query = `?page=1&perPage=8`;
                if (!preventLoader) query += '&keepLoading=true';
                EPharmacyService.getOffers(query).then((resp) => {
                    const status = resp.data.status;
                    if (status) {
                        const offers = [...resp.data.data.items];
                        resolve(offers);
                    } else {
                        resolve([]);
                    }
                }).catch(() => {
                    resolve([]);
                })
            });
        },
        handleScroll(e) {
            console.log(e, 'event');
            console.log(this.$refs.track, 'track')
        },
        goToOfferDetail(offer) {
            if (offer.IS_ANNOUNCEMENT) {
                if (offer.URL) {
                    window.open(offer.URL, '_blank');
                }
            } else {
                this.$router.push({ name: 'Offer Detail', query: { offer: JSON.stringify(offer) } });
            }
        },
        // slider mehtod for slider 
        startSlider() {
            this.intervalId = setInterval(() => {
                this.currentIndex = (this.currentIndex + 1) % this.offers.length;
            }, 2500);
        },
        async getBannersData() {
            Promise.all([this.getOffers(), this.getAnnouncements()]).then(([offers, announcements]) => {
                this.offers = [...announcements, ...offers];
                this.setHomeBanners(this.offers);
                if (this.offers.length > 1) {
                    setTimeout(() => {
                        const slider = document.querySelector('.slider-wrapper');
                        if (slider) {
                            slider.style.animationDuration = `${this.offers.length * 3}s`;
                        }
                    }, 1000);
                    this.startSlider();
                }
            });
        },
        handleLocationUpdate() {
            // Refresh homepage listing when location is updated
            this.getHomePageListing(true);
        },
        navigateTo(routeName) {
            this.$router.push({ name: routeName });
        },
        getLangSpecifiedString(english, arabic) {
            if (this.$i18n.locale === 'ar') {
                return arabic || english;
            }
            return english || arabic;
        },
    },
    mounted() {
        console.log(this.homeSymptoms, 'home symptoms');
        console.log(this.homeBrands, 'home brands');
        console.log(this.homeCategories, 'home categories');
        console.log(this.offers, 'this.offers');
        
        // Check if shipping method is selected, if not show the dialog
        const orderMode = userService.getOrderMode();
        const deliveryAddress = userService.getDeliveryAddress();
        const deliveryBranch = userService.getDeliveryBranch();
        
        if (!orderMode || (orderMode === 'HOME_DELIVERY' && !deliveryAddress) || (orderMode === 'PICKUP' && !deliveryBranch)) {
            this.setOpenAuthDialog(true);
        }
        
        if (this.homeSymptoms && this.homeSymptoms.length) {
            this.symptoms = [...this.homeSymptoms];
            this.getSymptoms(true);
            console.log('setting loading state', this.getLoading);
            this.setLoadingState(false);
        } else {
            this.getSymptoms();
        }
        if (this.homeCategories && this.homeCategories.length) {
            this.categories = [...this.homeCategories];
            this.getCategories(true);
        } else {
            this.getCategories();
        }
        if (this.homeBrands && this.homeBrands.length) {
            this.brands = [...this.homeBrands];
            this.getBrands(true);
        } else {
            this.getBrands();
        }
        if (this.homeBanners && this.homeBanners.length) {
            this.offers = [...this.homeBanners];
            this.getBannersData(true);
        } else {
            this.getBannersData();
        }
        if (this.homeProducts && this.homeProducts.length) {
            this.productSections = [...this.homeProducts];
            this.getHomePageListing(true);
        } else {
            this.getHomePageListing();
        }
        // Listen for location updates from shipping method dialog
        this.$root.$on('location-updated', this.handleLocationUpdate);
    },

    computed: {
        ...mapGetters('pharmacy', ['homeProducts', 'homeBrands', 'homeSymptoms', 'homeCategories', 'homeBanners']),
        ...mapState('pharmacy', ['openAuthDialog']),
        isRTL() {
            return this.$i18n.locale === 'ar';
        }
    },

    beforeDestroy() {
        clearInterval(this.intervalId);
        // Clean up event listener
        this.$root.$off('location-updated', this.handleLocationUpdate);
    },
}
</script>

<style lang="scss" scoped>
.pharmacy-dashboard-main {
    width: var(--standard-width) !important;
    margin: auto;
    display: flex;
    flex-direction: column;
    gap: 2em;

    .services-section {
        .services-wrapper {
            width: 100%;
            display: flex;
            gap: 1em;
            justify-content: space-between;

            @media screen and (max-width: 880px) {
                flex-direction: column;
            }

            .service-card {
                width: 49%;
                height: 150px;
                border: 1px solid var(--theme-default);
                border-radius: 20px;
                display: flex;
                gap: 1em;
                align-items: center;
                border-left: none;

                @media screen and (max-width:880px) {
                    width: 100%;

                    border-left: 1px solid var(--theme-default);

                }

                @media screen and (max-width:470px) {
                    width: 100%;
                    justify-content: center;
                    border: 1px solid var(--theme-default);
                    border-left: 1px solid var(--theme-default);

                }


                .image-section {
                    height: 100%;
                    position: relative;

                    @media screen and (max-width:470px) {
                        display: none;

                    }


                    .image-background {
                        height: 100%;

                        &:dir(rtl) {
                            rotate: 180deg;
                        }

                        img {
                            height: 100%;
                            border-top-left-radius: 20px;
                            border-bottom-left-radius: 20px;
                        }
                    }

                    .person-image {
                        position: absolute;
                        top: 5px;
                        left: 35px;
                        width: 100px;
                        height: 145px;

                        img {
                            width: 100%;
                            height: 100%;
                        }

                    }
                }

                .consult-part {
                    display: flex;
                    flex-direction: column;
                    gap: 1em;

                    .top-part {
                        display: flex;
                        gap: .5em;
                        align-items: center;

                        .icon {

                            padding-top: .5em;

                            img {
                                width: 27px;
                                height: 27px;
                            }
                        }

                        .heading span {
                            font-size: 24px;
                            font-weight: 600;
                            color: #1E445C;
                        }
                    }

                    .bottom-part {
                        .go-button {
                            button {
                                width: 155px;
                                height: 36px;
                                font-size: 20px;
                                font-weight: 500;
                                color: white;
                                background: var(--theme-default);
                                border-radius: 200px;
                                border: none;
                                outline: none;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                cursor: pointer;
                            }
                        }
                    }
                }
            }
        }
    }

    .sliders-wrapper {
        width: 100%;
        overflow: hidden;
    }

    .slider-main {
        overflow: hidden;
        width: 100%;

        .slider-wrapper {
            display: flex;
            transition: transform 0.5s ease-in-out;
            gap: 2%;
        }

        .slide {
            flex: 0 0 92%;
            height: 430px;

            @media screen and (max-width: 850px) {
                height: 300px !important;
            }

            @media screen and (max-width: 720px) {
                height: 250px !important;
            }

            @media screen and (max-width: 500px) {
                height: 130px !important;
            }

            &.link {
                cursor: pointer;
            }

            img {
                width: 100%;
                height: 100%;
                border-radius: 14px;
                display: block;
                cursor: pointer;
            }
        }
    }

    @keyframes marquee {
        0% {
            transform: translateX(0);
        }

        100% {
            transform: translateX(-100%);
            /* Scroll to the left */
        }
    }

    .swiper-slide img {
        width: 100%;
        /* height: 350px; */
    }

    .view-all {
        font-size: 16px;
        font-weight: 400;
        color: var(--theme-default);
        cursor: pointer;
    }

    .offers-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;
        // padding-top: 2em;

        .header {
            /* max-width: var(--standard-max-width) !important; */
            width: 100% !important;
            margin: auto;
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

    .sections-wrapper {
        /* max-width: var(--standard-max-width) !important; */
        width: 100% !important;
        margin: auto;
        display: flex;
        flex-direction: column;
        gap: 3em;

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
            padding-top: 2em;

            .brands-wrapper {
                width: 100%;
                display: flex;
                // justify-content: space-between;
                flex-wrap: wrap;
                gap: 1em;

                &.short {
                    @media screen and (min-width: 768px) {
                        justify-content: flex-start !important;
                    }
                }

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
                        padding: 1em;

                        &.brand {
                            padding: 0;
                            overflow: hidden !important;

                            .image {
                                width: 100% hidden !important;
                                height: 100% hidden !important;
                                max-width: 100% !important;
                            }
                        }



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

                            img {
                                width: 100%;
                                height: 100%;
                                object-fit: contain;
                            }
                        }
                    }

                    .brand-title {
                        word-wrap: break-word;
                        font-size: 16px;
                        text-transform: uppercase;
                        color: var(--theme-default);
                        text-align: center;
                        height: 50px;
                        font-weight: 400;
                    }
                }
            }
        }

        .symptoms-section {
            padding-top: 2em;

            .symptoms-wrapper {
                width: 100%;
                display: flex;
                justify-content: flex-start;
                gap: 1em;
                flex-wrap: wrap;

                .particular-symptom {
                    padding: 0 2em;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 2px solid var(--theme-default);
                    font-size: 16px;
                    font-weight: 400;
                    border-radius: 15px;
                    color: var(--theme-default);
                    text-transform: uppercase;
                    cursor: pointer;

                    @media screen and (max-width:360px) {
                        width: 100%;
                    }

                }
            }
        }

        .services-section {
            .services-wrapper {
                width: 100%;
                display: flex;
                gap: 1em;
                justify-content: space-between;

                @media screen and (max-width: 880px) {
                    flex-direction: column;
                }

                .service-card {
                    width: 49%;
                    height: 150px;
                    border: 1px solid var(--theme-default);
                    border-radius: 20px;
                    display: flex;
                    gap: 1em;
                    align-items: center;
                    border-left: none;

                    @media screen and (max-width:880px) {
                        width: 100%;

                        border-left: 1px solid var(--theme-default);

                    }

                    @media screen and (max-width:470px) {
                        width: 100%;
                        justify-content: center;
                        border: 1px solid var(--theme-default);
                        border-left: 1px solid var(--theme-default);

                    }


                    .image-section {
                        height: 100%;
                        position: relative;

                        @media screen and (max-width:470px) {
                            display: none;

                        }


                        .image-background {
                            height: 100%;

                            &:dir(rtl) {
                                rotate: 180deg;
                            }

                            img {
                                height: 100%;
                                border-top-left-radius: 20px;
                                border-bottom-left-radius: 20px;
                            }
                        }

                        .person-image {
                            position: absolute;
                            top: 5px;
                            left: 20px;
                        }
                    }

                    .consult-part {
                        display: flex;
                        flex-direction: column;
                        gap: 1em;

                        .top-part {
                            display: flex;
                            gap: .5em;
                            align-items: center;

                            .icon {

                                padding-top: .5em;

                                img {
                                    width: 27px;
                                    height: 27px;
                                }
                            }

                            .heading span {
                                font-size: 24px;
                                font-weight: 600;
                                color: #1E445C;
                            }
                        }

                        .bottom-part {
                            .go-button {
                                button {
                                    width: 155px;
                                    height: 36px;
                                    font-size: 20px;
                                    font-weight: 500;
                                    color: white;
                                    background: var(--theme-default);
                                    border-radius: 200px;
                                    border: none;
                                    outline: none;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    cursor: pointer;
                                }
                            }
                        }
                    }
                }
            }
        }

        .product-sections {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 3em;

            .product-section {
                width: 100%;

                .products-wrapper {
                    width: 100%;
                    // display: flex;
                    // justify-content:start;
                    // gap: 10px;
                    // flex-wrap: wrap;
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
                    gap: 1em;

                    @media screen and(max-width:444px) {
                        display: flex;
                        justify-content: center;
                        flex-wrap: wrap;
                    }

                    &.short {
                        display: flex;
                        gap: 1.6em;
                        flex-wrap: wrap;
                        /* .particular-product{
                            width: 180px;
                        } */
                    }
                }
            }
        }
    }
}
</style>