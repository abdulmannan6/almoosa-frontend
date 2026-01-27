<template>
    <div class="product-review-main w300">
        <div class="dialog">
            <div class="header-section">
                <div class="upper-section">
                    <div class="right-section">
                        <span class="close-icon cp" aria-hidden="true" @click="onClose()"></span>
                    </div>
                </div>
                <div class="lower-section" v-if="!isProductRatingAdded">
                    <div class="heading w500">
                        <span>{{ $t('writeAReview') }}</span>
                    </div>
                    <div class="description">
                        {{ $t('shareYourExpWithThisProd') }}
                    </div>
                </div>
                <div class="lower-section" v-else>
                    <div class="heading w500">
                        <span>{{ $t('yourReview') }}</span>
                    </div>
                    <div class="description">
                        {{ getLangSpecifiedString(product.PRODUCT_NAME_EN, product.PRODUCT_NAME_AR) }}
                    </div>
                </div>
            </div>

            <div class="content-section">
                <div class="stars-section">
                    <star-rating :star-size="30" active-color="#6AB654" :read-only="isProductRatingAdded" :increment="0.5"
                        :rating="formData.RATING" :show-rating="false" @rating-selected="onChangeRating" />
                </div>
                <div class="feedback-field">
                    <label for="write-review" v-if="!isProductRatingAdded">{{ $t('writeReview') }}</label>
                    <label for="write-review" v-else>{{ $t('review') }}</label>
                    <div class="field">
                        <textarea
                        id="write-review"
                        v-model="formData.REVIEW"
                        :placeholder="isProductRatingAdded ? '' : $t('tellUsWhatYouThinkAboutThisProduct')"
                        :disabled="isProductRatingAdded"
                    />
                    </div>
                </div>
            </div>
            <template v-if="!isProductRatingAdded">
                <div class="submit-button" v-if="!isLoading">
                    <button @click="onSubmit">{{ $t('submit') }}</button>
                </div>
                <div class="loader-section" v-else>
                    <span class="loader"></span>
                </div>
            </template>
        </div>
    </div>
</template>

<script>
import { EPharmacyService } from '../../../services';

export default {
    props: {
        product: { type: Object, default: {} }
    },
    data() {
        return {
            formData: {
                ORDER_ITEM_ID: this.product.ID,
                RATING: 0,
                REVIEW: ''
            },
            isLoading: false
        }
    },
    methods: {
        onClose(data = false) {
            this.$emit('onClose', data)
        },
        onChangeRating(rating) {
            this.formData.RATING = rating;
        },
        onSubmit() {
            this.isLoading = true;
            EPharmacyService.createProductReview(this.formData).then((resp) => {
                const { status = false } = resp.data;
                if (status) {
                    this.successToast(this.$t('reviewAddedSuccessfully'));
                    this.onClose(this.formData);
                }
            }).finally(() => this.isLoading = false)
        }
    },
    mounted(){
        if(this.isProductRatingAdded){
            for(let key in this.formData){
                this.formData[key] = this.product.PRODUCT_RATINGS[key];
            }
        }
    },
    computed: {
        isProductRatingAdded() {
            return !!this.product.PRODUCT_RATINGS;
        },
    }
}
</script>

<style lang="scss">
.product-review-main {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 1000;

    .loader-section {
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        padding-top: 1em;

        .loader {
            width: 40px;
            height: 40px;
            border: 5px solid #6ab654;
            border-bottom-color: transparent;
            border-radius: 50%;
            display: inline-block;
            box-sizing: border-box;
            animation: rotation 1s linear infinite;
        }

        @keyframes rotation {
            0% {
                transform: rotate(0deg);
            }

            100% {
                transform: rotate(360deg);
            }
        }
    }

    .dialog {
        width: 420px;
        max-height: 55vh;
        background: #fff;
        border-radius: 20px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, .15);
        display: flex;
        flex-direction: column;
        gap: 1em;
        padding: 1em 1.5rem;

        .header-section {
            width: 100%;
            display: flex;
            flex-direction: column;

            .upper-section {
                width: 100%;
                display: flex;
                justify-content: flex-end;

                .close-icon {
                    width: 15px;
                    height: 15px;
                    display: inline-block;
                    color: #99A1AF;
                    background-color: #99A1AF;
                    -webkit-mask-image: url('~@/assets/images/header/white-cross.svg');
                    mask-image: url('~@/assets/images/header/white-cross.svg');
                    -webkit-mask-repeat: no-repeat;
                    -webkit-mask-position: center;
                    -webkit-mask-size: contain;
                    mask-repeat: no-repeat;
                    mask-position: center;
                    mask-size: contain;
                }
            }

            .lower-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: .5em;

                .heading {
                    font-size: 18px;
                    font-weight: 800;
                    color: #1E445C;
                }

                .description {
                    font-size: 12px;
                    font-weight: 200;
                    color: #8E8E93;
                }
            }
        }

        .content-section {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 1rem;
            overflow: auto;

            .stars-section {
                width: 100%;
                height: 60px;
                display: flex;
                justify-content: center;
                align-items: center;
                border-top: 2px solid #E2E8F0;
                border-bottom: 2px solid #E2E8F0;
            }

            .feedback-field {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: .5rem;

                label {
                    font-size: 16px;
                    font-weight: 600;
                    color: #1E445C;
                }

                .field {
                    width: 100%;
                    height: 120px;
                    border-radius: 5px;
                    border: 1px solid #E5E5EA;
                    padding: .5em;

                    textarea {
                        width: 100%;
                        height: 100%;
                        border: none;
                        outline: none;
                        resize: none;
                    }
                }
            }
        }

        .submit-button {
            button {
                width: 100%;
                height: 46px;
                border: 0;
                border-radius: 999px;
                background: #6ab654;
                color: #fff;
                font-size: 15px;
                cursor: pointer;

                &:disabled {
                    background: gray;
                }
            }
        }
    }
}
</style>