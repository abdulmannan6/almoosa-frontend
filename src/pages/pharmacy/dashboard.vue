<template>
    <div class="pharmacy-dashboard-main">
        <div class="sliders-wrapper">
            <div class="slider-main" @scroll="handleScroll">
                <!-- <swiper :options="swiperOptions" class="swiper">
                    <swiper-slide v-for="(image, index) in images" :key="index">
                        <img :src="image.image" alt="Slider Image" />
                    </swiper-slide>
                </swiper> -->
                <!-- <div class="slider-wrapper" ref="track" :style="{ width: `${images.length * 67}%` }">
                    <div class="slide" v-for="(slide, index) of images" :key="index">
                        <img :src="slide.image" :alt="index">
                    </div>
                </div> -->
            </div>
            <div class="section offers-section">
                <div class="header">
                    <div class="header-left">
                        <span>
                            {{ $t('offers') }}
                        </span>
                    </div>
                    <div class="header-right w200">
                        <span class="view-all" @click="goToOffersListing()">
                            {{ $t('view-all') }}
                        </span>
                    </div>
                </div>
                <div class="slider-main">
                    <!-- <swiper :options="swiperOptions" class="swiper">
                        <swiper-slide v-for="(image, index) in offers" :key="index">
                            <img :src="image" alt="Slider Image" />
                        </swiper-slide>
                    </swiper> -->
                    <div class="slider-wrapper" ref="track" :style="{ width: `${offers.length * 67}%` }">
                        <div class="slide" v-for="(slide, index) of offers" :key="index" @click="goToProductDetail()">
                            <img :src="slide" :alt="index">
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="sections-wrapper">
            <div class="section services-section">
                <!-- <div class="section-header">
                    <div class="header-left">
                        <span>
                            {{ $t('our-services') }}
                        </span>
                    </div>
                    <div class="header-right w200">
                        <span class="view-all">
                            {{ $t('view-all') }}
                        </span>
                    </div>
                </div> -->


            </div>
            <!-- this is brand section -->
            <div class="section brands-section">
                <div class="section-header">
                    <div class="header-left">
                        <span>
                            {{ $t('Categories') }}
                        </span>
                    </div>
                    <div class="header-right w200">
                        <span class="view-all" @click="navigateTo('Categories Listing')">
                            {{ $t('view-all') }}
                        </span>
                    </div>
                </div>
                <div class="brands-wrapper w300" :class="{short: categories.length < 4}">
                    <div class="particular-brand" v-for="(brand, index) of categories"
                        @click="goToSymptomProducts(brand.title)" :class="{ first: index === 0 }">
                        <div class="brand-circle">
                            <div class="category-image">
                                <img :src="basePath + brand.IMAGE_URL" alt="">
                            </div>
                        </div>
                        <div class="brand-title">
                            {{ brand.NAME_EN }}
                        </div>
                    </div>
                </div>
            </div>

            <div class="section brands-section">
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
            <div class="section symptoms-section">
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
                        @click="goToSymptomProducts(symptom.NAME_EN)">
                        {{ symptom.NAME_EN }}
                    </div>
                </div>
            </div>
            <div class="product-sections">
                <div class="section product-section" v-for="section of productSections">
                    <div class="section-header">
                        <div class="header-left">
                            <span>
                                {{ $t(section.title) }}
                            </span>
                        </div>
                        <div class="header-right w200">
                            <span class="view-all" @click="goToCategorizedProducts(section.title)">
                                {{ $t('view-all') }}
                            </span>
                        </div>
                    </div>

                    <div class="products-wrapper" :class="{short: section.products.length < 4}">
                        <div class="particular-product" v-for="product of section.products">
                            <productCard :product="product" />
                        </div>
                    </div>
                </div>
            </div>



            <div class="section services-section">
                <div class="section-header">
                    <div class="header-left">
                        <span>
                            {{ $t('our-services') }}
                        </span>
                    </div>
                    <!-- <div class="header-right w200">
                        <span class="view-all">
                            {{ $t('view-all') }}
                        </span>
                    </div> -->
                </div>

                <div class="services-wrapper">
                    <div class="service-card">
                        <div class="image-section">
                            <div class="image-background">
                                <img src="../../assets/images/pharmacy/services-man.png" alt="">

                                <!-- <img src="../../assets/images/pharmacy/green-half-eclipse.svg" alt=""> -->
                            </div>
                            <div class="person-image">
                                <!-- <img src="../../assets/images/pharmacy/female-doctor.svg" alt=""> -->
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
                                    <button>{{ $t('go') }}</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="service-card">
                        <div class="image-section">
                            <div class="image-background">
                                <img src="../../assets/images/pharmacy/blue-half-eclipse.svg" alt="">
                            </div>
                            <div class="person-image">
                                <img src="../../assets/images/pharmacy/male-doctor.svg" alt="">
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
                                    <button>{{ $t('go') }}</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            <!-- <div class="product-sections">
                <div class="section product-section" v-for="section of lowerProductSections">
                    <div class="section-header">
                        <div class="header-left">
                            <span>
                                {{ $t(section.title) }}
                            </span>
                        </div>
                        <div class="header-right w200">
                            <span class="view-all" @click="goToCategorizedProducts(section.title)">
                                {{ $t('view-all') }}
                            </span>
                        </div>
                    </div>

                    <div class="products-wrapper">
                        <div class="particular-product"
                            v-for="product of section.title === 'pre-order-items' ? pre_order_products : products">
                            <productCard :product="product" />
                        </div>
                    </div>
                </div>
            </div> -->


        </div>
    </div>
</template>

<script>
import productCard from '../../components/pharmacy/product-card.vue';
import { swiper, swiperSlide } from "vue-awesome-swiper";
import "swiper/dist/css/swiper.css";
import { EPharmacyService } from '../../services';
import { Carousel, Slide } from 'vue-carousel';
export default {
    name: 'pharmacy-dashboard',
    components: {
        productCard,
        swiper,
        swiperSlide,
        Carousel,
        Slide
    },
    data() {
        return {
            symptoms: [
                { title: 'headache' },
                { title: 'asthma' },
                { title: 'Flu' },
                { title: 'Allergies' },
                { title: 'Dry Eyes' },
                { title: 'Insomnia' },
                { title: 'Muscle & Joint Pain' },
            ],
            basePath: 'http://172.18.3.196:3000/',
            categories: [
                { image: require('../../assets/images/pharmacy/Patient.svg'), title: 'Personal Care' },
                { image: require('../../assets/images/pharmacy/Syringe.svg'), title: 'Medicine & Treatment' },
                { image: require('../../assets/images/pharmacy/Supplement.svg'), title: 'Vitamins' },
                { image: require('../../assets/images/pharmacy/axabtia.svg'), title: 'AXANTIA' },
                { image: require('../../assets/images/pharmacy/Healthcare.svg'), title: 'Health & Wellness' },
                { image: require('../../assets/images/pharmacy/Beauty.svg'), title: 'Beauty' },
                { image: require('../../assets/images/pharmacy/Beauty.svg'), title: 'Beauty' },
                { image: require('../../assets/images/pharmacy/Beauty.svg'), title: 'Beauty' },
            ],
            brands: [
                { image: require('../../assets/images/pharmacy/brands/tabuk.png'), title: 'tabuk' },
                { image: require('../../assets/images/pharmacy/brands/aramox.png'), title: 'aramox' },
                { image: require('../../assets/images/pharmacy/brands/bio-remedy.png'), title: 'bio remedy' },
                { image: require('../../assets/images/pharmacy/brands/axantia.png'), title: 'axantia' },
                { image: require('../../assets/images/pharmacy/brands/arabio.png'), title: 'arabio' },
                { image: require('../../assets/images/pharmacy/brands/arabio.png'), title: 'arabio' },
                { image: require('../../assets/images/pharmacy/brands/arabio.png'), title: 'arabio' },
                { image: require('../../assets/images/pharmacy/brands/boston-oncology.png'), title: 'bostom oncology' },
            ],
            products: [
                { title: 'Rennie Fast & Effective AntaciDS AntaciDS', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/rennie.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Clarinase Repetabs, 5 mg/120 mg', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/claritin.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Strepsils Lozenge 24pcs Honey & Lemon', price: 12.55, status: '', image: require('../../assets/images/pharmacy/products/strepsils.png'), isFavorite: true },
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
            productSections: [],
            lowerProductSections: [
                { title: 'selected-for-you' },
                { title: 'recently-viewed' },
                { title: 'trending-now' },
                { title: 'exclusive-products' },
                { title: 'medical-devices' },
                { title: 'pre-order-items' },
            ],
            images: [
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy.svg'), id: 1 },
                { image: require('../../assets/images/pharmacy/main-slider-dummy1.svg'), id: 2 },
            ],
            offers: [
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
                require('../../assets/images/pharmacy/claritin offer.svg'),
                require('../../assets/images/pharmacy/bicycodal offer.svg'),
            ],
            swiperOptions: {
                loop: true,
                spaceBetween: 20,
                slidesPerView: 1.5,
                allowTouchMove: false,
                autoplay: {
                    delay: 1000,
                    disableAfterInteraction: false,
                    // stopOnLastSlide: true,
                }
            },
        }
    },
    methods: {
        goToBrandsListing() {
            this.navigateTo('Brands Listing');
        },
        goToSymptomsListing() {
            this.navigateTo('Symptoms Listing')
        },
        goToSymptomProducts(title) {
            this.$router.push({ name: 'Categorized Products', query: { title } })
        },
        goToOffersListing() {
            this.navigateTo('Offers Listing')
        },
        getHomePageListing() {
            EPharmacyService.homePageListing().then((resp) => {
                const status = resp.data.status;
                if (status) {
                    this.productSections = resp.data.data.data;
                }
            })
        },
        getCategories(){
            const query = `?page=1&perPage=8`;
            EPharmacyService.getCategories(query).then((resp) => {
                const data = resp.data.data.data;
                console.log(data, )
                if(data){
                    this.categories = data;
                }
            })
        },
        getSymptoms(){
            const query = `?page=1&perPage=8`;
            EPharmacyService.getSymptoms(query).then((resp) => {
                const data = resp.data.data.data;
                if(data){
                    this.symptoms = data;
                }
            })
        },
        goToCategorizedProducts(title) {
            this.$router.push({ name: 'Categorized Products', query: { title } })
        },
        handleScroll(e) {
            console.log(e, 'event');
            console.log(this.$refs.track, 'track')
        },
        goToProductDetail() {
            this.$router.push({ name: 'Product Detail', query: { ...this.products[1] } });
        },
    },
    mounted() {
        document.body.dir = 'ltr';
        // document.querySelector('.slider-wrapper').style.animation = `marquee ${this.images.length * 5}s linear infinite`
        setInterval(() => {
            this.images.push(images[0]);
        }, 15000);
        this.getHomePageListing();
        this.getSymptoms();
        this.getCategories();
    }
}
</script>

<style lang="scss" scoped>
.pharmacy-dashboard-main {
    /* max-width: var(--standard-max-width) !important; */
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












    .sliders-wrapper {
        width: 100%;
        overflow: hidden;
    }

    .slider-main {
        .slider-wrapper {
            width: 100%;
            overflow: hidden;
            display: flex;
            width: 300%;
            gap: 1em;
            animation: marquee 450s linear infinite;
            /* Define animation */


            .slide {
                width: 67%;
                /* background-color: seagreen; */

                img {
                    width: 100%;
                }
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
                justify-content: space-between;
                gap: 1em;

                &.short{
                    @media screen and (min-width: 768px){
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

        .symptoms-section {
            padding-top: 2em;

            .symptoms-wrapper {
                width: 100%;
                display: flex;
                justify-content: space-between;
                gap: 1em;

                @media screen and (max-width:1420px) {
                    flex-wrap: wrap;
                    justify-content: start;
                }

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
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
                    gap: 1em;

                    &.short{
                        display: flex;
                        gap: 1em;
                        .particular-product{
                            width: 180px;
                        }
                    }
                }
            }
        }
    }
}
</style>