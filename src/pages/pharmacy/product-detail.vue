<template>
    <div class="product-detail-main">
        <div class="product-info-section">
            <div class="product-detail">
                <div class="product-image-section">
                    <div class="product-image">
                        <img src="../../assets/images/pharmacy/claritin medicine.png" alt="">
                    </div>
                </div>
                <div class="product-information">
                    <div class="info-wrapper">
                        <div class="product-title">
                        <span>Dementile 10 MG for dementia</span>
                    </div>
                    <div class="notify-availability">
                        <div class="btn-wrapper">
                            <button>{{ $t('notify-when-available') }}</button>
                        </div>
                    </div>
                    <div class="btn-group">
                        <div class="iconed-button green">
                            <div class="icon">
                                <img src="../../assets/images/pharmacy/award_star.svg" alt="">
                            </div>
                            <div class="btn-title">
                                +10 Points
                            </div>
                        </div>
                        <div class="iconed-button">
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
                                {{ $t('paracetamol-bp') }}
                            </div>
                        </div>
                    </div>
                    <div class="brand-info">
                        <span class="brand-title">
                            {{ $t('brand') }}:
                        </span>
                        <span class="brand-name">
                            tabuk
                        </span>
                    </div>
                    <div class="price-info">
                        <div class="price">
                            <span>SAR  355.96</span>
                        </div>
                    </div>
                    <div class="btn-group">
                        <div class="quantify-box">
                            <div class="operator-icon">
                                <img src="../../assets/images/pharmacy/plus-operator.svg" alt="">
                            </div>
                            <div class="quantity">
                                <span>1</span>
                            </div>
                            <div class="operator-icon">
                                <img src="../../assets/images/pharmacy/minus-operator.svg" alt="">
                            </div>
                        </div>
                        <div class="action-btn">
                            <button>{{ $t('add-to-cart') }}</button>
                        </div>
                        <div class="action-btn">
                            <button>{{ $t('buy-now') }}</button>
                        </div>
                    </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.product-detail-main {
    max-width: var(--standard-max-width) !important;
    width: 100% !important;
    margin: auto;
    display: flex;
    flex-direction: column;
    gap: 2em;

    .product-info-section{
        padding-top: 3em;
        display: flex;
        flex-direction: column;
        gap: 1em;
        
        .product-detail{
            width: 100%;
            display: flex;
            gap: 1em;

            .product-image-section{
                width: 50%;
                height: 510px;
                border: 1px solid #E2E8F0;
                border-radius: 22px;
                display: flex;
                justify-content: center;
                align-items: center;
                
                .product-image{
                    width: 85%;
                    
                    img{
                        width: 100%;
                        max-height: 400px;
                        object-fit: cover;
                    }
                }
            }
        }

        .product-information{
            width: 50%;

            .info-wrapper{
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .product-title{
                    color: #1E445C;
                    font-size: 40px;
                    font-weight: 400;
                    word-wrap: break-word;
                    text-transform: uppercase;
                }
            }

            .notify-availability{
                .btn-wrapper{
                    button{
                        height: 48px;
                        padding: 0 1em;
                        border: 1px solid #6AB654;
                        border-radius: 200px;
                        font-size: 14px;
                        font-weight: 400;
                        color: #6AB654;
                        background: transparent;
                        outline: none; 
                    }
                }
            }

            .btn-group{
                width: 100%;
                display: flex;
                gap: 1em;

                .iconed-button{
                    height: 50px;
                    display: flex;
                    gap: .5em;
                    align-items: center;
                    border-radius: 200px;
                    padding: 0 1em;
                    background: #1E445C;

                    &.green{
                        background: #6AB654;
                    }

                    .btn-title{
                        font-size: 16px;
                        font-weight: 400;
                        color: white;
                    }
                }
            }

            .brand-info{
                display: flex;
                gap: 2em;
                align-items: center;

                span{
                    font-size: 24px;
                    font-weight: 400;
                    color: #FF6B02;
                    text-transform: uppercase;

                    &.brand-name{
                        color: #6AB654;
                    }
                }
            }

            .price-info{
                .price{
                    font-size: 40px;
                    font-weight: 400;
                    color: #6AB654;
                    margin-top: -.5em;
                }
            }

            .quantify-box{
                padding: 0 1.5em;
                height: 52px;
                border: 1px solid #6AB654;
                display: flex;
                gap: 2em;
                align-items: center;
                border-radius: 200px;

                .quantity{
                    font-size: 18px;
                    font-weight: 700;
                    color: #1C1C27;
                }
            }

            .action-btn{
                button{
                    width: 210px;
                    height: 52px;
                    font-size: 17px;
                    font-weight: 700;
                    color: white;
                    text-transform: capitalize;
                    border-radius: 200px;
                    background: #6AB654;
                    border: none;
                    outline: none;
                }
            }
        }
    }
}
</style>