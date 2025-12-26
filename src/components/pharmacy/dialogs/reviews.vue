<template>
    <div class="assign-rider-main">
        <div class="main-wrapper">
            <div class="dialog" ref="close">
                <div class="customer-reviews" :class="{ 'overflow-y': reviews.length > 3 }">
                    <div class="header">
                        <div class="reviews-header">
                            <h2 class="reviews-title">
                                {{ $t("customerReview") }} ({{ product.PRODUCT_TOTAL_RATINGS }})
                            </h2>

                            <div class="reviews-rating">
                                <star-rating :rating="product.PRODUCT_AVG_RATING" :read-only="true" :increment="0.5"
                                    :star-size="20" :show-rating="false" active-color="#55b047" />
                                <span class="rating-number">{{ product.PRODUCT_AVG_RATING }}</span>
                                <span class="rating-count">({{ product.PRODUCT_TOTAL_RATINGS }})</span>
                            </div>

                        </div>
                        <div class="close-icon cp" @click="onClose()">
                            <img src="../../../assets/images/header/white-cross.svg" class="close-img" alt="">
                        </div>
                    </div>



                    <div class="reviews-list">
                        <div v-for="(review, index) of reviews" :key="index" class="review-item">
                            <div class="review-avatar">
                                {{ getLangSpecifiedString(review.user.avatar.en, review.user.avatar.ar) }}
                            </div>
                            <div class="review-content">
                                <div class="review-header">
                                    <h3 class="review-author">{{ getLangSpecifiedString(review.user.name_en,
                                        review.user.name_ar) }}</h3>
                                    <span class="review-date">{{ review.TIME_AGO }}</span>
                                </div>
                                <div class="review-stars">
                                    <star-rating :rating="product.PRODUCT_AVG_RATING" :read-only="true" :increment="0.5"
                                        :star-size="20" :show-rating="false" active-color="#55b047" />
                                </div>
                                <p class="review-text">{{ review.REVIEW }}</p>
                            </div>
                        </div>
                        <div class="show-more-btn" v-if="displayShowMoreBtn() && !isLoading" @click="getProductReviews">
                            <button>{{ $t('showMore') }}</button>
                        </div>
                        <div class="loader-section" v-else-if="isLoading">
                            <div class="loader"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import StarRating from 'vue-star-rating'
import { EPharmacyService } from '../../../services';
export default {
    components: {
        StarRating
    },
    props: {
        product: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            isLoading: false,
            reviews: [],
            currentPage: 0,
            totalPages: 1,
        };
    },
    methods: {
        onClose(data = null) {
            this.$emit("onClose", data);
        },
        getProductReviews() {
            this.currentPage++;
            const query = `?page=${this.currentPage}&perPage=${15}`;
            EPharmacyService.getProductReviews(this.product.PRODUCT_ID, query).then((resp) => {
                const { status = false, data = {} } = resp.data || {};
                if (status) {
                    this.totalPages = data.totalPages;
                    data.items.forEach((review) => {
                        const userName = this.getUserFullName(review.user);
                        review.user.name_en = userName.en;
                        review.user.name_ar = userName.ar;
                        review.user.avatar = this.getUserAvatar(review.user);
                        review.TIME_AGO = this.getTimeAgo(review.CREATED_AT);
                        this.reviews.push(review);
                    })
                }
            })
        },
        displayShowMoreBtn(){
            return this.totalPages > this.currentPage;
        }
    },
    mounted() {
        this.getProductReviews();
    }
};
</script>

<style scoped lang="scss">
.assign-rider-main {
    width: 100%;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    padding: 0 1em;
    background: rgba(0, 0, 0, 0.3);

    @media screen and (max-width: 490px) {
        width: 100%;
    }

    // to fix the date field calender in default browser
    input[type="date"]::-webkit-calendar-picker-indicator {
        display: block !important;
    }

    .show-more-btn{
        width: 100%;
        display: flex;
        justify-content: center;
        padding-top: 1rem;

        button{
            width: 120px;
            height: 40px;
            border-radius: 4px;
            color: #6ab654;
            border: 1px solid #6ab654;
            outline: none;
            background: transparent;
        }
    }

    .loader-section {
        width: 100%;
        display: flex;
        justify-content: center;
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

    .main-wrapper {
        width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;

        .dialog {
            width: 900px;
            max-height: 70vh;
            background: white;
            display: flex;
            flex-direction: column;
            gap: 2em;
            border-radius: 24px;
            background: white;


            .close-img {
                filter: brightness(0) saturate(100%) invert(40%);
            }

            // this is for product reviews section 
            .customer-reviews {
                padding: 1.2rem;
                max-height: 700px;

                &.overflow-y {
                    overflow-y: auto;
                }

                .header {
                    display: flex;
                    justify-content: space-between;
                    gap: 1rem;
                }

                .reviews-header {
                    margin-bottom: 1.2rem;

                    .reviews-title {
                        font-size: 24px;
                        font-weight: 500;
                        color: #56B654;
                        margin: 0 0 15px 0;

                        @media(max-width: 500px) {
                            font-size: 15px;
                            margin: 0px;
                        }

                        .reviews-count {
                            font-weight: 400;
                        }
                    }

                    .reviews-rating {
                        display: flex;
                        align-items: center;
                        gap: 8px;

                        .rating-number {
                            font-size: 1rem;
                            font-weight: 600;
                            color: #333;
                            margin-left: 4px;
                            margin-bottom: 5px;
                        }

                        .rating-count {
                            font-size: 14px;
                            color: #666;
                        }
                    }
                }

                .reviews-list {
                    display: flex;
                    flex-direction: column;
                    gap: 1em;
                    margin-bottom: 1.5rem;

                    .review-item {
                        display: flex;
                        padding: 1rem;
                        gap: 1rem;
                        padding-bottom: 24px;
                        border-bottom: 1px solid #f0f0f0;
                        border-radius: 14px;
                        box-shadow: 0px 4px 6px -1px #0000001A;

                        .review-avatar {
                            width: 48px;
                            height: 48px;
                            border-radius: 50%;
                            background-color: #7cb342;
                            color: white;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-size: 18px;
                            font-weight: 600;
                            flex-shrink: 0;

                            @media(max-width: 500px) {
                                font-size: 13px;
                                margin: 0px;
                                width: 35px;
                                height: 35px;
                            }

                        }

                        .review-content {
                            flex: 1;

                            .review-header {
                                display: flex;
                                justify-content: space-between;
                                align-items: center;
                                margin-bottom: 8px;

                                .review-author {
                                    font-size: 1rem;
                                    font-weight: 600;
                                    color: #333;
                                    margin: 0;

                                    @media(max-width: 500px) {
                                        font-size: 13px;
                                        margin: 0px;
                                    }

                                }

                                .review-date {
                                    font-size: 13px;
                                    color: #999;
                                }
                            }

                            .review-stars {
                                display: flex;
                                gap: 2px;
                                margin-bottom: 10px;

                                .star {
                                    font-size: 1rem;
                                    color: #e0e0e0;

                                    &.filled {
                                        color: #7cb342;
                                    }
                                }
                            }

                            .review-text {
                                font-size: 14px;
                                line-height: 1.6;
                                color: #555;
                                margin: 0;
                            }
                        }
                    }
                }

                .view-all-btn {
                    display: block;
                    margin: 0 auto;
                    padding: 10px 40px;
                    background-color: transparent;
                    border: none;
                    color: #7cb342;
                    font-size: 15px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.3s ease;

                    &:hover {
                        text-decoration: underline;
                    }
                }
            }


            //   .header-section {
            //     width: 100%;
            //     height: 45px;
            //     display: flex;
            //     justify-content: space-between;
            //     align-items: center;
            //     background: #6ab654;
            //     border-radius: 20px;
            //     // border-start-start-radius: 20px;
            //     // border-start-end-radius: 20px;
            //     padding: 0 1.5em;

            //     .heading {
            //       font-size: 18px;
            //       font-weight: 700;
            //       color: white;
            //       img{
            //         padding-inline: 3px;
            //       }
            //     }
            //   }
        }
    }
}
</style>
