<template>
    <div class="offer-branches-listing">
        <div class="dialog">
            <div class="header-section">
                <div class="left-section">
                    <div class="heading">
                        <span>{{ $t('changingBranch') }}</span>
                    </div>
                </div>
                <div class="right-section">
                    <span class="close-icon cp" aria-hidden="true" @click="onClose"></span>
                </div>
            </div>

            <div class="content-section">
                <div class="branches-list">
                    <div class="particular-branch">
                        <div class="upper-section"></div>
                    </div>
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
        ]),
        onClose() {
            this.$emit('onClose')
        },
        isValidForm() {
            return !!this.selectedBranchId;
        },
        onSelectBranch(branchId) {
            this.selectedBranchId = branchId;
            console.log(branchId, 'this.branchId');
        },
        onSubmit() {
            if (this.isValidForm()) {
                const branch = this.branches.find(b => b.ID == this.selectedBranchId);
                if (branch) this.setDeliveryBranch(branch);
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

            .branches-list{
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 2em;
            }
        }
    }
}
</style>