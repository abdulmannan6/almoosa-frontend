<template>
    <div class="assign-rider-main">
        <div class="main-wrapper">
            <div class="dialog" ref="close">
                <div class="customer-reviews" :class="{'overflow-y': reviews.length > 3 }">
                    <div class="header">
                        <div class="reviews-header">
                            <h2 class="reviews-title">
                                {{ $t("customerReview") }}(20)
                            </h2>

                            <div class="reviews-rating">
                                <star-rating :rating="averageRating" :read-only="true" :increment="0.5" :star-size="20"
                                    :show-rating="false" active-color="#55b047" />
                                      <span class="rating-number">4.3</span>
                               <span class="rating-count">(6)</span>
                            </div>
                           
                        </div>
                        <div class="close-icon cp" @click="onClose()">
                            <img src="../../../assets/images/header/white-cross.svg" class="close-img" alt="">
                        </div>
                    </div>



                    <div class="reviews-list">
                        <div v-for="review in reviews" :key="review.id" class="review-item">
                            <div class="review-avatar">
                                {{ review.initials }}
                            </div>
                            <div class="review-content">
                                <div class="review-header">
                                    <h3 class="review-author">{{ review.author }}</h3>
                                    <span class="review-date">{{ review.date }}</span>
                                </div>
                                <div class="review-stars">
                                    <span v-for="i in 1" :key="i" class="star" :class="{ filled: i <= review.rating }">
                                        <star-rating :rating="averageRating" :read-only="true" :increment="0.5"
                                            :star-size="20" :show-rating="false" active-color="#55b047" />
                                    </span>
                                </div>
                                <p class="review-text">{{ review.text }}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import StarRating from 'vue-star-rating'
export default {
    components: {
        StarRating
    },
    props: {
        review: Array
    },
    data() {
        return {
            isLoading: false,
            averageRating: 4.3,
            totalRatings: 6,
            reviews: [
                {
                    id: 1,
                    author: 'Ahmed Mohammed',
                    initials: 'A',
                    rating: 5,
                    date: '2 months ago',
                    text: 'Excellent blood pressure monitor! Very accurate readings and easy to use. The wide cuff fits perfectly and the display is clear and easy to read.'
                },
                {
                    id: 2,
                    author: 'Sarah Ali',
                    initials: 'S',
                    rating: 4,
                    date: '3 months ago',
                    text: 'Good quality device. Works well and gives consistent readings. The only issue is that the instruction manual could be more detailed.'
                },
                    
            ],
        };
    },
    methods: {
        onClose(data = null) {
            this.$emit("onClose", data);
        },
    },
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
                padding: 20px;
                max-height: 700px;
                &.overflow-y {
                    overflow-y: auto;
                }   
                .header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 1rem;
                }

                .reviews-header {
                    margin-bottom: 20px;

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

                        .stars {
                            display: flex;
                            gap: 2px;

                            .star {
                                font-size: 20px;
                                color: #e0e0e0;

                                &.filled {
                                    color: #7cb342;
                                }

                                &.half {
                                    background: linear-gradient(90deg, #7cb342 50%, #e0e0e0 50%);
                                    -webkit-background-clip: text;
                                    -webkit-text-fill-color: transparent;
                                    background-clip: text;
                                }
                            }
                        }

                        .rating-number {
                            font-size: 16px;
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
                    gap: 24px;
                    margin-bottom: 30px;

                    .review-item {
                        display: flex;
                        padding: 16px;
                        gap: 16px;
                        padding-bottom: 24px;
                        border-bottom: 1px solid #f0f0f0;
                        border-radius: 14px;
                         box-shadow: 0px 2px 4px -2px #0000001A;
                         box-shadow: 0px 4px 6px -1px #0000001A;

                        &:last-child {
                            border-bottom: none;
                            padding-bottom: 0;
                        }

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
                            height:35px;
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
                                    font-size: 16px;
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
                                    font-size: 16px;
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
