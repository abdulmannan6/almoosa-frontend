<template>
    <div class="symtpoms-listing-main">
        <div class="symtpoms-listing-header" v-if="symptoms.length">
            <div class="heading">
                <span>{{ $t('symptoms.symptom') }}</span>
            </div>
        </div>
        <div class="symptoms-section">
            <div class="section-header" v-if="symptoms.length">
                <div class="header-left">
                    <span>
                        {{ $t('symptoms.symptom') }}
                    </span>
                </div>
            </div>


            <div class="data-not-found" v-if="!symptoms.length && !getLoading">
                <div class="message">
                    <h3>{{ $t('dataNotFound') }}</h3>
                </div>
            </div>
            <div class="symptoms-wrapper">
                <div class="particular-symptom" v-for="(symptom, index) of symptoms" :key="index"
                    @click="goToSymptomProducts(symptom)">
                    <div class="symptom-title">
                        {{ getLangSpecifiedString(symptom.NAME_EN, symptom.NAME_AR) }}
                    </div>
                    <div class="arrow-icon">
                        <img src="../../assets/images/pharmacy/down-arrow.svg" alt="">
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { EPharmacyService } from '../../services';
import { CATEGORIZED_PROD_TYPES } from '../../constants/enums.js'
import { mapGetters } from 'vuex';

export default {
    name: 'symptoms-listing',
    data() {
        return {
            symptoms: [],
            search: null
        }
    },
    methods: {
        getSymptoms() {
            this.setLoadingState(true);
            let query = '?status=1';
            if (this.search) {
                query += `&search=${this.search}`
            }
            EPharmacyService.getSymptoms(query).then((resp) => {
                const status = resp.data.status;
                if (status) {
                    this.symptoms = resp.data.data.items;
                }
            }).finally(() => {
                this.setLoadingState(false);
            })
        },
        goToSymptomProducts(item) {
            const title_en = item.NAME_EN ? item.NAME_EN : item.title_en;
            const title_ar = item.NAME_AR ? item.NAME_AR : item.title_ar;
            const id = item.ID;
            this.$router.push({ name: 'Categorized Products', query: { title_en, title_ar, id, type: CATEGORIZED_PROD_TYPES.SYMPTOM } })
        },
    },
    watch: {
        '$route.query': {
            handler(newQuery) {
                const search = newQuery.search;
                if (typeof search === 'string') {
                    this.search = newQuery.search;
                }
                this.getSymptoms();
            },
            deep: true,
            immediate: true
        }
    },
    computed: {
        ...mapGetters("user", ['getLoading']),
    }
}
</script>
<style lang="scss" scoped>
.symtpoms-listing-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;

    .symtpoms-listing-header {
        width: 100%;
        height: 70px;
        display: flex;
        align-items: center;
        background: var(--theme-default);
        border-radius: 10px;
        padding: 0 2em;

        .heading span {
            color: white;
            font-size: 20px;
            font-weight: 400;
        }
    }
}

.symptoms-section {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 2em;


    .data-not-found {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 70vh;

        @media screen and (max-width: 920px) {
            height: 50vh;
        }
    }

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

    .symptoms-wrapper {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 1em;

        @media screen and (max-width:400px) {
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));

        }

        .particular-symptom {
            border: 2px solid var(--theme-default);
            border-radius: 15px;
            height: 60px;
            padding: 0 1em;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: pointer;

            .symptom-title {
                span {
                    color: var(--theme-default);
                    text-transform: uppercase;
                    font-size: 16px;
                    font-weight: 400;
                }
            }

            .arrow-icon {
                padding-bottom: .5em;

                img {
                    rotate: 270deg;
                }
            }
        }
    }
}
</style>