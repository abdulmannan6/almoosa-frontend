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
                <div class="particular-offer" v-for="offer of offers">
                    <img :src="getPharmacyImageUrl(offer.BANNER_URL)" alt="">
                    <!-- <div class="offer-left">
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
                    </div> -->
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { EPharmacyService } from '../../services';

export default {
    name: 'offers-listing',
    data() {
        return {
            offers: [],
        }
    },
    methods: {
        getOffers() {
            EPharmacyService.getOffers('').then((resp) => {
                const status = resp.data.status;
                if (status) {
                    this.offers = resp.data.data.items;
                    this.offers = [...this.offers, ...this.offers, ...this.offers]
                }
            })
        },
    },
    mounted() {
        this.getOffers();
    }
}
</script>

<style lang="scss" scoped>
.offers-listing-main {
    width: var(--standard-width) !important;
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

        @media screen and (max-width: 490px) {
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
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 1.5em;
        color: var(--lightgray-medium);
        font-size: 15px;
        font-weight: 400;

        @media screen and (max-width: 450px) {
            grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        }

        .particular-offer {
            height: 155px;
            padding: .5em;

            img {
                width: 100%;
                height: 100%;
                border-radius: 15px;
            }
        }

    }
}
</style>