<template>
    <div class="add-to-cart-main">
        <div class="back-navigation-section">
            <div class="back-navigation">
                <div class="arrow-icon">
                    <img src="../../assets/images/pharmacy/chevron_backward.svg" alt="">
                </div>
                <div class="navigation-text">
                    <span>Back</span>
                </div>
            </div>
        </div>
        <div class="cart-section">
            <div class="cart-left">
                <div class="shipping-detail">
                    <div class="shipping-status">
                        <span>{{ $t('free-shipping') }}</span>
                    </div>
                    <div class="free-shipping-offer">
                        <div class="info-icon">
                            <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="">
                        </div>
                        <div class="offer-description">
                            <span class="w300">Add items worth</span>
                            <span class="amount">SAR 292.18</span>
                            <span class="w300">to your cart for free delivery. Enjoy Shipping!</span>
                        </div>
                    </div>
                </div>
                <div class="products-listing">
                    <div class="particular-product" v-for="product of [1, 1, 1]">
                        <div class="product-detail">
                            <div class="product-image">
                                <img src="../../assets/images/pharmacy/claritin medicine.png" alt="">
                            </div>
                            <div class="product-desc">
                                <div class="product-title w300">
                                    <span>Blood Pressure Monitor Arm Wide Cuff N85</span>
                                </div>
                                <div class="product-price">
                                    <span>SAR 157.96</span>
                                </div>
                            </div>
                        </div>
                        <div class="action-section">
                            <div class="delete-icon">
                                <img src="../../assets/images/pharmacy/delete-icon.svg" alt="">
                            </div>
                            <div class="quantity-section w300">
                                <div class="operator">
                                    -
                                </div>
                                <div class="quantity">
                                    <span>1</span>
                                </div>
                                <div class="operator">
                                    +
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="add-more-btn">
                        <button>{{ $t('add-more-products') }}</button>
                    </div>
                </div>
            </div>
            <div class="cart-right">
                <div class="prescription-section">
                    <div class="presc-header">
                        <div class="left">
                            <div class="heading">
                                <span>{{ $t('add-prescription') }}</span>
                            </div>
                            <div class="description">
                                <span>{{ $t('you-can-upload-5-images') }}</span>
                            </div>
                        </div>
                        <div class="right">
                            <div class="add-images-btn">
                                <button>{{ $t('add-images') }}</button>
                            </div>
                        </div>
                    </div>
                    <div class="presc-side-info">
                        <div class="info-icon">
                            <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="">
                        </div>
                        <div class="description">
                            *Some medications require a prescription. Please upload your prescription to
                            proceed with checkout.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.add-to-cart-main {
    max-width: var(--standard-max-width) !important;
    width: 100% !important;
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

            .navigation-text {
                span {
                    font-size: 24px;
                    font-weight: 400;
                    color: #6AB654;
                }
            }

            .arrow-icon {
                padding-top: .4em;
            }
        }
    }

    .cart-section {
        width: 100%;
        display: flex;
        gap: 2em;

        .cart-left {
            width: 50%;
            display: flex;
            flex-direction: column;
            gap: 1em;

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
                    padding: .5em 1em;
                    background: rgba(106, 182, 84, 0.2);
                    border: 1px solid #6ab654;
                    border-radius: 10px;

                    .offer-description {
                        font-size: 16px;
                        font-weight: 400;
                        color: #1C1C27;
                        display: flex;
                        gap: .5em;

                        .amount {
                            color: #6AB654;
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

                    .product-detail {
                        display: flex;
                        gap: 1em;
                        align-items: center;

                        .product-image {
                            width: 70px;
                            height: 65px;
                            display: flex;
                            align-items: center;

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
                                color: #6AB654;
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

                            .operator {
                                width: 26px;
                                height: 26px;
                                border-radius: 6px;
                                display: flex;
                                justify-content: center;
                                align-items: center;
                                border: 1px solid #6AB654;
                                font-size: 16px;
                                color: #6AB654;
                                cursor: pointer;
                            }

                            .quantity {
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
                        color: #6AB654;
                        border: 2px solid #6AB654;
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
                            button {
                                background: #6AB654;
                                width: 126px;
                                height: 36px;
                                color: white;
                                border-radius: 10px;
                                border: none;
                                outline: none;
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
                    border: 1px solid #6ab654;
                    border-radius: 10px;

                    .description {
                        font-size: 16px;
                        font-weight: 400;
                        color: #1C1C27;
                        display: flex;
                        gap: .5em;
                    }
                }
            }
        }
    }
}
</style>