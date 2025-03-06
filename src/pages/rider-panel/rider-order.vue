<template>
    <div class="rider-orders-main">

        <div class="my-orders-section">
            <div class="my-orders-tabs">
                <div class="tabs-wrapper">
                    <div class="particular-tab" 
                v-for="orderTab in orderTabs" 
                :key="orderTab.title"
                :class="{ active: orderTab.title === activeTab }" 
                @click="goToOrderHistory(orderTab.title)">
                <div class="tab-title">
                    <span>{{ orderTab.title }}</span>
                </div>      
            </div>
                </div>
            </div>
        </div>
      <div class="active-order" v-if="activeTab === 'Active Order'" >
        <div class="order-id">
            <div class="upper-section">
                <div class="left">
                    <p>Order ID </p>
                    <span>46568799</span>
                </div>
            </div>

        </div>
      </div>

        <div class="profile-section"  v-if="activeTab === 'Profile'">
            <div class="fields-wrapper">
                <div class="profile">
                    <div class="profile-pic">
                        <img src="../../assets/images/pharmacy/rider-pic.svg" alt="Profile Pic">
                    </div>
                    <div class="profile-info">
                        <h2>Magida Abbas Saad</h2>
                        <h3>Magida@gmail.com</h3>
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
                <div class="input-field">
                    <label for="">{{ $t('address') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text" :placeholder="'B-II 8, Riyadh , Saudia Arabia'">
                        </div>
                    </div>
                </div>
                <div class="input-field">
                    <label for="">{{ $t('Vehical Numeber') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text" :placeholder="'LXZ 0123'">
                        </div>
                    </div>
                </div>
                <div class="input-field">
                    <label for="">{{ $t('Vehical Type') }}</label>
                    <div class="field-wrap">
                        <div class="field">
                            <input type="text" :placeholder="'car'">
                        </div>
                    </div>
                </div>
            </div>
        </div>
       
    </div>
</template>


<script>
export default {
    data() {
        return {
            activeTab: 'Active Order', 
        orderTabs: [
            { title: 'Active Order' },
            { title: 'Order History' },
            { title: 'Profile' },
        ],
        }
    },
    methods: {
        goBack() {
            this.$router.go(-1);
        },
        // goToOrderHistory(query) {
        //     console.log("this  method is working");
            
        //     if(query==='Active Order'){
        //         this.activeOrder=true;
        //         this.orderHistory=false;
        //         this.profile=false;     
        //     console.log("this  method is working on active order");

        //     }
        //     else if(query==='Order History'){
        //         this.activeOrder=false;
        //         this.orderHistory=true;
        //         this.profile=false;
        //     console.log("this  method is working in order history");
        //     }
        //     else{
        //         this.profile=true
        //     }
        // }
        goToOrderHistory(query) {
        this.activeTab = query; // Update the active tab
        console.log("Switched to:", query);
    }
    }
}
</script>
<style scoped lang="scss">
.rider-orders-main {
    padding: .5rem;

    .profile-section {
        width: 100%;
        padding: 1rem;

        .fields-wrapper {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1rem;

             .profile{
                width: 100%;
                display: flex;
                gap:10px;
                align-items: center;
                padding: 1rem;
                border: 1px solid white;
                background-color: #FFFFFF;
                border-radius: 15px;
                .profile-pic{
                   width: 67px;
                   height: 74px;
                   img{
                    width: 100%;
                    height: 100%;
                   }
                }
                .profile-info{
                    display: flex;
                    flex-direction: column;
                     gap: 10px;
                    h2{
                        font-size: 16px;
                        font-weight: 400;
                        color: #1E445C;
                        margin: 0;

                    }
                    h3{
                        font-size: 14px;
                        font-weight: 400;
                        color:#808D9E;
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
}
</style>