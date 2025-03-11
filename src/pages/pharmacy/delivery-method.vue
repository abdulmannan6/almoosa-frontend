<template>
    <div class="delivery-method-main">
        <div class="cart-section">
            <div class="cart-left" v-if="productStatus !== 'pre-order'">
                <div class="delivery-method-section">
                    <div class="option-category">
                        <div class="heading">
                            <span>{{ $t('choose-your-preffered-option') }}</span>
                        </div>
                        <div class="options-wrapper w200">
                            <div class="particular-option" :class="{ active: deliveryType === 'pickup' }"
                                @click="onDeliveryTypeChange('pickup')">
                                <div class="radio-field">
                                    <input type="radio" name="delivery-type" :checked="deliveryType === 'pickup'">
                                </div>
                                <div class="option-title">
                                    <span>{{ $t('pickup') }}</span>
                                </div>
                            </div>
                            <div class="particular-option" :class="{ active: deliveryType === 'home-delivery' }"
                                @click="onDeliveryTypeChange('home-delivery')">
                                <div class="radio-field">
                                    <input type="radio" name="delivery-type"
                                        :checked="deliveryType === 'home-delivery'">
                                </div>
                                <div class="option-title">
                                    <span>{{ $t('home-delivery') }}</span>
                                </div>
                            </div>
                        </div>
                        <div class="side-info pickup" v-if="deliveryType === 'pickup'">
                            <div class="info-icon">
                                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="">
                            </div>
                            <div class="description w200">
                                {{ getLangSpecifiedString(pickupAddress.VALUE_EN, pickupAddress.VALUE_AR) }}
                            </div>
                        </div>
                        <div class="side-info home-delivery" v-if="deliveryType === 'home-delivery'">
                            <div class="info-icon">
                                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="">
                            </div>
                            <div class="description w200">
                                <span>{{ $t('if-total-amount-gte-to') }}</span>
                                <span class="amount w500">{{ $t('SAR') }} {{freeDeliveryAmount}}</span>
                                <span>{{ $t('then-shopping-is-free') }}</span>
                            </div>
                        </div>
                    </div>
                    <div class="option-category">
                        <div class="heading">
                            <span>{{ $t('select-option') }}</span>
                        </div>
                        <div class="options-wrapper w200">
                            <div class="particular-option" v-for="option of subDeliveryTypes"
                                :class="{ active: subDeliveryType === option }"
                                @click="onSubDeliveryTypeChange(option)">
                                <div class="radio-field">
                                    <input type="radio" :checked="subDeliveryType === option">
                                </div>
                                <div class="option-title">
                                    <span>{{ $t(option) }}</span>
                                </div>
                            </div>
                        </div>
                            
                        
                        <div class="side-info pickup" v-if="deliveryType === 'home-delivery' && subDeliveryType === 'fast-delivery'">
                            <div class="info-icon">
                                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="">
                            </div>
                            <div class="description w200">
                                <span>{{ getLangSpecifiedString(fastDeliveryCharges.VALUE_EN, fastDeliveryCharges.VALUE_AR) }}</span>
                                <span class="amount w500">{{ $t('SAR') }} {{fastDeliveryCharges.VALUE_NUMERIC}}</span>
                                <span>{{ $t('will be apply') }}</span>
                            </div>
                        </div>
                        

                    </div>
                    <div class="pickup-time-section"
                        v-if="subDeliveryType !== 'fast-delivery' && subDeliveryType !== 'pickup-now'">
                        <div class="heading">
                            <span v-if="deliveryType === 'home-delivery' && subDeliveryType === 'normal-delivery'">{{ $t('select-delivery-time') }}</span>
                            <span v-else>{{ $t('select-pickup-time') }}</span>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('date') }}</label>
                            <div class="field-wrap">
                                <!-- <div class="input">Thursday, 1-Aug-2024</div>
                                <div class="icon">
                                    <img src="../../assets/images/pharmacy/green-calendar.svg" alt="">
                                </div> -->
                                <div class="field">
                                    <input type="date" name="" id="">
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('time') }}</label>
                            <div class="field-wrap">
                                <!-- <div class="input">09:00 PM</div>
                                <div class="icon">
                                    <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                                </div> -->
                                <div class="field">
                                    <input type="time" name="" id="">
                                </div>
                            </div>
                        </div>
                        <div class="side-info">
                            <div class="info-icon">
                                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="">
                            </div>
                            <div class="description w200"
                                v-if="subDeliveryType !== 'fast-delivery' && subDeliveryType !== 'pickup-now'">
                                {{ getLangSpecifiedString(homeDeliveryDetail.VALUE_EN, homeDeliveryDetail.VALUE_AR) }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="cart-right" :class="productStatus"> 
                <div class="delivery-address-section" v-if="deliveryType === 'home-delivery'">
                    <div class="delivery-address-header">
                        <div class="heading">
                            <span>{{ $t('address') }}</span>
                        </div>
                        <div class="change-address w200">
                            <div class="icon">
                                <img src="../../assets/images/pharmacy/green-pencil.svg" alt="">
                            </div>
                            <span class="change-text">{{ $t('change') }}</span>
                        </div>
                    </div>

                    <div class="address-detail">
                        <div class="region-name">
                            <span>AL-KHOBAR Asharqia</span>
                        </div>
                        <div class="street-address w200">
                            Flat no. 25, Building no. 12, Street no. 17, Dammam, Saudi Arabia
                        </div>
                    </div>
                </div>

                <div class="payment-method-section">
                    <div class="heading">
                        <span>{{ $t('select-payment-method') }}</span>
                    </div>
                    <div class="methods-wrapper">
                        <div class="particular-method" v-for="(paymentMethod, index) of paymentMethods" :key="index"
                            @click="onChangePaymentMethod(paymentMethod.name)"
                            :class="{ active: paymentMethod.name === currentPaymentMethod }">
                            <div class="radio-field">
                                <input type="radio" :checked="currentPaymentMethod === paymentMethod.name">
                            </div>
                            <div class="method-logo">
                                <img :src="paymentMethod.icon" alt="">
                            </div>
                            <div class="method-title w200">
                                <span>{{ paymentMethod.name }}</span>
                            </div>
                        </div>
                    </div>
                </div>



                <!-- this is the payement summery from the add to cart section  -->
                <div class="payment-summary">
                        <div class="heading">
                            <span>{{ $t('Order Summary') }}</span>
                        </div>

                        <!-- <div class="summary-items w200">
                            <div class="particular-summary-item" v-for="summary of summaryItems">
                                <div class="item-name">
                                    <span>{{ $t(summary.title, { discount: 10 }) }}</span>
                                </div>
                                <div class="item-amount">
                                    <span>{{ summary.amount }}</span>
                                </div>
                            </div>
                            <div class="particular-summary-item" v-if="couponAdded">
                                <div class="item-name">
                                    <span>{{ $t('Coupon Discount', { discount: 10 }) }}</span>
                                </div>
                                <div class="item-amount">
                                    <span>{{ 21.43 }}</span>
                                </div>
                            </div>
                            <div class="total-amount w500">
                                <div class="title">
                                    <span>{{ $t("total") }}</span>
                                </div>
                                <div class="amount">
                                    <span>{{ $t('SAR') }} 192.82</span>
                                </div>
                            </div>
                        </div> -->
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
                

                    <!-- this section is from this component -->
                <!-- <div class="payment-summary">
                    <div class="heading">
                        <span>{{ $t('payment-summary') }}</span>
                    </div>

                    <div class="summary-items w200">
                        <div class="particular-summary-item" v-for="(summary, index) of flatSummaryItems"
                            :class="{ divider: index == 3 }">
                            <div class="item-name">
                                <span>{{ summary.title }}</span>
                            </div>
                            <div class="item-amount">
                                <span>{{ summary.amount }}</span>
                            </div>
                        </div>
                        <div class="total-amount w500">
                            <div class="title">
                                <span>{{ $t("total-amount") }}</span>
                            </div>
                            <div class="amount">
                                <span>{{ $t('SAR') }} 192.82</span>
                            </div>
                        </div>
                    </div>
                   
                </div> -->

           <!-- these are the condition and button that have seprate style from the payment summary  -->
                <div class="conditions-section" v-if="productStatus!=='pre-order'">
                        <div class="checkbox-field">
                            <input type="checkbox" name="" id="">
                        </div>
                        <div class="text-part w200">
                            <span>{{ $t('I acknowledge that I have reviewed and accept the') }}</span>
                            <span class="return-policy">
                                {{ $t('return-policy') }}
                            </span>
                        </div>
                    </div>
                    <div class="delivery-method-btn">
                        <button @click="placeOrder()" class="w500">{{ $t('checkout') }}</button>
                    </div>

            </div>
        </div>
    </div>
</template>

<script>
import { EPharmacyService } from '../../services';
import { mapGetters } from "vuex";

export default {
    name: 'delivery-method',
    data() {
        return {
            homeDeliveryDetail: {
                VALUE_AR: '',
                VALUE_EN: '',
            },
            pickupAddress: {
                VALUE_AR: '',
                VALUE_EN: '',
            },
            fastDeliveryCharges: {
                VALUE_AR: '',
                VALUE_EN: '',
            },
            products: [],
            order: {
                prescriptions: [],
                coupon: null,
                wallet_amount: 0,
                time: null,
                date: null,
            },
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
            vatTax: 0,
            freeDeliveryAmount: 0,
            productStatus: '',
            currentPaymentMethod: '',
            paymentMethods: [
                { icon: require('../../assets/images/pharmacy/tamara-logo.png'), name: 'Tamara Payment' },
                { icon: require('../../assets/images/pharmacy/hyper-pay.png'), name: 'HyperPay' },
            ],
            deliveryType: 'pickup',
            subDeliveryType: 'regular-pickup'
        }
    },
    methods: {
        placeOrder() {
            this.navigateTo('Order Placed')
        },
        onChangePaymentMethod(paymentMethod) {
            this.currentPaymentMethod = paymentMethod;
        },
        onDeliveryTypeChange(deliveryType) {
            this.deliveryType = deliveryType;
            this.subDeliveryType = deliveryType === 'pickup' ? 'regular-pickup' : 'normal-delivery';
        },
        onSubDeliveryTypeChange(subDeliveryType) {
            this.subDeliveryType = subDeliveryType;
        },
        getLangSpecifiedString(engStr, arStr) {
            return document.dir === 'ltr' ? engStr : arStr;
        },
        getCmsSettings(){
            EPharmacyService.getCmsSettings().then((resp) => {
                const { status } = resp.data;
                if(status){
                    const { items } = resp.data.data;
                    const vat = items.find(i => i.SETTING_KEY === 'Value Added Tax.(VAT)');
                    const freeDelivery = items.find(i => i.SETTING_KEY === 'Minimum Range for free Delivery');
                    const homeDelivery = items.find(i => i.SETTING_KEY === "Home Delivery Schedule");
                    const pickupAddress = items.find(i => i.SETTING_KEY === "Pick Up Address");
                    const fastDeliveryCharges = items.find(i => i.SETTING_KEY === "Fast Delivery Charges");
                    const fastDeliveryAmount = items.find(i => i.SETTING_KEY === "Fast Shipping Charges");
                    if(vat){
                        this.vatTax = vat.VALUE_NUMERIC ? vat.VALUE_NUMERIC.toFixed(2) : 0;
                        this.freeDeliveryAmount = freeDelivery.VALUE_NUMERIC;
                        this.homeDeliveryDetail = homeDelivery;
                        this.pickupAddress = pickupAddress;
                        this.fastDeliveryCharges = {...fastDeliveryCharges, VALUE_NUMERIC: fastDeliveryAmount.VALUE_NUMERIC};
                    }
                }
            })
        },
        getCart() {
            EPharmacyService.getCart().then((resp) => {
                const status = resp.data.status;
                if (status) {
                    this.products = resp.data.data.items;
                }
            })
        },
    },
    mounted(){
        this.productStatus = this.$route.query.productStatus;
        this.getCmsSettings();
        this.getCart();
        if (this.orderData) {
            const { prescriptions = [] } = this.orderData || {};
            this.order = { ...this.orderData };
            this.prescriptions = prescriptions.map(f => URL.createObjectURL(f));
        }
    },
    computed: {
        ...mapGetters("pharmacy", ['orderData']),
        subDeliveryTypes() {
            return this.deliveryType === 'pickup' ? ['regular-pickup', 'pickup-now'] : ['normal-delivery', 'fast-delivery']
        },
        flatSummaryItems(){
            return this.productStatus === 'pre-order' ? this.summaryItems.filter(i => i.title !== 'Coupon Discount (10%)') : this.summaryItems;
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
    }
}
</script>

<style lang="scss" scoped>
.delivery-method-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;
    padding-top: 2em;

    .cart-section {
        width: 100%;
        display: flex;
        gap: 2em;

        @media screen and (max-width:900px) {
            flex-direction: column;
            gap: 1em;
        }

        .cart-left {
            width: 50%;
            display: flex;
            flex-direction: column;
            gap: 1em;

            @media screen and (max-width:900px) {
                width: 100%;
            }

            .delivery-method-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 2em;

                .option-category {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;

                    .heading {
                        font-size: 20px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    .options-wrapper {
                        width: 100%;
                        display: flex;
                        gap: 1em;

                        @media screen and (max-width:900px) {
                            flex-direction: column;
                            width: 100%;
                        }

                        .particular-option {
                            width: 50%;
                            height: 56px;
                            padding: 0 1em;
                            border-radius: 10px;
                            display: flex;
                            gap: 2em;
                            align-items: center;
                            background: #F9F9F9;
                            cursor: pointer;

                            @media screen and (max-width:900px) {
                                width: 100%;
                            }

                            &.active {
                                border: 1px solid var(--theme-default);
                                background: transparent;

                                .option-title {
                                    color: var(--theme-default);
                                }
                            }

                            .radio-field {
                                input[type="radio"] {
                                    width: 20px;
                                    height: 20px;
                                    accent-color: var(--theme-default-accent-color);
                                }
                            }

                            .option-title {
                                font-size: 16px;
                                font-weight: 400;
                                color: #1C1C27;
                                padding-bottom: .5em;
                            }
                        }
                    }
                }

                .side-info {
                    display: flex;
                    gap: 1em;
                    align-items: center;
                    padding: .5em 1em;
                    background: rgba(106, 182, 84, 0.2);
                    border: 1px solid var(--theme-default);
                    border-radius: 10px;

                    .description {
                        font-size: 14px;
                        font-weight: 400;
                        color: #1C1C27;

                        .amount {
                            color: var(--theme-default);
                            padding-inline: .3em;
                        }
                    }
                }

                .pickup-time-section {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;

                    .heading {
                        font-size: 20px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    .input-field {
                        width: 100%;
                        display: flex;
                        flex-direction: column;
                        gap: .5em;

                        label {
                            color: #1E445C;
                            font-size: 15px;
                            font-weight: 400;
                        }

                        .field-part {
                            width: 100%;
                            display: flex;
                            align-items: center;
                            height: 48px;
                            border: 1px solid #E2E8F0;
                            border-radius: 8px;
                            padding: 0 1em;

                            .input {
                                width: 100%;
                                height: 100%;
                                color: #1C1C27;
                                font-size: 16px;
                                font-weight: 400;
                                display: flex;
                                align-items: center;
                            }
                        }
                    }
                }
            }
        }

        .cart-right {
            width: 50%;
            display: flex;
            flex-direction: column;
            gap: 1em;

            &.pre-order{
                margin: 0 auto;
            }

            @media screen and (max-width:900px) {
                width: 100%;
            }

            .delivery-address-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .delivery-address-header {
                    width: 100%;
                    display: flex;
                    justify-content: space-between;

                    .heading {
                        font-size: 20px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    .change-address {
                        display: flex;
                        gap: .1em;
                        cursor: pointer;

                        .change-text {
                            color: var(--theme-default);
                            font-size: 16px;
                            font-weight: 400;
                        }
                    }
                }

                .address-detail {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: .5em;

                    .region-name {
                        color: var(--theme-default);
                        font-size: 14px;
                        font-weight: 400;
                    }

                    .street-address {
                        font-size: 15px;
                        font-weight: 400;
                        color: #1E445C;
                    }
                }
            }

            .payment-method-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1.5em;

                .heading {
                    color: #1E445C;
                    font-size: 20px;
                    font-weight: 400;
                }

                .methods-wrapper {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;

                    .particular-method {
                        width: 100%;
                        display: flex;
                        gap: 1.5em;
                        align-items: center;
                        padding: .5em 1.5em;
                        border: 1px solid #E2E8F0;
                        border-radius: 10px;
                        cursor: pointer;

                        &.active {
                            border: 1px solid var(--theme-default);
                        }

                        .radio-field {
                            input[type="radio"] {
                                width: 20px;
                                height: 20px;
                                accent-color: var(--theme-default-accent-color);
                                border: none;
                                outline: none;
                            }
                        }

                        .method-logo {
                            width: 59px;
                            height: 59px;
                            background: #F8F8F8;
                            border-radius: 5px;
                            display: flex;
                            align-items: center;
                            justify-content: center;

                            img {
                                width: 42px;
                                height: 15px;
                                object-fit: cover;
                            }
                        }

                        .method-title {
                            font-size: 20px;
                            font-weight: 400;
                            color: #1C1C27;
                        }
                    }
                }
            }

            // .payment-summary {
            //     width: 100%;
            //     display: flex;
            //     flex-direction: column;
            //     gap: 1.5em;
            //     padding-top: 2em;

            //     .heading {
            //         font-size: 20px;
            //         font-weight: 400;
            //         color: #1E445C;
            //     }

            //     .summary-items {
            //         width: 100%;
            //         display: flex;
            //         flex-direction: column;
            //         gap: 1em;

            //         .particular-summary-item {
            //             width: 100%;
            //             display: flex;
            //             justify-content: space-between;
            //             align-items: center;
            //             font-size: 16px;
            //             font-weight: 400;
            //             color: #1C1C27;

            //             &.divider {
            //                 border-bottom: 1px solid #E2E8F0;
            //                 padding-bottom: 1.5em;
            //                 margin-bottom: .5em;
            //             }
            //         }

            //         .total-amount {
            //             width: 100%;
            //             display: flex;
            //             justify-content: space-between;
            //             color: var(--theme-default);
            //             font-size: 24px;
            //             font-weight: bold;
            //         }
            //     }


            // }
            .payment-summary {
                border: 1px solid #6AB654;
                border-radius: 9px;
                width: 100%;
                display: flex;
                flex-direction: column;
                // gap: 1.5em;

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
                    // gap: 1em;
                    .particular-summary-item {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        font-size: 16px;
                        font-weight: 400;
                        color: #1C1C27;
                        padding: 10px;
                        padding: 10px 15px 10px 25px;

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

    /// these atre the style from the conditno serction and the relevent button 
            
            .conditions-section {
                    width: 100%;
                    border: 1px solid #E2E8F0;
                    border-radius: 10px;
                    padding: .5em 1em;
                    display: flex;
                    gap: 1em;

                    .checkbox-field {
                        padding-top: .5em;

                        input[type="checkbox"] {
                            width: 16px;
                            height: 16px;
                            accent-color: var(--theme-default-accent-color);
                            /* margin-top: .8em; */
                        }
                    }

                    .text-part {
                        color: #1C1C27;
                        display: flex;
                        gap: .5em;
                        align-items: center;
                        font-size: 16px;
                        font-weight: 400;

                        @media screen and (max-width: 620px) {
                            font-size: 14px;
                        }

                        .return-policy {
                            color: var(--theme-default);
                            font-size: 16px ;
                            font-weight: 400;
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