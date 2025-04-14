<template>
    <div class="rider-orders-main">

        <div class="my-orders-section">
            <div class="my-orders-tabs">
                <div class="tabs-wrapper">
                    <div class="particular-tab" v-for="orderTab in orderTabs" :key="orderTab.title"
                        :class="{ active: orderTab.title === activeTab }" @click="goToOrderHistory(orderTab.title)">
                        <div class="tab-title">
                            <span>{{ orderTab.title }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="active-order" v-if="activeTab === 'Active Order'">
            <div class="order-id">
                <div class="upper-section">
                    <div class="left">
                        <p>Order ID</p>
                        <span>46568799</span>
                    </div>
                    <div class="right">
                        <p>Delivery Mode</p>
                        <span>Fast Delivery</span>
                    </div>
                    <div class="navigate">
                        <button>
                            Go To Navigate
                            <img src="../../assets/images/pharmacy/white-map.svg" alt="">
                        </button>
                    </div>
                </div>
                <div class="map-section">
                    <img src="../../assets/images/pharmacy/map-marker.svg" alt="">
                    <p><span>Address:</span> Mohammed bin Abdul-Aziz Street، Level 29, Olaya Towers, Tower B
                        Intersection of Olaya
                        Street &, Riyadh</p>
                </div>
                <div class="order-delivery-date">
                    <div class="left">
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>
                        </div>
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>

                        </div>
                    </div>

                    <div class="right">
                        <span>Order Amount</span>
                        <span class="price">SAR 300.00</span>
                    </div>

                </div>
                <div class="order-status">
                    <div class="status">
                        <div class="span-orange">
                            <span class="orange">Order Picked</span>
                        </div>
                    </div>
                    <div class="btn-section">
                        <button>View Details</button>
                    </div>
                </div>

            </div>
        </div>
        <div class="active-order" v-if="activeTab === 'Active Order'">
            <div class="order-id">
                <div class="upper-section">
                    <div class="left">
                        <p>Order ID</p>
                        <span>46568799</span>
                    </div>
                    <div class="right">
                        <p>Delivery Mode</p>
                        <span>Fast Delivery</span>
                    </div>
                    <div class="navigate">
                        <button>
                            Go To Navigate
                            <img src="../../assets/images/pharmacy/white-map.svg" alt="">
                        </button>
                    </div>
                </div>
                <div class="map-section">
                    <img src="../../assets/images/pharmacy/map-marker.svg" alt="">
                    <p><span>Address:</span> Mohammed bin Abdul-Aziz Street، Level 29, Olaya Towers, Tower B
                        Intersection of Olaya
                        Street &, Riyadh</p>
                </div>
                <div class="order-delivery-date">
                    <div class="left">
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>
                        </div>
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>

                        </div>
                    </div>

                    <div class="right">
                        <span>Order Amount</span>
                        <span class="price">SAR 300.00</span>
                    </div>

                </div>
                <div class="order-status">
                    <div class="status">
                        <div class="span-orange">
                            <span class="orange">Order Picked</span>
                        </div>
                    </div>
                    <div class="btn-section">
                        <button>View Details</button>
                    </div>
                </div>

            </div>
        </div>


        <div class="active-order" v-if="activeTab === 'Order History'">
            <div class="order-id">
                <div class="upper-section">
                    <div class="left">
                        <p>Order ID</p>
                        <span>46568799</span>
                    </div>
                    <div class="right">
                        <p>Delivery Mode</p>
                        <span>Fast Delivery</span>
                    </div>
                </div>
                <div class="map-section">
                    <img src="../../assets/images/pharmacy/map-marker.svg" alt="">
                    <p><span>Address:</span> Mohammed bin Abdul-Aziz Street، Level 29, Olaya Towers, Tower B
                        Intersection of Olaya
                        Street &, Riyadh</p>
                </div>
                <div class="order-delivery-date">
                    <div class="left">
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>
                        </div>
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>

                        </div>
                    </div>

                    <div class="right">
                        <span>Order Amount</span>
                        <span class="price">SAR 300.00</span>
                    </div>

                </div>
                <div class="order-status">
                    <div class="status">
                        <div class="span">
                            <span>Delivered</span>
                        </div>
                    </div>
                    <div class="btn-section">
                        <button>View Details</button>
                    </div>
                </div>

            </div>
        </div>
        <div class="active-order" v-if="activeTab === 'Order History'">
            <div class="order-id">
                <div class="upper-section">
                    <div class="left">
                        <p>Order ID</p>
                        <span>46568799</span>
                    </div>
                    <div class="right">
                        <p>Delivery Mode</p>
                        <span>Fast Delivery</span>
                    </div>
                </div>
                <div class="map-section">
                    <img src="../../assets/images/pharmacy/map-marker.svg" alt="">
                    <p><span>Address:</span> Mohammed bin Abdul-Aziz Street، Level 29, Olaya Towers, Tower B
                        Intersection of Olaya
                        Street &, Riyadh</p>
                </div>
                <div class="order-delivery-date">
                    <div class="left">
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>
                        </div>
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>

                        </div>
                    </div>

                    <div class="right">
                        <span>Order Amount</span>
                        <span class="price">SAR 300.00</span>
                    </div>

                </div>
                <div class="order-status">
                    <div class="status">
                        <div class="span">
                            <span>Delivered</span>
                        </div>
                    </div>
                    <div class="btn-section">
                        <button>View Details</button>
                    </div>
                </div>

            </div>
        </div>
        <div class="active-order" v-if="activeTab === 'Order History'">
            <div class="order-id">
                <div class="upper-section">
                    <div class="left">
                        <p>Order ID</p>
                        <span>46568799</span>
                    </div>
                    <div class="right">
                        <p>Delivery Mode</p>
                        <span>Fast Delivery</span>
                    </div>
                </div>
                <div class="map-section">
                    <img src="../../assets/images/pharmacy/map-marker.svg" alt="">
                    <p><span>Address:</span> Mohammed bin Abdul-Aziz Street، Level 29, Olaya Towers, Tower B
                        Intersection of Olaya
                        Street &, Riyadh</p>
                </div>
                <div class="order-delivery-date">
                    <div class="left">
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>
                        </div>
                        <div class="date">
                            <img src="../../assets/images/pharmacy/green-clock.svg" alt="">
                            <span>Order Pickup Date & Time: </span>
                            <p>22 jun 2024, 01:30 PM</p>

                        </div>
                    </div>

                    <div class="right">
                        <span>Order Amount</span>
                        <span class="price">SAR 300.00</span>
                    </div>

                </div>
                <div class="order-status">
                    <div class="status">
                        <div class="span">
                            <span>Delivered</span>
                        </div>
                    </div>
                    <div class="btn-section">
                        <button>View Details</button>
                    </div>
                </div>

            </div>
        </div>

        <div class="profile-section" v-if="activeTab === 'Profile'">


            <!-- <div class="fields-wrapper">
  <div class="profile">
    <div class="profile-pic">
      <img src="../../assets/images/pharmacy/rider-pic.svg" alt="Profile Pic">
    </div>
    <div class="profile-info">
      <h2>{{ rider.name }}</h2>
      <h3>{{ rider.email }}</h3>
    </div>
  </div>

  <div class="input-field">
    <label>National ID</label>
    <input type="text" v-model="rider.national_id" />
  </div>

  <div class="input-field">
    <label>Phone No</label>
    <input type="text" v-model="rider.phone" />
  </div>

  <div class="input-field">
    <label>Gender</label>
    <input type="text" v-model="rider.gender" />
  </div>

  <div class="input-field">
    <label>Age</label>
    <input type="text" v-model="rider.age" />
  </div>

  <div class="input-field">
    <label>Address</label>
    <input type="text" v-model="rider.address" />
  </div>

  <div class="input-field">
    <label>{{ $t('Vehical Numeber') }}</label>
    <input type="text" v-model="rider.vehicle_number" />
  </div>

  <div class="input-field">
    <label>{{ $t('Vehical Type') }}</label>
    <input type="text" v-model="rider.vehicle_type" />
  </div>
</div> -->


            <div class="fields-wrapper">
                <div class="profile">
                    <div class="profile-pic">
                        <img src="../../assets/images/pharmacy/rider-pic.svg" alt="Profile Pic">
                    </div>
                    <div class="profile-info">
                        <h2>{{ rider.name }}</h2>
                        <!-- <h2>Magida Abbas Saad</h2> -->
                        <h3>{{ rider.email }}</h3>
                        <!-- <h3>Magida@gmail.com</h3> -->
                    </div>
                </div>
                <div class="input-field">
                    <label for="">{{ $t('national-id') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text" v-model="rider.national_id" :placeholder="'8976787422'">
                        </div>
                    </div>
                </div>
                <div class="input-field">
                    <label for="">{{ $t('phone-no') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text" v-model="rider.phone" :placeholder="'+966 1472364342'">
                        </div>
                    </div>
                </div>

                <div class="input-field">
                    <label for="">{{ $t('gender') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text" v-model="rider.gender" :placeholder="'Male'">
                        </div>
                    </div>
                </div>
                <!-- <div class="input-field">
                    <label for="">{{ $t('age') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text" v-model="rider.phone" :placeholder="'18'">
                        </div>
                    </div>
                </div> -->
                <div class="input-field">
                    <label for="">{{ $t('address') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text"  v-model="rider.address" :placeholder="'B-II 8, Riyadh , Saudia Arabia'">
                        </div>
                    </div>
                </div>
                <div class="input-field">
                    <label for="">{{ $t('vehicalNumeber') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text" v-model="rider.vehicle_number" :placeholder="'LXZ 0123'">
                        </div>
                    </div>
                </div>
                <div class="input-field">
                    <label for="">{{ $t('vehicalType') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text" v-model="rider.vehicle_type" :placeholder="'car'">
                        </div>
                    </div>
                </div>
            </div>
        </div>

    </div>
</template>


<script>
import { EPharmacyService } from '../../services';

export default {
    data() {
        return {
            riderid:null,
            rider: {}, 
            activeTab: 'Active Order',
            orderTabs: [
                { title: 'Active Order' },
                { title: 'Order History' },
                { title: 'Profile' },
            ],
        }
    },
    methods: {
        getRiderById(){
            const id=this.riderid
            EPharmacyService.getRiderById(id).then((res) => {
      const data = res.data.data;
      this.rider = {
        name: data.first_name,
        email: data.email_address,
        national_id: data.id,
        phone: data.phone_number,
        gender: data.gender,
        age: data.dob, // or calculate from DOB if needed
        address: data.location,
        vehicle_number: data.card_id,
        vehicle_type: data.photo_id,
      };
      console.log("this is rider detail",this.rider)
    });
        },
   
        goBack() {
            this.$router.go(-1);
        },
        goToOrderHistory(query) {
            this.activeTab = query; // Update the active tab
            console.log("Switched to:", query);
        }
    },
    mounted() {
        this.riderid=this.$route.query.id
        this.getRiderById()
  console.log("Query ID:", this.$route.query.id);
}
}
</script>
<style scoped lang="scss">
.rider-orders-main {
    padding: .5rem;
    background-color: #d3d3d340;

    .profile-section {
        width: 100%;
        padding: 1rem;

        .fields-wrapper {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1rem;

            .profile {
                width: 100%;
                display: flex;
                gap: 10px;
                align-items: center;
                padding: 1rem;
                border: 1px solid white;
                background-color: #FFFFFF;
                border-radius: 15px;

                .profile-pic {
                    width: 67px;
                    height: 74px;

                    img {
                        width: 100%;
                        height: 100%;
                    }
                }

                .profile-info {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;

                    h2 {
                        font-size: 16px;
                        font-weight: 400;
                        color: #1E445C;
                        margin: 0;

                    }

                    h3 {
                        font-size: 14px;
                        font-weight: 400;
                        color: #808D9E;
                        margin: 0;
                    }

                }
            }

            .input-field {
                width: 100%;
                display: flex;
                -webkit-box-orient: vertical;
                -webkit-box-direction: normal;
                -ms-flex-direction: column;
                flex-direction: column;
                gap: .5em;

                .field-wrap {
                    width: 100%;
                    display: flex;
                    -webkit-box-orient: vertical;
                    -webkit-box-direction: normal;
                    -ms-flex-direction: column;
                    flex-direction: column;

                    .field {
                        width: 100%;
                        height: 45px;
                        border: 1px solid #E2E8F0;
                        border-radius: 8px;
                        padding: .1em 1em;
                        background-color: #FFFFFF;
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

                    label {
                        color: #1E445C;
                        font-size: 14px;
                        font-weight: 400;
                    }
                }
            }

        }
    }

    .my-orders-tabs {
        width: 100%;

        .tabs-wrapper {
            width: 100%;
            display: flex;
            justify-content: space-between;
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

    .active-order {
        padding: 1rem;
        background: white;
        margin-block: 1rem;
        border-radius: 8px;

        .order-id {
            border-radius: 8px;

            .upper-section {
                display: flex;
                -webkit-box-align: center;
                -ms-flex-align: center;
                align-items: center;
                gap: 10px;
                justify-content: space-between;
                border-bottom: 1px solid lightgray !important;
                padding-bottom: 1rem;

                .left {
                    p {
                        font-size: 10px;
                        margin: 0px;
                    }

                    span {
                        font-size: 12px;
                        font-weight: 600;
                        color: #1E445C;
                        margin: 0px
                    }
                }

                .right {
                    p {
                        font-size: 10px;
                        margin: 0px;
                        color: #4C4C4C;
                    }

                    span {
                        font-size: 11px;
                        font-weight: 400;
                        color: #6AB654;
                    }
                }
                .navigate{
                    button{
                    display: flex;
                    align-items: center;
                    gap:5px;
                    cursor: pointer;
                    background-color: #6AB654;
                    color: #FFFFFF;
                    border: none;
                    outline: none;
                    border-radius: 27px;
                    height: 30px;
                    width: 130px;
                    }
                }
            }

            .map-section {
                display: flex;
                align-items: center;
                gap: 1rem;
                font-size: 10px;
                padding-block: 15px;
                border-bottom: 1px solid lightgray;

                img {
                    width: 18px;
                    height: 18px;
                }

                p {
                    font-size: 10px;
                    font-weight: 400;
                    margin: 0px;

                    span {
                        color: #4C4C4C;
                        font-weight: 400;
                        font-size: 11px;
                    }
                }

            }

            .order-delivery-date {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                padding-block: 15px;
                border-bottom: 1px solid lightgray;

                .left {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;

                    .date {
                        display: flex;
                        align-items: center;
                        gap: 5px;

                        img{
                            width: 13px;
                            height: 13px;
                        }

                        span {
                            font-size: 11px;
                            font-weight: 400;
                        }

                        p {
                            font-size: 10px;
                            margin: 0px;
                        }
                    }
                }

                .right {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;

                    span {
                        font-size: 10px;
                        font-weight: 400;
                        // margin: 0px;

                    }

                    .price {
                        font-size: 12px;
                        color: #1E445C;
                        font-weight: 400;

                    }
                }
            }

            .order-status {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding-block: 15px;
                gap:10px;

                .status {
                    width: 200px;
                    border: 1px solid lightgray;
                    padding: 6px;
                    border-radius: 27px;

                    .span {
                        background-color: #add8e652;
                        padding-inline: 8px;
                        border-radius: 24px;
                        width: 80px;

                        span {
                            font-size: 14px;
                            font-weight: 400;
                            color: green;

                        }
                    }
                }
                .status {
                    width: 200px;
                    border: 1px solid lightgray;
                    padding: 6px;
                    border-radius: 27px;

                    .span {
                        background-color: #add8e652;
                        padding-inline: 8px;
                        border-radius: 24px;
                        width: 80px;

                        span {
                            font-size: 14px;
                            font-weight: 400;
                            color: green;
                        }
                    }
                    .span-orange {
                        background-color: #FF6B021A;
                        padding-inline: 8px;
                        border-radius: 24px;
                        width: 120px;
                        .orange{
                            color: #FFA500;
                            width: 120px;     
                        }
                    }
                }
                .btn-section {
                    button {
                        border: none;
                        border-radius: 27px;
                        background: #6AB654;
                        width: 122px;
                        color: white;
                        height: 30px;
                    }
                }
            }
        }
    }
}
</style>