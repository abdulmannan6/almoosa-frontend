<template>
    <div class="product-detail-main">
        <div class="product-info-section">
            <div class="product-detail">
                <div class="product-image-section">
                    <div class="product-image">
                        <img :src="basePath + currentProdImage" alt="">
                    </div>
                </div>
                <div class="product-information">
                    <div class="info-wrapper">
                        <div class="product-title">
                            <span>{{ getLangSpecifiedString(product.VIEWPRODUCT_MEDICINE_NAME, product.VIEWPRODUCT_ARABIC_NAME) }}</span>
                        </div>
                        <div class="limited-stock-section" v-if="product.status === 'limited-stock'">
                            <div class="button-part">
                                <button>{{ $t('limited-stock') }}</button>
                            </div>
                            <div class="rem-quantity">
                                {{ $t('remaining-quantity') }}: {{ product.remainingQuantity }}
                            </div>
                        </div>
                        <div class="pre-order-btn action-btn" v-if="product.status === 'pre-order'">
                            <button class="blue">{{ $t('pre-order') }}</button>
                        </div>
                        <div class="notify-availability" v-if="product.status === 'sold-out'">
                            <div class="btn-wrapper">
                                <button :class="{notify}" @click="toggleNotifyAvailability()">{{ $t('notify-when-available') }}</button>
                            </div>
                        </div>
                        <div class="btn-group w200">
                            <div class="iconed-button green">
                                <div class="icon">
                                    <img src="../../assets/images/pharmacy/award_star.svg" alt="">
                                </div>
                                <div class="btn-title">
                                    {{ $t('plus-points', {points: 10}) }}
                                </div>
                            </div>
                            <div class="iconed-button" v-if="product.VIEWPRODUCT_MATERIAL_TYPE !== 'Medicine'">
                                <div class="icon">
                                    <img src="../../assets/images/pharmacy/medical-device.svg" alt="">
                                </div>
                                <div class="btn-title">
                                    {{ $t('device') }}
                                </div>
                            </div>
                            <div class="iconed-button">
                                <div class="icon">
                                    <img src="../../assets/images/pharmacy/paracetamol.svg" alt="">
                                </div>
                                <div class="btn-title">
                                    {{ product.VIEWPRODUCT_GENERIC_NAME }}
                                </div>
                            </div>
                        </div>
                        <div class="brand-info">
                            <span class="brand-title">
                                {{ $t('brand') }}:
                            </span>
                            <span class="brand-name">
                                {{ getLangSpecifiedString(product.PRODUCT_BRAND_NAME_EN, product.PRODUCT_BRAND_NAME_AR) }}
                            </span>
                        </div>
                        <div class="price-info">
                            <div class="price">
                                <span>{{$t('SAR')}} {{ product.price }}</span>
                            </div>
                        </div>
                        <div class="btn-group w200" v-if="product.status !== 'sold-out'">
                            <div class="quantify-box" v-if="product.status !== 'pre-order'">
                                <div class="operator-icon" @click="increaseQuantity()">
                                    <img src="../../assets/images/pharmacy/plus-operator.svg" alt="">
                                </div>
                                <div class="quantity">
                                    <span>{{quantity}}</span>
                                </div>
                                <div class="operator-icon" @click="decreaseQuantity()">
                                    <img src="../../assets/images/pharmacy/minus-operator.svg" alt="">
                                </div>
                            </div>
                            <div class="action-btn" v-if="product.status !== 'pre-order'">
                                <button @click="addToCart">{{ $t('add-to-cart') }}</button>
                            </div>
                            <div class="action-btn">
                                <button @click="goToAddToCart">{{ $t('buy-now') }}</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="relevant-images">
                <div class="particular-image" v-for="(image,index) of product.IMAGES ? product.IMAGES : []" :key="index" :class="{ active: image === currentProdImage }" @click="setCurrentProdImage(image)">
                    <div class="image-container">
                        <img :src="basePath + image" :alt="image + index">
                    </div>
                </div>
            </div>

            <div class="description-section">
                <div class="description-header">
                    <div class="heading">
                        <span>{{ $t('description') }}</span>
                    </div>
                </div>
                <div class="description-wrapper">
                    <div class="particular-description" v-for="(description, index) of descriptions">
                        <div class="question-part" @click="toggleAnswerDescription(index)">
                            <div class="q-left">
                                <div class="question-text w500">
                                    <span>{{ description.question }}</span>
                                </div>
                            </div>
                            <div class="q-right">
                                <div class="arrow-icon" :class="{ 'opened': description.isOpened }">
                                    <img src="../../assets/images/pharmacy/down-arrow.svg" alt="">
                                </div>
                            </div>
                        </div>
                        <div class="answer-part" :ref="`description_${index}`" :class="{ opened: description.isOpened }">
                            <div class="w200">{{ getLangSpecifiedString(description.answer_en, description.answer_ar) }}</div>
                            <!-- <ul>
                                <li class="w300">{{ getLangSpecifiedString(description.answer_en, description.answer_ar) }}</li>
                            </ul> -->
                        </div>
                    </div>
                </div>
            </div>

            <div class="product-section">
                <div class="section-header">
                    <div class="header-left">
                        <span>
                            {{ $t('similar-products') }}
                        </span>
                    </div>
                </div>

                <div class="products-wrapper">
                    <div class="particular-product" v-for="product of relatedProducts">
                        <ProductCard :product="product" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>


<script>
import ProductCard from '../../components/pharmacy/product-card.vue';
import { mapActions } from 'vuex';
import { EPharmacyService } from '../../services';

export default {
    components: {
        ProductCard,
    },
    data() {
        return {
            descriptions: [
                {
                    question: 'What are Clarinase Repetabs and what are they used for?',
                    answer: [
                        'Clarinase Repetabs help to alleviate your allergy or common cold symptoms by stopping the effects of histamine, which is produced by the body when you are allergic to something. This medicine is a combination of loratadine, which is an antihistamine, as well as pseudoephedrine sulfate, a decongestant that helps clear nasal congestion.'
                    ],
                    isOpened: false
                },
                {
                    question: 'Product Description',
                    answer: [
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                    ],
                    isOpened: false
                },
                {
                    question: '12-hour formula and non-drowsy effect',
                    answer: [
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                    ],
                    isOpened: false
                },
                {
                    question: 'Features and benefits:',
                    answer: [
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                    ],
                    isOpened: false
                },
                {
                    question: 'Always handy for when you need relief on the go',
                    answer: [
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                        'Get the long-lasting relief you need with Clarinase Repetabs. These tablets reduce your allergy or common cold symptoms by stopping the effects of a substance called ""histamine"", which is produced by the body when you are allergic to something',
                    ],
                    isOpened: false
                },
            ],
            basePath: 'http://172.18.3.196:3000/',
            relatedProducts: [],
            notify: false,
            currentProdImage: '',
            productId: null,
            quantity: 1,
            products: [
                { title: 'Rennie Fast & Effective AntaciDS AntaciDS', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/rennie.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Clarinase Repetabs, 5 mg/120 mg', price: 12.55, status: 'limited-stock', image: require('../../assets/images/pharmacy/products/claritin.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Strepsils Lozenge 24pcs Honey & Lemon', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/strepsils.png'), isFavorite: true },
                { title: 'Bronchicare Plus Syrup 150 ml', price: 12.55, status: 'limited-stock', image: require('../../assets/images/pharmacy/products/bronchicare.png'), isFavorite: true, remainingQuantity: 5 },
                { title: 'Voltaren Emulgel 1% 100 gm', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/voltaren.png'), isFavorite: false },
                { title: 'Epimag Sachet 10pcs 5 gm', price: 12.55, status: 'sold-out', image: require('../../assets/images/pharmacy/products/epimag.png'), isFavorite: true },
            ],
            pre_order_products: [
                { title: 'Rennie Fast & Effective AntaciDS AntaciDS', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/rennie.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Clarinase Repetabs, 5 mg/120 mg', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/claritin.png'), isFavorite: false, prescriptionNeeded: true },
                { title: 'Strepsils Lozenge 24pcs Honey & Lemon', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/strepsils.png'), isFavorite: true },
                { title: 'Bronchicare Plus Syrup 150 ml', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/bronchicare.png'), isFavorite: true, remainingQuantity: 5 },
                { title: 'Voltaren Emulgel 1% 100 gm', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/voltaren.png'), isFavorite: false },
                { title: 'Epimag Sachet 10pcs 5 gm', price: 12.55, status: 'pre-order', image: require('../../assets/images/pharmacy/products/epimag.png'), isFavorite: true },
            ],
            product: {}
        }
    },
    watch: {
        '$route.query'(query) {
            this.productId = query.id;
            this.getProductDetail();
        }
    },
    methods: {
        ...mapActions("pharmacy", ['addToCart', 'removeFromCart']),
        toggleAnswerDescription(index) {
            if (!this.descriptions[index].isOpened) {
                const height = this.$refs[`description_${index}`][0].scrollHeight;
                this.$refs[`description_${index}`][0].style.maxHeight = `${height}px`;
            } else {
                this.$refs[`description_${index}`][0].style.maxHeight = 0;
            }

            this.descriptions[index].isOpened = !this.descriptions[index].isOpened;
        },
        setCurrentProdImage(image){
            this.currentProdImage = image;
        },
        getLangSpecifiedString(engStr, arStr) {
            return document.dir === 'ltr' ? engStr : arStr;
        },
        increaseQuantity(){
            this.quantity++;
            // this.addToCart();
        },
        decreaseQuantity(){
            if(this.quantity != 1){
                this.quantity--;
                // this.removeFromCart();
            }
        },
        goToAddToCart(){
            // this.navigateTo('Add To Cart');
            this.$router.push({name: 'Add To Cart', query: {productStatus: this.product.status}})
        },
        toggleNotifyAvailability(){
            this.notify = !this.notify;
        },
        getProductDetail(){
            EPharmacyService.getProductById(this.productId).then((resp) => {
                const status = resp.data.status;
                if(status){
                    this.product = resp.data.data;
                    this.currentProdImage = this.product.IMAGES[0];
                    this.descriptions[0].answer_en = this.product.PRODUCT_USES_EN;
                    this.descriptions[0].answer_ar = this.product.PRODUCT_USES_AR;
                    this.descriptions[1].answer_en = this.product.PRODUCT_DESCRIPTION_EN;
                    this.descriptions[1].answer_ar = this.product.PRODUCT_DESCRIPTION_AR;
                    this.descriptions[3].answer_en = this.product.PRODUCT_BENEFITS_EN;
                    this.descriptions[3].answer_ar = this.product.PRODUCT_BENEFITS_AR;
                }
            })
        },
        getRelatedProducts(){
            EPharmacyService.getRelatedProducts(this.productId).then((resp) => {
                const status = resp.data.status;
                if(status){
                    this.relatedProducts = resp.data.data.items;
                }
            })
        }
    },
    computed: {
        productsData(){
            return this.product.status === 'pre-order' ? this.pre_order_products:this.products
        }
    },
    mounted(){
        this.productId = this.$route.query.id;
        this.getProductDetail();
        this.getRelatedProducts();
    }
}
</script>

<style lang="scss" scoped>
.product-detail-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;

    .product-info-section {
        padding-top: 3em;
        display: flex;
        flex-direction: column;
        gap: 1em;

        .product-detail {
            width: 100%;
            display: flex;
            gap: 3em;
            
                        @media screen and (max-width:1200px){
                            flex-direction: column;
                            gap:.5em;
                        }

            .product-image-section {
                width: 50%;
                height: 510px;
                border: 1px solid #E2E8F0;
                border-radius: 22px;
                display: flex;
                justify-content: center;
                align-items: center;
                @media screen and (max-width:1200px){
                          width: 100%;
                        }
                        @media screen and (max-width:700px){
                          height: auto;
                        }
                .product-image {
                    width: 85%;
                    @media screen and (max-width:1200px){
                          width: 100%;
                        }
                    img {
                        width: 100%;
                        max-height: 400px;
                        object-fit: contain;
                    }
                }
            }
        }

        .product-information {
            width: 50%;
            @media screen and (max-width:1200px){
                          width: 100%;
                        }
      
            .info-wrapper {
                width: 100%;
                display: flex;    
                flex-direction: column;
                gap: 1.5em;

                .product-title {
                    color: var(--theme-secondary);
                    font-size: 40px;
                    font-weight: 400;
                    word-wrap: break-word;
                    text-transform: uppercase;
                    @media screen and (max-width:1200px){
                  font-size: 24px;
                        }
                }

                .limited-stock-section{
                    display: flex;
                    align-items: center;
                    gap: 1em;

                    .button-part{
                        button{
                            width: 180px;
                            height: 50px;
                            border-radius: 200px;
                            background: #FF6B02;
                            color: white;
                            font-size: 16px;
                            font-weight: 400;
                            text-transform: uppercase;
                            border: none;
                            outline: none;
                        }
                    }

                    .rem-quantity{
                        font-size: 20px;
                        font-weight: 400;
                        text-transform: uppercase;
                        color: #FF6B02;
                    }
                }
            }

            .notify-availability {
                .btn-wrapper {
                    @media screen and (max-width:635px){
                    width: 100%;
                }
                    button {
                        height: 48px;
                        padding: 0 1em;
                        border: 1px solid var(--theme-default);
                        border-radius: 200px;
                        font-size: 14px;
                        font-weight: 400;
                        color: var(--theme-default);
                        background: transparent;
                        outline: none;

                        &.notify{
                            background: var(--theme-default);
                            color: white;
                        }
                        @media screen and (max-width:635px){
                
                width: 100%;   
            }
                    }
                }
            }

            .btn-group {
                width: 100%;
                display: flex;
                gap: 1em;
                @media screen and (max-width:635px){
                    flex-direction: column;
                    gap:.5em;
                    width: 100%;
                    align-items: center;
                    justify-content: center;
                }

                .iconed-button {
                    height: 50px;
                    display: flex;
                    gap: .5em;
                    align-items: center;
                    border-radius: 200px;
                    padding: 0 1em;
                    background: var(--theme-secondary);
                    @media screen and (max-width:635px){
               
                    width: 100%;
                    align-items: center;
                    justify-content: center;
                }
                    &.green {
                        background: var(--theme-default);
                    }

                    .btn-title {
                        font-size: 16px;
                        font-weight: 400;
                        color: white;
                    }
                }
            }

            .brand-info {
                display: flex;
                gap: 2em;
                align-items: center;

                span {
                    font-size: 24px;
                    font-weight: 400;
                    color: #FF6B02;
                    text-transform: uppercase;
                    @media screen and (max-width:635px){
                     font-size: 18px;
            }

                    &.brand-name {
                        color: var(--theme-default);
                    }
                }
            }

            .price-info {
                .price {
                    font-size: 40px;
                    font-weight: 400;
                    color: var(--theme-default);
                    margin-top: -.5em;
                    @media screen and (max-width:635px){
                font-size: 24px;
            }
                }
            }

            .quantify-box {
                padding: 0 1.5em;
                height: 52px;
                border: 1px solid var(--theme-default);
                display: flex;
                gap: 2em;
                align-items: center;
                border-radius: 200px;
                @media screen and (max-width:635px){
                
                width: 100%;
                align-items: center;
                justify-content: space-between;
            }

                .quantity {
                    width: 15px;
                    font-size: 18px;
                    font-weight: 700;
                    color: #1C1C27;
                }

                .operator-icon {
                    cursor: pointer;
                }
            }

            .action-btn 
            {

                &.pre-order-btn{
                    button{
                        text-transform: uppercase;
                    }
                }
                @media screen and (max-width:635px){
                
                width: 100%;
                align-items: center;
                justify-content: center;
            }
                button {
                    width: 210px;
                    height: 52px;
                    font-size: 17px;
                    font-weight: 400;
                    color: white;
                    text-transform: capitalize;
                    border-radius: 200px;
                    background: var(--theme-default);
                    border: none;
                    outline: none;
                    @media screen and (max-width:635px){
                     height: 42px;
                    width: 100%;
                    align-items: center;
                    justify-content: center;
                }
                    &.blue {
                        background: var(--theme-secondary);
                        font-size: 17px;
                        font-weight: 700;
                    }
                }
            }
        }

        .relevant-images {
            width: 100%;
            display: flex;
            gap: 1em;
            flex-wrap: wrap; 
            @media screen and (max-width:405px){
                    align-items: center;
                    justify-content: center;
                }


            .particular-image {
                width: 110px;
                height: 110px;
                border: 1px solid #E2E8F0;
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                @media screen and (max-width:405px){
                    width: 80%;
                }
                &.active {
                    border: 2px solid var(--theme-default);
                }

                .image-container {
                    width: 70%;
                    height: 50px;
                    @media screen and (max-width:405px){
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                    img {
                        width: 70px;
                        max-height: 100%;
                        object-fit: cover;
                    }
                }
            }
        }
    }

    .description-section {
        display: flex;
        flex-direction: column;
        gap: 1em;

        .description-header {
            width: 100%;
            border-bottom: 3px solid var(--theme-default);
            padding-block-end: 1em;

            .heading span {
                font-size: 32px;
                font-weight: 400;
                color: var(--theme-default);
            }
        }

        .description-wrapper {
            width: 100%;
            display: flex;
            flex-direction: column;
            /* gap: .5em; */

            .particular-description {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .question-part,
                .answer-part {
                    width: 100%;
                    border-radius: 10px;
                    padding-inline: 1em;
                    padding-block: 1em;

                    .q-left {
                        .question-text {
                            font-size: 16px;
                            font-weight: 400;
                            color: var(--theme-secondary);
                        }
                    }
                }

                .question-part {
                    display: flex;
                    gap: 1em;
                    justify-content: space-between;
                    align-items: center;
                    cursor: pointer;
                    border: 1px solid #E2E8F0;

                    .arrow-icon {

                        /* transition: rotate 1s; */
                        &.opened {
                            rotate: 180deg;
                        }
                    }
                }

                .answer-part {
                    max-height: 0;
                    font-size: 16px;
                    font-weight: 400;
                    color: var(--theme-secondary);
                    transition: all .5s;
                    overflow-y: hidden;
                    padding: 0;
                    border: 1px solid transparent;

                    &.opened {
                        opacity: 1;
                        padding-inline: 2em;
                        padding-block: 1em;
                        border: 1px solid #E2E8F0;
                        margin-bottom: 1em;
                    }

                    ul {
                        padding-inline-start: 1.5em;

                        li {
                            list-style-type: none;
                            position: relative;
                            font-size: 16px;
                            font-weight: 400;
                        }

                        li::before {
                            content: "\2022";
                            font-size: 16px;
                            color: var(--theme-secondary);
                            position: absolute;
                            left: -1em;
                        }
                    }
                }
            }
        }
    }

    .product-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;
        padding-top: 2em;

        .section-header {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;

            .header-left {
                span {
                    font-size: 20px;
                    color: var(--theme-secondary);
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
}
</style>