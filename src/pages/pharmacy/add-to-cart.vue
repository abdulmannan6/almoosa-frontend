<template>
    <div class="add-to-cart-main">
        <div class="back-navigation-section">
            <div class="back-navigation" @click="goBack()">
                <div class="arrow-icon">
                    <img src="../../assets/images/pharmacy/chevron_backward.svg" alt="">
                </div>
                <div class="navigation-text">
                    <span>{{ $t('back') }}</span>
                </div>
            </div>
        </div>
        <div class="cart-section">
            <div class="cart-left">
                <div class="products-listing">
                    <div class="particular-product" v-for="(product, index) of products">
                        <div class="product-detail">
                            <div class="product-image" @click="goToProductDetail(product)">
                                <img :src="basePath + product.IMAGE" alt="">
                            </div>
                            <div class="product-desc">
                                <div class="product-title w200">
                                    <span>{{ getLangSpecifiedString(product.VIEWPRODUCT_MEDICINE_NAME,
                                        product.VIEWPRODUCT_ARABIC_NAME) }}</span>
                                </div>
                                <div class="product-price">
                                    <span>{{ $t('SAR') }} {{ product.price }}</span>
                                </div>
                            </div>
                        </div>
                        <div class="action-section">
                            <div class="delete-icon" @click="removeFromCart(product.CART_ID, index)">
                                <img src="../../assets/images/pharmacy/delete-icon.svg" alt="">
                            </div>
                            <div class="quantity-section w200">
                                <div class="operator" @click="decreaseProductQuantity(index)"
                                    :class="{ disabled: product.CART_QUANTITY <= 1 }">
                                    -
                                </div>
                                <div class="quantity">
                                    <span>{{ product.CART_QUANTITY }}</span>
                                </div>
                                <div class="operator" @click="increaseProductQuantity(index)">
                                    +
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="add-more-btn" @click="goToHome()">
                        <button>{{ $t('add-more-products') }}</button>
                    </div>
                </div>
            </div>
            <div class="cart-right">
                <div class="prescription-section" v-if="isPrescriptionRequired">
                    <div class="presc-header">
                        <div class="left">
                            <div class="heading">
                                <span>{{ $t('add-prescription') }}</span>
                            </div>
                            <div class="description w200">
                                <span>{{ $t('you-can-upload-5-images') }}</span>
                            </div>
                        </div>
                        <div class="right">
                            <div class="add-images-btn" v-if="prescriptions.length <= 5">
                                <label for="add-img">{{ $t('add-images') }}</label>
                                <input type="file" @change="handleUploadPrescription($event)" style="display: none;"
                                    id="add-img">
                            </div>
                        </div>
                    </div>
                    <div class="prescription-images" v-if="prescriptions.length">
                        <div class="images-wrapper">
                            <div class="particular-prescription" v-for="image of prescriptions"
                                @click="toggleImagePreview({ image })">
                                <div class="presc-image">
                                    <img :src="image" alt="">
                                </div>
                                <div class="delete-icon cp" @click="handleDeletePrescription(index)">
                                    <img src="../../assets/images/pharmacy/delete-icon.svg">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="coupon-section">
                    <template v-if="productStatus !== 'pre-order'">
                        <div class="coupon-code-field" v-if="!order.couponDetail">
                            <label for="">{{ $t('coupon-code') }}</label>
                            <div class="field-container">
                                <div class="field-part">
                                    <input type="text" v-model="order.coupon">
                                </div>
                                <div class="add-btn">
                                    <button :disabled="!order.coupon" type="button" @click="validateCoupon()">{{
                                        $t('add') }}</button>
                                </div>
                            </div>
                        </div>
                        <div class="coupon-reward-section" v-else>
                            <div class="reward-detail">
                                <div class="reward-icon">
                                    <img src="../../assets/images/pharmacy/reward-green-svg.svg" alt="">
                                </div>
                                <div class="reward-text">
                                    {{ $t('cashback-rewarded-to-you', { cashback: voucherCashback }) }}
                                </div>
                            </div>
                            <div class="divider"></div>
                            <div class="voucher-implication">
                                <div class="left-part">
                                    <div class="check-icon">
                                        <img src="../../assets/images/pharmacy/dark-blue-check.svg" alt="">
                                    </div>
                                    <div class="verify-text w200">
                                        {{ $t('voucher-applied') }}
                                    </div>
                                </div>
                                <div class="right-part">
                                    <div class="remove-coupon w200" @click="handleRemoveCoupon()">
                                        {{ $t('remove') }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </template>

                    <div class="wallet-section">
                        <div class="heading">
                            <span>{{ $t('wallet') }}</span>
                        </div>
                        <div class="wallet-usage-part w200">
                            <div class="radio-field" @click="onChangePaymentType('wallet')">
                                <div class="radio">
                                    <input type="radio" :checked="paymentType === 'wallet'" id="use-wallet">
                                </div>
                                <label for="use-wallet">{{ $t('use-wallet') }}</label>
                            </div>
                            <div class="payment-type">
                                <div class="left-part">
                                    <div class="radio-field" @click="onChangePaymentSubType('use-full-amount')">
                                        <div class="radio"><input type="radio" :disabled="paymentType !== 'wallet'"
                                                :checked="paymentSubType === 'use-full-amount'" id="use-full-amount" />
                                        </div>
                                        <label for="use-full-amount" class="w300"
                                            :class="{ disabled: paymentType !== 'wallet' }">{{
                                                $t('use-full-amount') }}</label>
                                    </div>
                                </div>
                                <div class="right-part">
                                    <div class="total-amount w500">
                                        <span>{{ $t('SAR') }} {{ paymentSummary.totalAmount.amount }}</span>
                                    </div>
                                    <!-- <div class="radio-field" @click="onChangePaymentSubType('use-partial')">
                                        <div class="radio"><input type="radio" :disabled="paymentType !== 'wallet'"
                                                id="use-partial" :checked="paymentSubType === 'use-partial'" />
                                        </div>
                                        <label for="use-partial" class="w300"
                                            :class="{ disabled: paymentType !== 'wallet' }">{{
                                                $t('use-partial') }}</label>
                                    </div> -->
                                </div>
                            </div>
                            <!-- <div class="wallet-field">
                                <div class="field-container">
                                    <div class="field-part">
                                        <input type="text">
                                    </div>
                                    <div class="add-btn w500">
                                        <button>{{ $t('add') }}</button>
                                    </div>
                                </div>
                            </div> -->
                        </div>
                    </div>

                    <div class="presc-side-info">
                        <div class="info-icon">
                            <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="">
                        </div>
                        <div class="description w200">
                            <span>{{ $t('add-items-worth') }}
                                <span style="color: #6AB654;" class="amount w500">{{ $t('SAR') }} {{ freeDeliveryAmount }}</span>
                                {{ $t('to-your-cart-for-free-delivery') }}
                            </span>
                        </div>
                    </div>


                    <div class="payment-summary">
                        <div class="heading">
                            <span>{{ $t('Order Summary') }}</span>
                        </div>

                        <div class="summary-items w200">
                            <div class="particular-summary-item" v-for="summary of summaryItems">
                                <div class="item-name">
                                    <span>{{ $t(summary.title, {percentage: vatTax}) }}</span>
                                </div>
                                <div class="item-amount">
                                    <span>{{ summary.amount }}</span>
                                </div>
                            </div>
                            <div class="total-amount w500">
                                <div class="title">
                                    <span>{{ $t("total") }}</span>
                                </div>
                                <div class="amount">
                                    <span>{{ $t('SAR') }} {{ this.paymentSummary.totalAmount.amount }}</span>
                                </div>
                            </div>
                        </div>

                    </div>
                    <div class="only-text">
                        <span>{{ $t('*Some medications require a prescription. Please upload your prescription to proceed with checkout.')
                            }}</span>
                    </div>
                    <div class="delivery-method-btn">
                        <button @click="goToDeliveryMethod()" class="w500">{{ $t('select-delivery-method')
                        }}</button>
                    </div>

                </div>
            </div>
        </div>
        <div class="free-shipping-dialog" v-if="openFreeShippingDialog">
            <freeShipping @handleClose="handleCloseFreeShippingDialog" :amount="freeDeliveryAmount"/>
        </div>
        <template v-if="openImagePreview">
            <image-preview @on-close="toggleImagePreview" :imageToPreviewFirst="imageToPreview"
                :images="prescriptionImages" />
        </template>
    </div>
</template>

<script>
import freeShipping from '../../components/pharmacy/dialogs/free-shopping.vue';
import imagePreview from '../../components/pharmacy/image-preview.vue';
import { EPharmacyService } from '../../services';
import { mapActions, mapGetters } from "vuex";
export default {
    name: 'add-to-cart',
    components: {
        freeShipping,
        imagePreview
    },
    data() {
        return {
            paymentSummary: {
                subTotalExcelVat: {
                    amount: 0
                },
                subTotalInclVat: {
                    amount: 0
                },
                totalVat: {
                    amount: 0
                },
                couponDiscount: {
                    amount: 0
                },
                totalAmount: {
                    amount: 0
                }
            },
            freeDeliveryAmount: 0,
            order: {
                prescriptions: [],
                coupon: null,
                wallet_amount: 0,
            },
            vatTax: 0,
            prescriptions: [],
            couponDetail: null,
            products: [],
            basePath: 'http://172.18.3.196:3000/',
            openImagePreview: false,
            imageToPreview: {},
            couponAdded: false,
            openFreeShippingDialog: false,
            paymentType: 'wallet',
            paymentSubType: 'use-full-amount',
            productStatus: ''
        }
    },
    mounted() {
        const { productStatus } = this.$route.query;
        this.productStatus = productStatus;
        this.getCart();
        this.getCmsSettings();
        if (this.orderData) {
            const { prescriptions = [] } = this.orderData || {};
            this.order = { ...this.orderData };
            this.prescriptions = prescriptions.map(f => URL.createObjectURL(f));
        }
    },
    methods: {
        ...mapActions("pharmacy", ['removeOrderData', 'setOrderData']),
        toggleCoupon() {
            this.couponAdded = !this.couponAdded;
        },
        handleRemoveCoupon() {
            this.order.couponDetail = null;
            this.setOrderData(this.order);
        },
        goToProductDetail(product) {
            this.$router.push({ name: 'Product Detail', query: { ...product } });
        },
        goToHome() {
            this.$router.push({ name: 'Pharmacy Dashboard' })
        },
        getLangSpecifiedString(engStr, arStr) {
            return document.dir === 'ltr' ? engStr : arStr;
        },
        handleUploadPrescription(event) {
            const { target: { files } } = event;
            const file = files[0];
            this.order.prescriptions = [...this.order.prescriptions, file];
            this.prescriptions = [...this.prescriptions, URL.createObjectURL(file)];
            this.setOrderData(this.order);
            event.target.value = '';
        },
        handleDeletePrescription(index) {
            this.prescriptions.splice(index, 1);
            this.order.prescriptions.splice(index, 1);
            this.setOrderData(this.order);
        },
        validateCoupon() {
            if (this.order.coupon) {
                EPharmacyService.validateCoupon(this.order.coupon).then((resp) => {
                    const { status } = resp.data;
                    if (status) {
                        const {MIN_PURCHASE_AMOUNT } = resp.data.data;
                        if (MIN_PURCHASE_AMOUNT) {
                            if (MIN_PURCHASE_AMOUNT <= this.paymentSummary.totalAmount.amount) {
                                this.order.couponDetail = resp.data.data;
                                this.setOrderData(this.order);
                                this.order.coupon = '';
                            } else {
                                this.warningToast(this.$t('voucherApplyLimitation', { amount: MIN_PURCHASE_AMOUNT }))
                            }
                        }
                    }
                })
            } else {
                this.warningToast(this.$t('couponCodeRequired'))
            }
        },
        decreaseProductQuantity(index) {
            if (this.products[index].CART_QUANTITY > 1) {
                this.products[index].CART_QUANTITY--;
                const { PRODUCT_ID, CART_QUANTITY: QUANTITY, CART_ID } = this.products[index];
                EPharmacyService.updateCart(CART_ID, { PRODUCT_ID, QUANTITY }).then((resp) => {
                    const status = resp.data.status;
                    if (!status) {
                        this.products[index].CART_QUANTITY++;
                    }
                })
            }
        },
        getCmsSettings(){
            EPharmacyService.getCmsSettings().then((resp) => {
                const { status } = resp.data;
                if(status){
                    const { items } = resp.data.data;
                    const vat = items.find(i => i.SETTING_KEY === 'Value Added Tax.(VAT)');
                    const freeDelivery = items.find(i => i.SETTING_KEY === 'Minimum Range for free Delivery');
                    if(vat){
                        this.vatTax = vat.VALUE_NUMERIC ? vat.VALUE_NUMERIC.toFixed(2) : 0;
                        this.freeDeliveryAmount = freeDelivery.VALUE_NUMERIC;
                    }
                }
            })
        },
        increaseProductQuantity(index) {
            if (this.products[index].CART_QUANTITY < this.products[index].STOCK_QUANTITY) {
                this.products[index].CART_QUANTITY++;
                const { PRODUCT_ID } = this.products[index];
                EPharmacyService.addToCart({ PRODUCT_ID, QUANTITY: 1 }).then((resp) => {
                    const status = resp.data.status;
                    if (!status) {
                        this.products[index].CART_QUANTITY--;
                        this.products[index].STOCK_QUANTITY++;
                    }
                })
            } else {
                this.warningToast(this.$t('productStockFull'))
            }
        },
        goBack() {
            this.$router.back();
        },
        onChangePaymentType(paymentType) {
            this.paymentType = paymentType;
        },
        onChangePaymentSubType(paymentSubType) {
            this.paymentSubType = paymentSubType;
        },
        deleteProduct(index) {
            this.products.splice(index, 1);
        },
        toggleImagePreview(imageToPreview) {
            this.openImagePreview = !this.openImagePreview;
            this.imageToPreview = imageToPreview;
        },
        getCart() {
            EPharmacyService.getCart().then((resp) => {
                const status = resp.data.status;
                if (status) {
                    this.products = resp.data.data.items;
                }
            })
        },
        removeFromCart(id, index) {
            EPharmacyService.removeFromCart(id).then((resp) => {
                const status = resp.data.status;
                if (status) {
                    this.products.splice(index, 1);
                    this.setCart(this.products.length);
                }
            })
        },
        goToDeliveryMethod() {
            if(this.isPrescriptionRequired && !this.prescriptions.length){
                this.warningToast(this.$t('prescriptionRequired'));
            }else{
                // if (this.productStatus === 'pre-order') {
                    // this.$router.push({ name: "Delivery Method", query: { productStatus: this.productStatus } })
                // } else {
                    this.openFreeShippingDialog = true;
                // }
            }
       },
        handleCloseFreeShippingDialog(openFreeShippingDialog) {
            this.openFreeShippingDialog = openFreeShippingDialog;
        },
        previewImage() {
            window.open(require('../../assets/images/pharmacy/dummy-prescription.png'), { target: '_blank' });
        },
    },
    computed: {
        ...mapGetters("pharmacy", ['orderData']),
        boughtProducts() {
            return this.productStatus === 'pre-order' ? [this.products[0]] : this.products;
        },
        summaryItems() {
            let totalAmountExcelVat = 0;
            let totalVatAmount = 0;
            let couponDiscount = 0;
            this.products.forEach((product) => {
                let { STOCK_SELLING_PRICE, CART_QUANTITY } = product;
                STOCK_SELLING_PRICE = parseFloat(STOCK_SELLING_PRICE);
                this.vatTax = parseFloat(this.vatTax);
                CART_QUANTITY = parseFloat(CART_QUANTITY);
                totalAmountExcelVat += STOCK_SELLING_PRICE * product.CART_QUANTITY;
            })
            this.paymentSummary.subTotalExcelVat.amount = totalAmountExcelVat.toFixed(2);
            totalVatAmount += (this.vatTax ? this.vatTax / 100 : 0) * totalAmountExcelVat;
            this.paymentSummary.subTotalInclVat.amount = (totalVatAmount + totalAmountExcelVat).toFixed(2);
            this.paymentSummary.totalVat.amount = totalVatAmount.toFixed(2);
            couponDiscount = this.paymentSummary.subTotalInclVat.amount * (this.order.couponDetail ? this.voucherCashback / 100 : 0);
            this.paymentSummary.totalAmount.amount = ((totalVatAmount + totalAmountExcelVat) - couponDiscount).toFixed(2);
            this.paymentSummary.couponDiscount.amount = couponDiscount.toFixed(2);

            let array = [];

            array = Object.entries(this.paymentSummary).map(([key, value]) => ({
                title: key,
                amount: value.amount
            }));
            array.pop();
            return array;
        },
        isPrescriptionRequired() {
            return this.products.some(i => i.PRODUCT_PRESCRIPTION_REQUIRED);
        },
        voucherCashback() {
            let cashback = 0;
            const { couponDetail: { TYPE, DISCOUNT } } = this.order;
            if (TYPE === 'percentage') {
                cashback = DISCOUNT;
            }
            return cashback;
        }
    }
}
</script>

<style lang="scss" scoped>
.add-to-cart-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;

    .back-navigation-section {
        width: 100%;

        .back-navigation {
            display: flex;
            gap: 1em;
            align-items: center;
            cursor: pointer;

            .navigation-text {
                span {
                    font-size: 24px;
                    font-weight: 400;
                    color: var(--theme-default);
                }
            }

            .arrow-icon {
                padding-top: .4em;

                :dir(rtl) {
                    rotate: 180deg;
                }
            }
        }
    }

    .cart-section {
        width: 100%;
        display: flex;
        gap: 2em;

        @media screen and (max-width:730px) {
            flex-direction: column;
        }


        .cart-left {
            width: 50%;
            display: flex;
            flex-direction: column;
            gap: 1em;

            @media screen and (max-width:730px) {
                width: 100%;
            }

            .shipping-detail {
                display: flex;
                flex-direction: column;
                gap: .5em;

                .shipping-status {
                    font-size: 20px;
                    font-weight: 400;
                    color: #1E445C;
                }

                .free-shipping-offer {
                    display: flex;
                    gap: 1em;
                    align-items: center;
                    padding-block: .5em;
                    padding-inline: 1em;
                    background: rgba(106, 182, 84, 0.2);
                    border: 1px solid var(--theme-default);
                    border-radius: 10px;

                    .offer-description {
                        font-size: 16px;
                        font-weight: 400;
                        color: #1C1C27;

                        .amount {
                            padding-inline: .2em;
                            color: var(--theme-default);
                        }
                    }
                }
            }

            .products-listing {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .particular-product {
                    width: 100%;
                    border: 1px solid #E2E8F0;
                    display: flex;
                    justify-content: space-between;
                    padding: 1em;
                    border-radius: 12px;

                    @media screen and (max-width:535px) {

                        gap: 10px;
                    }

                    .product-detail {
                        display: flex;
                        gap: 1em;
                        align-items: center;

                        .product-image {
                            width: 70px;
                            height: 65px;
                            display: flex;
                            align-items: center;
                            cursor: pointer;

                            img {
                                max-width: 100%;
                                max-height: 100%;
                            }
                        }

                        .product-desc {
                            display: flex;
                            flex-direction: column;
                            /* gap: .5em; */

                            .product-title {
                                font-size: 14px;
                                font-weight: 400;
                                color: #1E445C;
                            }

                            .product-price {
                                font-size: 16px;
                                font-weight: 400;
                                color: var(--theme-default);
                            }
                        }
                    }

                    .action-section {
                        display: flex;
                        flex-direction: column;
                        gap: 1em;

                        .delete-icon {
                            display: flex;
                            justify-content: flex-end;
                            cursor: pointer;
                        }

                        .quantity-section {
                            display: flex;
                            gap: 1em;
                            align-items: center;

                            @media screen and (max-width:535px) {
                                flex-direction: column;
                                gap: 3px;
                            }

                            .operator {
                                width: 26px;
                                height: 26px;
                                border-radius: 6px;
                                display: flex;
                                justify-content: center;
                                align-items: center;
                                border: 1px solid var(--theme-default);
                                font-size: 16px;
                                color: var(--theme-default);
                                cursor: pointer;

                                &.disabled {
                                    opacity: .5;
                                }
                            }

                            .quantity {
                                width: 15px;
                                font-size: 16px;
                                font-weight: 400;
                                color: #090909;
                                padding-bottom: .5em;
                            }
                        }
                    }
                }

                .add-more-btn {
                    width: 100%;

                    button {
                        width: 100%;
                        height: 56px;
                        font-size: 16px;
                        font-weight: 400;
                        color: var(--theme-default);
                        border: 2px solid var(--theme-default);
                        border-radius: 9px;
                        background: transparent;
                        outline: none;
                    }
                }
            }
        }

        .cart-right {
            width: 50%;
            display: flex;
            flex-direction: column;
            gap: 1em;

            @media screen and (max-width:730px) {
                width: 100%;
            }

            .prescription-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .presc-header {
                    width: 100%;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;

                    .left {
                        display: flex;
                        flex-direction: column;
                        gap: .5em;

                        .heading {
                            font-size: 20px;
                            font-weight: 400;
                            color: #1E445C;
                        }

                        .description {
                            font-size: 14px;
                            font-weight: 400;
                            color: #808D9E;
                        }
                    }

                    .right {
                        .add-images-btn {
                            label {
                                background: var(--theme-default);
                                width: 126px;
                                height: 36px;
                                color: white;
                                border-radius: 10px;
                                border: none;
                                outline: none;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                font-weight: 400;
                            }
                        }
                    }
                }

                .presc-side-info {
                    display: flex;
                    gap: 1em;
                    align-items: center;
                    padding: .5em 1em;
                    background: rgba(106, 182, 84, 0.2);
                    border: 1px solid var(--theme-default);
                    border-radius: 10px;

                    .description {
                        font-size: 16px;
                        font-weight: 400;
                        color: #1C1C27;
                        display: flex;
                        gap: .5em;
                    }
                }

                .prescription-images {
                    width: 100%;
                    background: #F9F9F9;
                    padding: 1.3em;

                    .images-wrapper {
                        width: 100%;
                        display: flex;
                        gap: 1em;

                        @media screen and (max-width: 390px) {
                            flex-wrap: wrap;
                        }

                        .particular-prescription {
                            width: 65px;
                            height: 75px;
                            position: relative;

                            .presc-image {
                                width: 100%;
                                height: 100%;
                                cursor: pointer;

                                img {
                                    width: 100%;
                                    height: 100%;
                                    object-fit: cover;
                                }
                            }

                            .delete-icon {
                                width: 20px;
                                height: 19px;
                                position: absolute;
                                right: -5px;
                                top: -1.2em;

                                img {
                                    width: 100%;
                                    height: 100%;
                                }
                            }
                        }
                    }
                }
            }

            .coupon-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .coupon-code-field {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;

                    label {
                        font-size: 20px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    .field-container {
                        width: 100%;
                        display: flex;

                        .field-part {
                            width: 100%;
                            height: 45px;
                            border: 1px solid #E2E8F0;
                            border-start-start-radius: 6px;
                            border-end-start-radius: 6px;
                            padding: .1em .1em .1em 1em;

                            input {
                                border: none;
                                outline: none;
                                width: 100%;
                                height: 100%;
                            }
                        }

                        .add-btn {
                            button {
                                text-transform: uppercase;
                                background: #1E445C;
                                font-size: 14px;
                                font-weight: 400;
                                border-start-end-radius: 6px;
                                border-end-end-radius: 6px;
                                width: 110px;
                                height: 45px;
                                border: none;
                                outline: none;
                                color: white;
                                cursor: pointer;

                                &:disabled {
                                    background: lightgray;
                                }
                            }
                        }
                    }
                }

                .coupon-reward-section {
                    width: 100%;
                    border: 1px solid #F2F2F7;
                    padding: 1em;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;
                    border-radius: 6px;

                    .reward-detail {
                        width: 100%;
                        display: flex;
                        gap: 1em;
                        align-items: center;

                        .reward-text {
                            font-size: 14px;
                            font-weight: 400;
                            color: var(--theme-default);
                        }

                        .reward-icon {
                            width: 24px;
                            height: 24px;

                            img {
                                width: 100%;
                                height: 100%;
                            }
                        }
                    }

                    .divider {
                        border-top: 1px dashed #E5E5EA;
                    }

                    .voucher-implication {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;

                        .left-part {
                            display: flex;
                            gap: 1em;
                            align-items: center;

                            .verify-text {
                                font-size: 14px;
                                color: #1E445C;
                                font-weight: 400;
                            }
                        }

                        .right-part {
                            .remove-coupon {
                                font-size: 14px;
                                font-weight: 400;
                                color: #FF6B6B;
                                cursor: pointer;
                            }
                        }
                    }
                }

                .wallet-section {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;

                    .heading {
                        font-size: 20px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    .wallet-usage-part {
                        width: 100%;
                        display: flex;
                        flex-direction: column;
                        gap: 1em;

                        .radio-field {
                            display: flex;
                            gap: 1em;
                            align-items: center;

                            .radio {
                                input[type="radio"] {
                                    width: 20px;
                                    height: 20px;
                                    opacity: 1 !important;
                                    accent-color: var(--theme-default-accent-color);
                                    outline: none;
                                    border: none;
                                }
                            }

                            label {
                                font-size: 16px;
                                font-weight: 400;
                                color: black;
                            }
                        }

                        .payment-type {
                            width: 100%;
                            display: flex;
                            justify-content: space-between;
                            flex-wrap: wrap;

                            .right-part {
                                display: flex;
                                gap: 2em;
                                align-items: center;

                                .total-amount {
                                    color: var(--theme-default);
                                    font-weight: 400;
                                    font-size: 16px;
                                    padding-bottom: .5em;
                                }
                            }
                        }
                    }

                    .wallet-field {
                        width: 100%;
                        display: flex;
                        flex-direction: column;
                        gap: 1em;

                        .field-container {
                            width: 100%;
                            display: flex;

                            .field-part {
                                width: 100%;
                                height: 45px;
                                border: 1px solid #E2E8F0;
                                border-start-start-radius: 6px;
                                border-end-start-radius: 6px;
                                padding: .1em .1em .1em 1em;

                                input {
                                    border: none;
                                    outline: none;
                                    width: 100%;
                                    height: 100%;
                                }
                            }

                            .add-btn {
                                button {
                                    text-transform: uppercase;
                                    background: #1E445C;
                                    font-size: 14px;
                                    font-weight: 400;
                                    border-start-end-radius: 6px;
                                    border-end-end-radius: 6px;
                                    width: 110px;
                                    height: 45px;
                                    border: none;
                                    outline: none;
                                    color: white;
                                }
                            }
                        }
                    }
                }
            }

            .presc-side-info {
                display: flex;
                gap: 1em;
                align-items: center;
                padding: .5em 1em;
                background: rgba(106, 182, 84, 0.2);
                border: 1px solid var(--theme-default);
                border-radius: 10px;

                .description {
                    font-size: 16px;
                    font-weight: 400;
                    color: #1C1C27;
                    display: flex;
                    gap: .5em;
                }
            }

            .payment-summary {
                border: 1px solid #6AB654;
                border-radius: 9px;
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1.5em;

                .heading {
                    font-size: 20px;
                    font-weight: 400;
                    color: white;
                    background-color: #1E445C;
                    border-radius: 9px 9px 0px 0px;
                    padding: 10px 15px 10px 25px;

                }

                .summary-items {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;

                    .particular-summary-item {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        font-size: 16px;
                        font-weight: 400;
                        // color: #1C1C27;
                        padding: 10px;
                        padding: 5px 15px 5px 25px;
                        color: #1E445C;

                        .item-name {
                            font-size: 14px;
                            font-weight: 400;
                            color: #1E445C;
                        }

                        .item-amount {

                            font-size: 15px;
                            font-weight: 600;
                        }


                    }

                    .total-amount {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        color: white;
                        background-color: #6AB654;
                        font-size: 16px;
                        font-weight: bold;
                        border-radius: 0px 0px 9px 9px;
                        padding: 10px 15px 10px 25px;

                        @media screen and (max-width: 490px) {
                            font-size: 18px;
                        }


                    }
                }
            }

            .delivery-method-btn {
                width: 100%;

                button {
                    width: 100%;
                    height: 56px;
                    border-radius: 9px;
                    font-size: 16px;
                    font-weight: 400;
                    background: #1E445C;
                    outline: none;
                    border: none;
                    color: white;
                }
            }
        }
    }
}
</style>