<template>
    <div class="my-profile-main">
        <div class="left-section">
            <div class="heading">
                <span>{{ $t('profile.profile') }}</span>
            </div>
            <div class="tabs-section">
                <div class="tabs-wrapper">
                    <div class="particular-tab" v-for="tab of tabs" @click="handleChangeTab(tab.title)"
                        :class="{ active: tab.title == activeTab }">
                        <div class="tab-title">
                            <span>{{ $t(tab.title) }}</span>
                        </div>
                        <div class="arrow-icon">
                            <img src="../../assets/images/pharmacy/dark-blue-right-arrow.svg" alt=""
                                v-if="tab.title != activeTab">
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

                <div class="action-buttons w400">

                    <!-- Update my account button -->
                    <div class="update-btn" v-if="activeTab == 'my-account'">
                        <button>{{ $t('update') }}</button>
                    </div>

                    <!-- Add new address button -->
                    <div class="update-btn small" v-if="activeTab == 'addresses' && !addAddressMode">
                        <button @click="toggleAddAddressMode()">{{ $t('add-new') }}</button>
                    </div>

                    <!-- Submit or cancel new address -->
                    <div class="update-btn small green" v-if="addAddressMode">
                        <button @click="toggleAddAddressMode()">{{ $t('save') }}</button>
                    </div>
                    <div class="update-btn small gray" v-if="addAddressMode">
                        <button @click="toggleAddAddressMode()">{{ $t('cancel') }}</button>
                    </div>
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
            <div class="my-orders-section" v-else-if="activeTab == 'my-orders'">
                <div class="my-orders-tabs">
                    <div class="tabs-wrapper">
                        <div class="particular-tab" v-for="orderTab of orderTabs"
                            :class="{ active: orderTab.title == activeOrderTab }"
                            @click="changeOrderTab(orderTab.title)">
                            <div class="tab-title">
                                <span>{{ $t(orderTab.title) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="orders-wrapper">
                    <div class="particular-order" v-for="order of orders">
                        <div class="upper-section">
                            <div class="info-part">
                                <div class="title w200">
                                    <span>{{ $t('order-id') }}</span>
                                </div>
                                <div class="info prominant">
                                    <span>{{ order.ID }}</span>
                                </div>
                            </div>
                            <div class="info-part">
                                <div class="title w200">
                                    <span>{{ $t('delivery-mode') }}</span>
                                </div>
                                <div class="info">
                                    <span>{{ order.ORDER_MODE }}</span>
                                </div>
                            </div>
                            <div class="info-part">
                                <div class="title w200">
                                    <span>{{ $t('order-status') }}</span>
                                </div>
                                <div class="info">
                                    <span>{{ order.STATUS }}</span>
                                </div>
                            </div>
                            <div class="capsule-btn" @click="goToReorder()">
                                <span class="text w200">{{ $t('reorder') }}</span>
                                <!-- <div class="reset-icon"> -->
                                <img src="../../assets/images/pharmacy/reset-green-icon.svg" alt="">
                                <!-- </div> -->
                            </div>
                            <div class="capsule-btn view" @click="goToOrderDetail(order.status)">
                                <span class="text w200">{{ $t('view') }}</span>
                            </div>
                        </div>
                        <div class="lower-section">
                            <div class="address-section">
                                <div class="address-section-left-section">
                                    <div class="location-icon">
                                        <img src="../../assets/images/pharmacy/green-location.svg" alt="">
                                    </div>
                                </div>
                                <div class="address-section-right-section">
                                    <div class="heading">
                                        <span>{{ $t('address') }}</span>
                                    </div>
                                    <div class="address w200">
                                        {{ order.ADDRESS ? order.ADDRESS : '-' }}
                                    </div>
                                </div>
                            </div>
                            <div class="order-schedule-section">
                                <div class="schedule-wrapper">
                                    <div class="particular-schedule">
                                        <div class="calendar-icon">
                                            <img src="../../assets/images/pharmacy/green-calendar.svg" alt="">
                                        </div>
                                        <div class="schedule">
                                            <div class="heading">
                                                <span>{{ $t('Order Create Date & Time: ') }}</span>
                                            </div>
                                            <div class="schedule-text w200">{{ formattedDate(order.CREATED_AT) }}</div>
                                        </div>
                                    </div>
                                    <div class="particular-schedule">
                                        <div class="calendar-icon">
                                            <img src="../../assets/images/pharmacy/green-calendar.svg" alt="">
                                        </div>
                                        <div class="schedule">
                                            <div class="heading">
                                                <span>{{ $t('Order Schedule Date & Time:') }}</span>
                                            </div>
                                            <div class="schedule-text w200">{{ formattedDate(order.ORDER_DATE) }}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="order-amount-section">
                                <div class="info-part">
                                    <div class="title w200">
                                        <span>{{ $t('paid-amount') }}</span>
                                    </div>
                                    <div class="info prominant">
                                        <span>{{ $t('SAR') }} 300.00</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="address-section" v-else-if="activeTab == 'addresses'">
                <div class="address-wrapper" v-if="!addAddressMode">
                    <div class="particular-address" v-for="address of addresses">
                        <div class="particular-address-left-part">

                            <div class="radio-btn">
                                <input type="radio" accentcolor="green">
                            </div>

                            <div class="second-left-part">
                                <div class="address-type">
                                    <span>{{ address.type }}</span>
                                </div>
                                <div class="street-address w200">
                                    <span>Flat no. 25, Building no. 12, Street no. 17 Dammam, Saudi Arabia</span>
                                </div>
                            </div>


                        </div>
                        <div class="particular-address-right-part">
                            <div class="delete-icon">
                                <img src="../../assets/images/pharmacy/delete-icon.svg" alt="">
                            </div>
                            <div class="icon">
                                <img src="../../assets/images/pharmacy/green-pencil.svg" alt="">
                            </div>
                        </div>
                    </div>
                </div>
                <div class="add-address-section" v-if="addAddressMode">
                    <div class="map-section">
                        <div class="map-container">
                            <img src="../../assets/images/pharmacy/dummy-gmap.png" alt="">
                        </div>
                    </div>

                    <div class="fields-wrapper less-gap">
                        <div class="input-field">
                            <label for="">{{ $t('address') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="'Balad, Al Al Munawarah'">
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('address-name') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="'Home 2'">
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('street') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="'Street no 2'">
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('city') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="'Al Madinah Balad'">
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('state') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="'Madinah'">
                                </div>
                            </div>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('country') }}</label>
                            <div class="field-wrap">
                                <div class="field">
                                    <input type="text" :placeholder="'Saudi Arabia'">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="change-password-section" v-else>
                <div class="fields-wrapper less-gap change-password">
                    <div class="input-field">
                        <label for="">{{ $t('old-password') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <input type="password" placeholder="******************">
                            </div>
                        </div>
                    </div>
                    <div class="input-field">
                        <label for="">{{ $t('new-password') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <input type="password" placeholder="******************">
                            </div>
                        </div>
                    </div>
                    <div class="input-field">
                        <label for="">{{ $t('confirm-password') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <input type="password" placeholder="******************">
                            </div>
                        </div>
                    </div>

                    <div class="update-btn small green">
                        <button>{{ $t('save') }}</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { EPharmacyService } from "../../services";
import moment from "moment-timezone";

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
            orders: [],
            orderTabs: [
                { title: 'active' },
                { title: 'completed' },
                { title: 'cancelled' },
                { title: 'rejected' },
            ],
            activeTab: 'my-account',
            activeOrderTab: 'active',
            addAddressMode: false,
            activeOrders: [
                { status: 'active', delivery: 'normal-delivery' },
                { status: 'active', delivery: 'normal-delivery' },
                { status: 'active', delivery: 'normal-delivery' },
                // {status: 'completed', delivery: 'normal-delivery'},
                // {status: 'completed', delivery: 'pickup'},
            ],
            completedOrders: [
                { status: 'completed', delivery: 'pickup' }
            ],
            cancelledOrders: [
                { status: 'cancelled', delivery: 'pickup' },
            ],
            rejectedOrders: [
                { status: 'rejected', delivery: 'fast-delivery' }
            ],
            addresses: [
                { type: 'AL-KHOBAR Asharqia' },
                { type: 'Home' },
                { type: 'Work' },
            ]
        }
    },
    watch: {
        '$route.query': {
            handler(query) {
                const { tab = '', orderTab = '' } = query;
                if (tab) {
                    this.activeTab = tab;
                }
                if (orderTab) {
                    this.activeOrderTab = orderTab;
                }
            },
            immediate: true,
            deep: true
        }
    },
    methods: {
        handleChangeTab(tab) {
            // this.activeTab = tab;
            this.$router.push({ name: 'My Account', query: { tab, orderTab: this.activeOrderTab } });
        },
        goToReorder() {
            this.$router.push({ name: 'Add To Cart' })
        },
        getMyOrders() {
            const query = `?status=${this.activeOrderTab}`
            EPharmacyService.getMyOrders(query).then((resp) => {
                const { status } = resp.data;
                if (status) {
                    const items = resp.data.data.items;
                    this.orders = items;
                }
            })
        },
        formattedDate(originalDate) {
            const userTimezone = moment.tz.guess();
            return moment(originalDate)
                .tz(userTimezone)
                .format("DD MMM YYYY, hh:mm A");
        },
        changeOrderTab(orderTab) {
            // this.activeOrderTab = orderTab;
            this.$router.push({ name: 'My Account', query: { tab: this.activeTab, orderTab } });
        },
        toggleAddAddressMode() {
            this.addAddressMode = !this.addAddressMode;
        },
        goToOrderDetail(id) {
            this.$router.push({ name: 'Order Detail', query: { id } });
        }
    },
    mounted() {
        this.getMyOrders();
    },
    computed: {
        // orders() {
        //     switch (this.activeOrderTab) {
        //         case 'active':
        //             return this.activeOrders;
        //         case 'completed':
        //             return this.completedOrders;
        //         case 'cancelled':
        //             return this.cancelledOrders;
        //         default:
        //             return this.rejectedOrders;
        //     }
        // }
    }
}
</script>

<style lang="scss" scoped>
.my-profile-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    gap: 2em;

    @media screen and (max-width:1100px) {
        flex-direction: column;

    }

    @media screen and (max-width:575.98px) {
        padding-bottom: 3rem;
    }

    .left-section {
        width: 30%;
        display: flex;
        flex-direction: column;
        gap: 1.5em;

        @media screen and (max-width:1100px) {
            width: 100%;

        }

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

                    .arrow-icon {
                        img {
                            &:dir(rtl) {
                                rotate: 180deg;
                            }
                        }
                    }

                    &.active {
                        background: var(--theme-default);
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

    .right-section {
        width: 70%;
        display: flex;
        flex-direction: column;
        gap: 3.5em;

        @media screen and (max-width:1100px) {
            width: 100%;
        }

        .section-header {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;

            @media screen and (max-width:500px) {
                flex-direction: column;
                gap: 10px;
                align-items: start;

            }

            .heading {
                font-size: 20px;
                font-weight: 400;
                color: #1E445C;
            }

            .action-buttons {
                display: flex;
                gap: 1em;

                @media screen and (max-width:350px) {
                    width: 100%;

                }
            }
        }

        .update-btn {
            @media screen and (max-width:350px) {
                width: 100%;
            }

            button {
                width: 160px;
                height: 56px;
                font-size: 16px;
                font-weight: 400;
                color: white;
                border-radius: 9px;
                background: #1E445C;
                border: none;
                outline: none;

                @media screen and (max-width:350px) {
                    width: 100%;
                }
            }

            &.small {
                button {
                    height: 40px;
                }
            }

            &.green {
                button {
                    background: var(--theme-default);
                }
            }

            &.gray {
                button {
                    background: none;
                    color: #808D9E;
                    border: 1px solid #E2E8F0;
                }
            }
        }

        .fields-wrapper {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(calc(50% - 1em), 1fr));
            gap: 3em 2em;

            @media screen and (max-width:800px) {
                gap: 1em 1em;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));

            }

            &.less-gap {
                gap: .8em 2em;

                .input-field {
                    gap: .5em;
                }
            }

            &.change-password {
                display: flex;
                flex-direction: column;
                gap: 1em;

                .input-field {
                    width: 440px;

                    @media screen and (max-width:1100px) {
                        width: 100%;

                    }
                }
            }

            .input-field {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1.5em;

                label {
                    color: #1E445C;
                    font-size: 14px;
                    font-weight: 400;
                }

                .field-wrap {
                    width: 100%;
                    display: flex;
                    flex-direction: column;

                    .field {
                        width: 100%;
                        height: 45px;
                        border: 1px solid #E2E8F0;
                        border-radius: 8px;
                        padding: .1em 1em;

                        input {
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

        .profile-section {
            width: 100%;
        }

        .my-orders-section {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 1.5em;

            @media screen and (max-width:600px) {
                width: 100%;
            }

            .my-orders-tabs {
                width: 100%;

                .tabs-wrapper {
                    width: 100%;
                    display: flex;

                    .particular-tab {
                        width: 110px;
                        display: flex;
                        justify-content: center;
                        cursor: pointer;
                        border-bottom: 3px solid #E2E8F0;

                        .tab-title {
                            font-size: 16px;
                            font-weight: 400;
                            color: #808D9E;
                            padding-bottom: 1em;
                        }

                        &.active {
                            border-bottom: 3px solid var(--theme-default);

                            .tab-title {
                                color: var(--theme-default);
                            }
                        }
                    }
                }
            }

            .orders-wrapper {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .particular-order {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;
                    padding: 1em;
                    border-radius: 12px;
                    border: 1px solid #E2E8F0;

                    @media screen and (max-width:600px) {
                        flex-direction: column;
                    }

                    .info-part {
                        text-transform: capitalize;
                        .title {
                            font-size: 10px;
                            font-weight: 400;
                            color: #4C4C4C;
                        }

                        .info {
                            color: var(--theme-default);
                            ;
                            font-size: 10px;
                            font-weight: 400;

                            &.prominant {
                                color: #1E445C;
                                font-size: 12px;
                            }
                        }
                    }

                    .upper-section {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;

                        @media screen and (max-width:600px) {
                            flex-direction: column;
                            width: 100%;
                            gap: 10px;
                        }

                        .capsule-btn {
                            padding: 0 1em;
                            height: 24px;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            gap: .5em;
                            border: 1px solid var(--theme-default);
                            border-radius: 200px;
                            cursor: pointer;

                            @media screen and (max-width:600px) {
                                width: 100%;
                                gap: 10px;
                            }


                            &.view {
                                padding: 0 2em;
                            }

                            .text {
                                color: #1E445C;
                                font-size: 10px;
                                font-weight: 400;
                            }
                        }
                    }

                    .lower-section {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        gap: 15px;

                        @media screen and (max-width:600px) {
                            flex-direction: column;
                            width: 100%;
                        }

                        .address-section {
                            width: 100%;
                            display: flex;
                            gap: .8em;
                            // /* align-items: center; */
                            color: #4C4C4C;

                            @media screen and (max-width:600px) {
                                width: 100%;
                            }

                            &-right-section {
                                width: 100%;
                                display: flex;
                                flex-direction: column;

                                .heading {
                                    font-size: 12px;
                                    font-weight: 400;
                                }

                                .address {
                                    width: 100%;
                                    word-wrap: break-word;
                                }
                            }

                            &-left-section {
                                padding: 0;
                            }
                        }

                        .order-schedule-section {
                            width: 60%;

                            @media screen and (max-width:600px) {

                                width: 100%;
                            }

                            .schedule-wrapper {
                                width: 100%;
                                display: flex;
                                flex-direction: column;
                                gap: .5em;

                                .particular-schedule {
                                    font-size: 10px;
                                    font-weight: 400;
                                    color: #4C4C4C;
                                    display: flex;
                                    gap: 1em;
                                    align-items: center;

                                    .schedule {
                                        display: flex;
                                        gap: .5em;
                                    }

                                    .calendar-icon {
                                        img {
                                            width: 13.5px;
                                            height: 13.5px;
                                        }
                                    }
                                }


                            }

                        }

                        .order-amount-section {

                            width: 35%;

                            @media screen and (max-width:600px) {

                                width: 100%;
                            }

                            .info-part {
                                // display: flex;
                                // gap: 10px;
                                // flex-direction: row
                                display: flex;
                                gap: 10px;
                                justify-content: end;
                                -webkit-box-orient: horizontal;
                                -webkit-box-direction: normal;
                                -ms-flex-direction: row;
                                flex-direction: column;
                                align-items: end;
                                text-transform: capitalize;
                            }

                        }
                    }
                }
            }
        }

        .address-section {
            width: 100%;

            .address-wrapper {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1.5em;

                .particular-address {
                    width: 100%;
                    display: flex;
                    justify-content: space-between;
                    align-items: start;

                    @media screen and (max-width:510px) {
                        gap: 10px;
                    }

                    &-left-part {
                        display: flex;
                        align-items: start;
                        gap: 2em;
                        color: #1E445C;
                        font-weight: 400;

                        @media screen and (max-width:510px) {
                            gap: .4em;
                        }

                        .radio-btn {
                            padding-top: 9px;
                            cursor: pointer;

                            input {
                                cursor: pointer;
                                width: 20px;
                                height: 20px;
                                accent-color: green;

                            }
                        }

                        .address-type {
                            font-size: 16px;

                            @media screen and (max-width:510px) {
                                font-size: 14px;
                            }

                        }

                        .address {
                            font-size: 15px;
                        }
                    }

                    &-right-part {
                        display: flex;
                        gap: 1em;
                        align-items: center;

                        .delete-icon {
                            width: 19px;
                            height: 19px;

                            img {
                                width: 100%;
                                height: 100%;
                            }
                        }

                        .icon {
                            width: 19px;
                            height: 19px;

                            img {
                                width: 100%;
                                height: 100%;
                            }
                        }
                    }
                }
            }

            .add-address-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 2em;

                .map-section {
                    width: 100%;

                    .map-container {
                        width: 100%;
                        height: 380px;

                        img {
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                        }

                        canvas {
                            width: 100%;
                            height: 100%;
                        }
                    }
                }
            }
        }
    }
}
</style>