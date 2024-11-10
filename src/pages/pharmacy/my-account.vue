<template>
    <div class="my-profile-main">
        <div class="left-section">
            <div class="heading">
                <span>{{ $t('profile.profile') }}</span>
            </div>
            <div class="tabs-section">
                <div class="tabs-wrapper">
                    <div class="particular-tab" v-for="tab of tabs" @click="handleChangeTab(tab.title)" :class="{active: tab.title == activeTab}">
                        <div class="tab-title">
                            <span>{{ $t(tab.title) }}</span>
                        </div>
                        <div class="arrow-icon">
                            <img src="../../assets/images/pharmacy/dark-blue-right-arrow.svg" alt="" v-if="tab.title != activeTab">
                            <img src="../../assets/images/pharmacy/right-arrow-green-icon.svg" alt="" v-else>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="right-section">
            <div class="section-header">
                <div class="heading">
                <span>{{ $t(activeTab) }}</span>
            </div>
            <div class="update-btn" v-if="activeTab == 'my-account'">
                <button>{{ $t('update') }}</button>
            </div>
            </div>

            <div class="profile-section" v-if="activeTab == 'my-account'">
                <div class="fields-wrapper">
                    <div class="input-field">
                        <label for="">{{ $t('name') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <input type="text" :placeholder="'Abdul Rehman'">
                            </div>
                        </div>
                    </div>
                    <div class="input-field">
                        <label for="">{{ $t('national-id') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <input type="text" :placeholder="'3475634538547'">
                            </div>
                        </div>
                    </div>
                    <div class="input-field">
                        <label for="">{{ $t('email') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <input type="text" :placeholder="'abdulrahman@gmail.com'">
                            </div>
                        </div>
                    </div>
                    <div class="input-field">
                        <label for="">{{ $t('phone-no') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <input type="text" :placeholder="'+966 1472364342'">
                            </div>
                        </div>
                    </div>
                    <div class="input-field">
                        <label for="">{{ $t('gender') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <input type="text" :placeholder="'Male'">
                            </div>
                        </div>
                    </div>
                    <div class="input-field">
                        <label for="">{{ $t('age') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <input type="text" :placeholder="'18'">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="my-orders-section" v-else>
                <div class="my-orders-tabs">
                    <div class="tabs-wrapper">
                        <div class="particular-tab" v-for="orderTab of orderTabs" :class="{active: orderTab.title == activeOrderTab}" @click="changeOrderTab(orderTab.title)">
                            <div class="tab-title">
                                <span>{{ $t(orderTab.title) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="orders-wrapper">
                    <div class="particular-order">
                        <div class="upper-section">
                            <div class="info-part">
                                <div class="title w300">
                                    <span>{{ $t('order-id') }}</span>
                                </div>
                                <div class="info prominant">
                                    <span>#46568799</span>
                                </div>
                            </div>
                            <div class="info-part">
                                <div class="title w300">
                                    <span>{{ $t('delivery-mode') }}</span>
                                </div>
                                <div class="info">
                                    <span>{{ $t('fast-delivery') }}</span>
                                </div>
                            </div>
                            <div class="info-part">
                                <div class="title w300">
                                    <span>{{ $t('order-status') }}</span>
                                </div>
                                <div class="info">
                                    <span>{{ $t('active') }}</span>
                                </div>
                            </div>
                            <div class="reorder-btn">
                                <span class="text w300">{{ $t('reorder') }}</span>
                                <!-- <div class="reset-icon"> -->
                                    <img src="../../assets/images/pharmacy/reset-green-icon.svg" alt="">
                                <!-- </div> -->
                            </div>
                            <div class="reorder-btn">
                                <span class="text w300">{{ $t('view') }}</span>
                            </div>
                        </div>
                        <div class="lower-section"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
export default {
    name: 'my-account',
    data() {
        return {
            tabs: [
                { title: 'my-account' },
                { title: 'my-orders' },
                { title: 'addresses' },
                { title: 'change-password' },
            ],
            orderTabs: [
                {title: 'active'},
                {title: 'completed'},
                {title: 'cancelled'},
                {title: 'rejected'},
            ],
            activeTab: 'my-account',
            activeOrderTab: 'active'
        }
    },
    methods: {
        handleChangeTab(tab){
            this.activeTab = tab;
        },
        changeOrderTab(tab){
            this.activeOrderTab = tab;
        }
    }
}
</script>

<style lang="scss" scoped>
.my-profile-main {
    max-width: var(--standard-max-width) !important;
    width: 100% !important;
    margin: auto;
    display: flex;
    gap: 2em;

    .left-section {
        width: 30%;
        display: flex;
        flex-direction: column;
        gap: 1.5em;

        .heading {
            font-size: 20px;
            font-weight: 400;
            color: #1E445C;
        }

        .tabs-section {
            width: 100%;

            .tabs-wrapper {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .particular-tab {
                    width: 100%;
                    height: 48px;
                    padding: 0 1.5em;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border: 1px solid #E2E8F0;
                    cursor: pointer;

                    .tab-title {
                        font-size: 16px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    &.active {
                        background: #6AB654;
                        border: none;

                        .tab-title {
                            color: white;
                        }
                    }

                    /* .arrow-icon{} */
                }
            }
        }
    }

    .right-section{
        width: 70%;
        display: flex;
        flex-direction: column;
        gap: 3.5em;

        .section-header{
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            .heading{
            font-size: 20px;
            font-weight: 400;
            color: #1E445C;
        }

        .update-btn{
            button{
                width: 160px;
                height: 56px;
                font-size: 16px;
                font-weight: 400;
                color: white;
                border-radius: 9px;
                background: #1E445C;
            }
        }
        }

        .profile-section{
            width: 100%;

            .fields-wrapper{
                width: 100%;
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(calc(50% - 1em), 1fr));
                gap: 3em 2em;

                .input-field{
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5em;

                    label{
                        color: #1E445C;
                        font-size: 14px;
                        font-weight: 400;
                    }

                    .field-wrap{
                        width: 100%;
                        display: flex;
                        flex-direction: column;

                        .field{
                            width: 100%;
                            height: 45px;
                            border: 1px solid #E2E8F0;
                            border-radius: 8px;
                            padding: .1em 1em;

                            input{
                                width: 100%;
                                height: 100%;
                                color: #808D9E;
                                font-size: 14px;
                                font-weight: 400;
                                border: none;
                                outline: none;
                            }
                        }
                    }
                }
            }
        }

        .my-orders-section{
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 1.5em;

            .my-orders-tabs{
                width: 100%;
                .tabs-wrapper{
                    width: 100%;
                    display: flex;
                    .particular-tab{
                    width: 110px;
                    display: flex;
                    justify-content: center;
                    cursor: pointer;
                    border-bottom: 3px solid #E2E8F0;

                    .tab-title{
                        font-size: 16px;
                        font-weight: 400;
                        color: #808D9E;
                        padding-bottom: 1em;
                    }

                    &.active{
                        border-bottom: 3px solid #6AB654;

                        .tab-title{
                            color: #6AB654;
                        }
                    }
                }
                }
            }

            .orders-wrapper{
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .particular-order{
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;
                    padding: 1em;
                    border-radius: 12px;
                    border: 1px solid #E2E8F0;

                    .upper-section{
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;

                        .info-part{
                            .title{
                                font-size: 10px;
                                font-weight: 400;
                                color: #4C4C4C;
                            }

                            .info{
                                color: #6AB654;;
                                font-size: 10px;
                                font-weight: 400;

                                &.prominant{
                                    color: #1E445C;
                                    font-size: 12px;
                                }
                            }
                        }

                        .reorder-btn{
                            width: 78px;
                            height: 24px;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            gap: .5em;
                            border: 1px solid #6AB654;
                            border-radius: 200px;

                            .text{
                                color: #1E445C;
                                font-size: 10px;
                                font-weight: 400;
                            }
                        }
                    }
                }
            }
        }
    }
}
</style>