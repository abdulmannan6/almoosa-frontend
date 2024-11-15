<template>
    <div class="offers-listing-main">
        <div class="offers-listing-header">
            <div class="heading">
                <span>{{ $t('offers') }}</span>
            </div>
        </div>
        <div class="offers-section">
            <div class="section-header">
                <div class="header-left">
                    <span>
                        {{ $t('offers') }}
                    </span>
                </div>
            </div>
            <div class="offers-wrapper">
                <div class="particular-offer" v-for="offer of [1, 1, 1, 1]">
                    <div class="offer-left">
                        <div class="offer-detail">
                            <div class="offer-label">
                                <span>{{ $t('special-offer') }}</span>
                            </div>
                            <div class="offer-title">
                                <span>Claritin® Tablets</span>
                            </div>
                            <div class="offer-discount w300">
                                <span>Get 20% off</span>
                            </div>
                            <div class="purchase-btn">
                                <button>{{ $t('purchase-Now') }} </button>
                            </div>
                        </div>
                    </div>
                    <div class="offer-right">
                        <div class="product-image">
                            <img src="../../assets/images/pharmacy/claritin medicine.png" alt="">
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script></script>

<style lang="scss" scoped>
.offers-listing-main {
    max-width: var(--standard-max-width) !important;
    width: 100% !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;

    @media screen and (max-width:350px) {
        margin: 0 .9rem;
    }

    .offers-listing-header {
        width: 100%;
        height: 70px;
        display: flex;
        align-items: center;
        background: var(--theme-default);
        border-radius: 10px;
        padding: 0 2em;

        @media screen and (max-width: 490px){
            height: 60px;
        }

        .heading span {
            color: white;
            font-size: 20px;
            font-weight: 400;
        }
    }
} 

.offers-section {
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

    .offers-wrapper {
        width: 100%;
        display: flex;
        /* grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); */
        gap: 1.5em 1em;
        flex-wrap: wrap;

        @media screen and (max-width:1420px) {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));

        }

        @media screen and (max-width:1420px) {

            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));

        }

        .particular-offer {
            width: calc((100% - 2em) / 3);
            background-image: url(../../assets/images/pharmacy/offers-background.svg);
            /* background-size: cover; */
            background-repeat: no-repeat;
            border-radius: 15px;
            padding: 1em 1.5em;
            display: flex;
            justify-content: space-between;

            @media screen and (max-width:1420px) {
                width: auto;
                background-size: cover
            }

            // @media screen and (max-width:1420px){
            //         // /* grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); */
            //              width: auto;
            //            }
            //            @media screen and (max-width:1098px){
            //               width: 49%;
            //             background-size: cover; 

            //            }

            .offer-left {
                .offer-detail {
                    display: flex;
                    flex-direction: column;
                    /* gap: 1em; */

                    .offer-label {
                        color: var(--theme-default);
                        font-size: 16px;
                        font-weight: 500;
                    }

                    .offer-title {
                        font-size: 24px;
                        font-weight: 500;
                        color: white;
                        margin-top: -.3em;
                        @media screen and (max-width:380px){
                        font-size: 18px;
          
           }
                    }

                    .offer-discount {
                        color: white;
                        font-size: 12px;
                        font-weight: 400;
                    }

                    .purchase-btn {
                        padding-top: 1.5em;

                        button {
                            width: 90px;
                            height: 25px;
                            background: var(--theme-default);
                            color: white;
                            font-size: 10px;
                            font-weight: 400;
                            border-radius: 200px;
                            border: none;
                            outline: none;
                        }
                    }
                }
            }

            .offer-right {
                height: 100%;
                display: flex;
                align-items: center;

                .product-image {
                    width: 120px;
                    height: 120px;
                    display: flex;
                    align-items: center;

                    img {
                        max-height: 100%;
                        max-width: 100%;
                        object-fit: cover;
                    }
                }
            }
        }

    }
}
</style>