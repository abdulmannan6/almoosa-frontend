<template>
    <div class="cancel-order-main">
        <div class="main-wrapper" @click="handleClickOutside">
            <div class="dialog" ref="dialog">
                <div class="header-section">
                    <div class="empty"></div>
                    <div class="heading">
                        <span v-if="type === 'complain'" >{{ $t('createNewTicket') }}</span>
                        <span v-if="type === 'order'">Create Order</span>
                    </div>
                    <div class="close-icon" @click="onClose()">
                        <img src="../../assets/images/header/white-cross.svg" alt="">
                    </div>
                </div>

                <form @submit.prevent="onSubmit">

                    <div class="input-field" v-if="type === 'complain'">
                        <label class="w200">{{ $t('subject') }}</label>
                        <div class="field-wrap">
                            <div class="field-2">
                                <input type="text" v-model="formData.SUBJECT" :placeholder="$t('enteryourSubject')"
                                    required>
                            </div>
                        </div>
                    </div>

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

                    <div class="submit-button">
                        <button type="submit" class="w500">{{ $t('submit') }}</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script>
import { EPharmacyService } from '../../services';
import { SUPPORT_TYPES } from '../../constants/epharmacy';

export default {
    props: {
        type: {
            type: String,
            default: SUPPORT_TYPES.COMPLAIN
        }
    },
    data() {
        return {
            formData: {
                SUBJECT: "",
                MESSAGE: "",
                ATTACHMENT: null,
                TYPE: this.type
            },
        };
    },
    methods: {
        triggerFileInput() {
            this.$refs.fileInput.click();
        },
        onClose(isSuccess = false) {
            this.$emit("onClose", isSuccess);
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
            const formData = { ...this.formData };
             if (this.type==='order'){
                delete formData.SUBJECT;
            }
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
           
            EPharmacyService.createSupportTicket(body).then((resp) => {
                const { status = false } = resp.data || {};
                if (status) {
                    this.successToast(this.$t('ticketCreatedSuccessfully'));
                    this.onClose(true);
                }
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

        //for hiding the modal on outside click
        handleClickOutside(event) {
            const dialog = this.$refs.dialog;
            if (dialog && !dialog.contains(event.target)) {
                this.onClose();
            }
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
            }
        }
    }
}
</style>