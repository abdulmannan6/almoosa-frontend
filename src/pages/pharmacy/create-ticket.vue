<template>
    <div class="cancel-order-main">
        <div class="main-wrapper" @click="handleClickOutside">
            <div class="dialog" ref="dialog">
                <div class="header-section">
                    <div class="empty"></div>
                    <div class="heading">
                        <span v-if="type === 'complain'">{{ $t('createNewTicket') }}</span>
                        <span v-if="type === 'order'">{{ $t('createOrder') }}</span>
                    </div>
                    <div class="close-icon" @click="onClose()">
                        <img src="../../assets/images/header/white-cross.svg" alt="">
                    </div>
                </div>

                <form @submit.prevent="onSubmit">

                    <div class="input-field" v-if="!isOrderTicket">
                        <label class="w200">{{ $t('subject') }}</label>
                        <div class="field-wrap">
                            <div class="field-2">
                                <input type="text" v-model="formData.SUBJECT" :placeholder="$t('enteryourSubject')"
                                    required>
                            </div>
                        </div>
                    </div>
                    <template v-else>
                        <div class="input-field">
                            <label class="w200">{{ $t('address') }}</label>
                            <div class="field-wrap">
                                <div class="field-2">
                                    <select v-model="formData.ADDRESS_ID" @change="onAddressChange" required>
                                        <option value="">{{ $t('selectOne') }}</option>
                                        <option v-for="address of addresses" :value="address.ID">{{ address.ADDRESS }}
                                        </option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div class="add-address-section" v-if="isOrderTicket">
                            <button type="button" class="add-new-address-btn" @click="goToAddAddress">
                                <span class="text">{{ $t('addNewAddress') }}</span>
                            </button>
                        </div>
                    </template>

                    <div class="textarea-field">
                        <label class="w200">{{ $t('message') }}</label>
                        <div class="field-wrap">
                            <div class="field-2">
                                <textarea class="custom-textarea" v-model="formData.MESSAGE"
                                    :placeholder="$t('enterYourMessage')" required></textarea>
                            </div>
                        </div>
                    </div>

                    <div class="input-field">
                        <label class="w200">{{ $t('attachment') }}</label>
                        <div class="field-wrap">
                            <label class="field-attach" for="ATTACHMENT">
                                <img src="../../assets/images/header/attach-icon.svg" @click="triggerFileInput">
                                <input type="file" @change="handleFileUpload" class="hidden-input" id="ATTACHMENT"
                                    accept="image/*,application/pdf">
                                <div class="file-name" v-if="formData.ATTACHMENT">{{
                                    formData.ATTACHMENT.name }}</div>
                            </label>
                        </div>
                    </div>
                    <div class="loader-section" v-if="isLoading">
                        <span class="loader"></span>
                    </div>
                    <div class="submit-button" v-else>
                        <button type="submit" class="w500">{{ $t('submit') }}</button>
                    </div>
                </form>
            </div>
        </div>
        <template v-if="openUnavailableDialog">
            <DeliveryNotAvailable @onClose="onCloseDeliveryDialog"/>
        </template>
    </div>
</template>

<script>
import { del } from 'vue';
import { EPharmacyService, userService } from '../../services';
import { SUPPORT_TYPES, ROUTE_NAMES } from '../../constants/epharmacy';
import DeliveryNotAvailable from '../../components/pharmacy/dialogs/delivery-not-available.vue';

export default {
    props: {
        type: {
            type: String,
            default: SUPPORT_TYPES.COMPLAIN
        }
    },
    components: {
        DeliveryNotAvailable
    },
    data() {
        return {
            formData: {
                SUBJECT: "",
                MESSAGE: "",
                ATTACHMENT: null,
                TYPE: this.type,
                ADDRESS_ID: '',
                BRANCH_ID: ''
            },
            addresses: [],
            isLoading: false,
            isLoadingAddresses: false,
            // isSubmitting: false,
            openUnavailableDialog: false
        };
    },
    methods: {
        triggerFileInput() {
            this.$refs.fileInput.click();
        },
        onClose(isSuccess = false) {
            this.$emit("onClose", isSuccess);
        },
        onAddressChange({ target: { value: addressId } }) {
            this.formData.ADDRESS_ID = +addressId;
            this.getCentralizedBranches();
        },
        handleUploadFile(event) {
            const file = event.target.files[0];
            if (file.type.startsWith('image') || file.type.includes('/pdf')) {
                this.formData.ATTACHMENT = file;
            } else {
                this.warningToast(this.$t('fileMustBeImageOrPdf'));
            }
        },
        onSubmit() {
             this.isLoading = true;
            if(this.isOrderTicket){
                if(!this.formData.BRANCH_ID){
                    this.openDeliveryDialog();
                    return;
                }else{
                    this.formData.BRANCH_ID = +this.formData.BRANCH_ID;
                    this.formData.ADDRESS_ID = +this.formData.ADDRESS_ID;
                }
            }
            const formData = { ...this.formData };
            if (this.type === SUPPORT_TYPES.ORDER) delete formData.SUBJECT;
            const body = new FormData();
            if (formData.ATTACHMENT) {
                formData.FILES = [formData.ATTACHMENT];
                delete formData.ATTACHMENT;
            }
            for (let key in formData) {
                if (Array.isArray(formData[key])) {
                    formData[key].forEach(i => body.append(key, i));
                } else {
                    body.append(key, formData[key])
                }
            };

            this.isSubmitting = true;
            EPharmacyService.createSupportTicket(body).then((resp) => {
                const { status = false } = resp.data || {};
                if (status) {
                    this.isLoading = false;
                    this.successToast(this.$t('ticketCreatedSuccessfully'));
                    this.onClose(true);
                } else {
                    this.isLoading = false;
                    this.warningToast(this.$t('somethingWentWrong') || 'Something went wrong');
                }
            }).catch((error) => {
                console.error('Error creating ticket:', error);
                this.warningToast(this.$t('somethingWentWrong') || 'Something went wrong');
            }).finally(() => {
                this.isSubmitting = false;
            })
        },
        handleFileUpload(event) {
            const file = event.target.files[0];
            if (file.type.startsWith('image') || file.type.includes('/pdf')) {
                this.formData.ATTACHMENT = file;
            } else {
                this.warningToast(this.$t('fileMustBeImageOrPdf'));
            }
        },
        onClose(isCancelled = false) {
            this.$emit('onClose', isCancelled)
        },
        handleClickOutside(event) {
            const dialog = this.$refs.dialog;
            if (dialog && !dialog.contains(event.target)) {
                this.onClose();
            }
        },
        onCloseDeliveryDialog(){
            this.openUnavailableDialog = false;
        },
        openDeliveryDialog(){
            this.openUnavailableDialog = true;
        },
        getUserAddresses() {
            this.isLoading = true;
            EPharmacyService.getUserAddresses().then((resp) => {
                const { status } = resp.data || {};
                if (status) {
                    const { items = [] } = resp.data.data || {};
                    this.addresses = items;
                }
            }).finally(() => {
                this.isLoading = false;
            })
        },
        getCentralizedBranches() {
            try {
                this.isLoading = true;
                this.branches = [];
                this.formData.BRANCH_ID = '';
                const address = this.addresses.find(a => a.ID == +this.formData.ADDRESS_ID);
                const { LATITUDE: lat, LONGITUDE: long } = address;
                let query = `?lat=${lat}&long=${long}&isCentralized=1`;
                EPharmacyService.getBranches(query).then((response) => {
                    const { status = false, data = {} } = response.data || {};
                    if (status) {
                        const { branches: items = [] } = data || {};
                        if (items.length) {
                            if (items.length == 1) {
                                const branch = items[0];
                                this.formData.BRANCH_ID = branch.ID;
                            } else {
                                const firstBranch = items[0];
                                let min = firstBranch.DISTANCE_KM;
                                this.formData.BRANCH_ID = firstBranch.ID;

                                items.forEach((branch) => {
                                    if(branch.DISTANCE_KM < min){
                                        min = branch.DISTANCE_KM;
                                        this.formData.BRANCH_ID = branch.ID;
                                    }
                                })
                                console.log(this.formData.BRANCH_ID);
                                console.log(min, 'min we have got here');
                            }
                        }
                    }
                }).finally(() => this.isLoading = false)
            } catch (error) {
                console.error('Error fetching centralized branches:', error);
            }
        },
        goToAddAddress() {
            // Navigate to map screen with query parameter to return to create ticket
            this.$router.push({ 
                name: ROUTE_NAMES.SELECT_LOCATION_MAP, 
                query: { returnToCreateTicket: 'true', ticketType: this.type } 
            });
        },
    },
    mounted() {
        if (this.isOrderTicket) {
            this.getUserAddresses();
        }
    },
    watch: {
        '$route'(to, from) {
            // Refresh addresses when returning from map screen
            if (this.isOrderTicket && from && from.name === ROUTE_NAMES.SELECT_LOCATION_MAP) {
                this.getUserAddresses();
            }
        }
    },
    computed: {
        isOrderTicket() {
            return this.type === SUPPORT_TYPES.ORDER;
        }
    }
}
</script>
<style scoped lang="scss">
.cancel-order-main {
    width: 100%;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    padding: 0 1em;
    background: rgba(0, 0, 0, 0.3);
    z-index: 10000;

    @media screen and (max-width:490px) {
        width: 100%;
    }

    .main-wrapper {
        width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;

        .dialog {
            width: 470px;
            background: white;
            display: flex;
            flex-direction: column;
            gap: .6em;
            border-radius: 24px;
            background: white;
            color: white;

            .header-section {
                width: 100%;
                height: 45px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                background: #1E445C;
                border-start-start-radius: 20px;
                border-start-end-radius: 20px;
                padding: 2em 1.5em;

                .heading {
                    font-size: 12px;
                    font-weight: 700;
                    color: white;

                    span {
                        font-size: 20px;
                        font-weight: 400;
                    }

                }

                .close-icon {
                    width: 15px;
                    height: 18px;
                    cursor: pointer;

                    img {
                        cursor: pointer;
                    }
                }

            }

            form {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 5px;
                padding: 0 1.5em 1.5em 1.5em;

                .field-wrap {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: .5em;

                    input {
                        width: 100%;
                        // padding: 5px 15px;
                        height: 35px;
                        border: none;
                        outline: none;
                        // cursor: pointer;
                    }

                    label {
                        color: #6AB654;
                        font-size: 14px !important;
                        font-weight: 400 !important;
                        margin: 0px;
                    }

                    .field-2 {
                        width: 100%;
                        outline: none;
                        color: #808D9E;
                        border: 1px solid #E2E8F0;
                        border-radius: 8px;
                        padding-inline: .6rem;
                        padding-left: 1.25rem;

                        select {
                            border: none;
                            outline: none;
                            width: 100%;
                            height: 100%;
                        }

                        .custom-textarea {
                            width: 100%;
                            border: none;
                            outline: none;
                        }
                    }

                    .field-attach {
                        width: 100%;
                        outline: none;
                        color: #808D9E;
                        border: 1px solid #E2E8F0;
                        border-radius: 8px;
                        padding-inline: .6rem;
                        padding-left: 1.25rem;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        padding-block: 1rem;
                        margin-bottom: 1em;
                        flex-direction: column;

                        img {
                            cursor: pointer;
                        }

                        .file-name {
                            width: 100%;
                            text-align: center;
                        }

                        .hidden-input {
                            position: absolute;
                            opacity: 0;
                            width: 1px;
                            height: 1px;

                        }

                    }
                }

                label {
                    color: #6AB654;
                    font-size: 18px;
                    font-weight: 400;
                }

                .submit-button {
                    width: 100%;

                    button {
                        border: none;
                        outline: none;
                        width: 100%;
                        height: 55px;
                        background: #1E445C;
                        border-radius: 9px;
                        color: white;
                        font-size: 15px;
                        font-weight: 400;
                    }
                }

                .add-address-section {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    margin-top: 10px;

                    .add-new-address-btn {
                        width: 100%;
                        background: #f4f6f8;
                        border: 2px dashed #e6eaee;
                        border-radius: 12px;
                        min-height: 52px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 10px 12px;
                        cursor: pointer;
                        transition: all 0.2s;

                        .text {
                            color: #374151;
                            font-size: 14px;
                        }

                        &:hover {
                            background: #e5e7eb;
                            border-color: #6AB654;
                        }
                    }

                    .signin-cta {
                        width: 100%;
                        height: 46px;
                        border: 0;
                        border-radius: 999px;
                        background: #6AB654;
                        color: #fff;
                        font-size: 15px;
                        cursor: pointer;
                        transition: all 0.2s;

                        &:hover {
                            background: darken(#6AB654, 10%);
                        }
                    }
                }
            }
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
    }
}
</style>