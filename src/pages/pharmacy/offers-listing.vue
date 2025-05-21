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





            <div class="offers-wrapper"  :class="{single:offers.length==1}">
                <div class="particular-offer" v-for="offer of offers" @click="goToOfferDetail(offer)" :title="getLangSpecifiedString(offer.TITLE, offer.TITLE_AR)">
                    <img :src="getPharmacyImageUrl(offer.BANNER_URL)" alt="">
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
                    this.offers = [...this.offers]
                }
            })
        },
        goToOfferDetail(offer) {
            this.$router.push({ name: 'Offer Detail', query: { offer: JSON.stringify(offer) } });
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
       &.single{
        display: flex;
         height: 155px;
            padding: .5em;
            cursor: pointer;



            img {
                width: 30%;
                height: 100%;
                border-radius: 15px;
            }
       }
        .particular-offer {
            height: 155px;
            padding: .5em;
            cursor: pointer;

            &.single{
         height: 155px;
            padding: .5em;


            img {
                width: 30%;
                height: 100%;
                border-radius: 15px;
            }
       }

            img {
                width: 100%;
                height: 100%;
                border-radius: 15px;
            }
        }

    }
}
</style>