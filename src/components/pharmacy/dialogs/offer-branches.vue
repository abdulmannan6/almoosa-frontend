<template>
    <div class="offer-branches-listing">
        <div class="dialog">
            <div class="header-section">
                <div class="left-section">
                    <div class="heading">
                        <span>{{ $t('branchesList') }}</span>
                    </div>
                    <div class="description">
                        {{ $t('productAvailabilityDifferWarning') }}
                    </div>
                </div>
                <div class="right-section">
                    <span class="close-icon cp" aria-hidden="true" @click="onClose"></span>
                </div>
            </div>

            <div class="content-section">
                <div class="options">
                    <button v-for="(item, index) in branches" :key="index" type="button" class="option"
                        :class="{ selected: selectedBranchId == item.ID }" @click="onSelectBranch(item.ID)">
                        <div class="upper-section">
                            <span class="left">
                                <span class="pin" aria-hidden="true"></span>
                                <span class="text">
                                    {{ getLangSpecifiedString(item.NAME_EN, item.NAME_AR) }}
                                </span>
                            </span>
                            <!-- <span class="right">
                                <div class="distance">
                                    {{ item.DISTANCE_KM }} {{ $t('km') }}
                                </div>
                            </span> -->
                        </div>
                        <!-- <div class="lower-section">
                            <span class="text">
                                {{ getLangSpecifiedString(item.CITY.NAME_EN, item.CITY.NAME_AR) }}
                            </span>
                        </div> -->
                    </button>
                </div>
                <button class="submit-button" type="button" :disabled="!isValidForm()" @click="onSubmit">
                    {{ $t('confirm') }}
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import { mapActions } from 'vuex';
import { DELIVERY_TYPES } from '../../../constants/epharmacy';
import { userService } from '../../../services';

export default {
    props: {
        branches: { type: Array, default: [] }
    },
    data() {
        return {
            selectedBranchId: null
        }
    },
    methods: {
        ...mapActions("pharmacy", [
            "setDeliveryBranch",
            "removeDeliveryBranch",
            'setOrderMode'
        ]),
        onClose() {
            this.$emit('onClose')
        },
        isValidForm() {
            return !!this.selectedBranchId;
        },
        isSelectedModePickup(){
            const orderMode = userService.getOrderMode();
            return orderMode === DELIVERY_TYPES.PICKUP;
        },
        onSelectBranch(branchId) {
            // if(this.isSelectedModePickup()){
                this.selectedBranchId = branchId;
            // }
        },
        onSubmit() {
            if (this.isValidForm()) {
                const branch = this.branches.find(b => b.ID == this.selectedBranchId);
                if (branch) {
                    this.setOrderMode(DELIVERY_TYPES.PICKUP);
                    this.setDeliveryBranch(branch);

                }
                this.onClose();
            }
        }
    },
    mounted() {
        const orderMode = userService.getOrderMode();
        const branch = userService.getDeliveryBranch();
        if (orderMode === DELIVERY_TYPES.PICKUP && branch) {
            const doesBranchExist = this.branches.find(b => b.ID == branch.ID)
            if(doesBranchExist) this.selectedBranchId = branch.ID;
        }
    }
}
</script>

<style lang="scss">
$green: #6ab654;
$ink: #2b4e66;
$border: #e6eaee;
$soft: #f4f6f8;

.offer-branches-listing {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 1000;

    .submit-button {
        width: 100%;
        height: 40px;
        border: none;
        border-radius: 200px;
        font-size: 14px;
        font-weight: 400;
        cursor: pointer;
        transition: all 0.2s;
        background: #6AB654 !important;
        /* border: 1px solid #6AB654 !important; */
        color: white !important;
        margin-top: 1rem;
    }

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
        max-height: 50vh;
        background: #fff;
        border-radius: 20px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, .15);
        display: flex;
        flex-direction: column;
        gap: 1em;
        padding: 1em 0;

        .header-section {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 1.5rem;

            .left-section {
                color: black;

                .heading {
                    font-size: 18px;
                    font-weight: 600;
                }

                .description {
                    font-size: 12px;
                    font-weight: 400;
                }
            }

            .right-section {
                .close-icon {
                    width: 18px;
                    height: 18px;
                    display: inline-block;
                    color: #99A1AF;
                    /* base */
                    background-color: currentColor;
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
        }

        .content-section {
            width: 100%;
            padding: 0 1.5rem;
            overflow: auto;

            .options {
                display: grid;
                gap: 10px;

                .option {
                    width: 100%;
                    background: #fff;
                    border: 2px solid #99A1AF;
                    border-radius: 12px;
                    min-height: 52px;
                    display: flex;
                    flex-direction: column;
                    padding: 10px 12px;
                    cursor: pointer;

                    .upper-section {
                        width: 100%;
                        display: flex;
                        justify-content: space-between;

                        .right-section {
                            .distance {
                                font-size: 12px;
                            }
                        }
                    }

                    .lower-section {
                        display: flex;
                        justify-content: flex-start;
                        padding-left: 1.8rem;

                        .text {
                            color: #6AB654;
                        }
                    }

                    &.selected {
                        border-color: $green;
                        background: rgba($green, 0.06);

                        .pin {
                            color: $green;
                        }

                        .check {
                            opacity: 1;
                        }
                    }

                    .left {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                    }

                    .pin {
                        width: 20px;
                        height: 20px;
                        display: inline-flex;
                        color: #9ca3af;
                        background-color: currentColor;
                        -webkit-mask-image: url('~@/assets/images/shipping-images/location.svg.svg');
                        mask-image: url('~@/assets/images/shipping-images/location.svg.svg');
                        -webkit-mask-repeat: no-repeat;
                        -webkit-mask-position: center;
                        -webkit-mask-size: contain;
                        mask-repeat: no-repeat;
                        mask-position: center;
                        mask-size: contain;
                    }

                    .text {
                        color: #1f2937;
                        font-size: 14px;
                    }
                }
            }
        }
    }
}
</style>