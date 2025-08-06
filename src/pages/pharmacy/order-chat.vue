<template>
    <div class="chat-container">
        <div class="support-management w200" v-if="!isLoading">
            <div class="heading">
                <h2>{{ $t('preorderChat') }}</h2>
            </div>
            <div class="pharmacist" v-for="message of messages">
                <div class="pharmacist-heading">
                    <div class="left-side">
                        <div class="icon">
                            <img :src="getSenderProfilePic(message.SENDER)" @error="setPlaceholderProfilePic">
                        </div>
                        <div class="name">
                            <span :class="{ 'customer': !isMyMessage(message.SENDER.id) }">{{ message.SENDER.name
                                }}</span>
                            <p>{{ message.SENDER.email_address }}</p>
                        </div>
                    </div>
                    <div class="right-side">
                        <p>{{ formatDateTime(message.CREATED_AT) }}</p>
                    </div>
                </div>
                <div class="content w300">
                    {{ message.MESSAGE_TEXT }}
                    <div class="img" v-if="message.IMAGES.length">
                        <img v-for="image of message.IMAGES" :src="image"
                            @click="handleOpenPrescription(image, message.IMAGES)"
                            @error="setPlaceholderPrescriptionPic">
                    </div>
                </div>
            </div>
            <div class="pharmacist" v-if="canSendMessage()">
                <div class="pharmacist-heading">
                    <div class="left-side">
                        <div class="icon">
                            <img :src="getSenderProfilePic(myUser)" @error="setPlaceholderProfilePic">
                        </div>
                        <div class="name">
                            <span>{{ myUser.name }}</span>
                            <p>{{ myUser.email_address }}</p>
                        </div>
                    </div>
                </div>
                <div class="content w300">
                    <input type="text" v-model="formData.message_text" :placeholder="$t('writeMessage')"
                        @keyup.enter="sendMessage">
                </div>
                <template v-if="formData.prescriptions.length">
                    <div class="prescriptions-wrapper">
                        <div class="particular-prescription" v-for="(prescription, index) of formData.prescriptions">
                            <img :src="prescription.url">
                            <img class="delete" @click="onDeletePrescription(index)"
                                src="../../assets/images/pharmacy/delete-icon.svg">
                        </div>
                    </div>
                </template>
                <div class="layout-with-buttons">
                    <div class="attach-layout">
                        <label for="prescription">
                            <i class="fa fa-paperclip"></i>
                            {{ $t('attachLayout') }}</label>
                        <input type="file" style="display: none;" id="prescription" @change="handleUploadPrescription">
                    </div>

                    <div class="buttons">
                        <button class="send" @click="sendMessage">{{ $t('send') }}</button>
                        <button class="cancel" v-if="showCancelButton()" @click="resetMessageForm()">{{
                            $t('cancel')
                            }}</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="loader-section" v-else-if="isLoading">
            <span class="loader"></span>
        </div>
        <template v-if="showImagePreview">
            <ImagePreview :imageToPreviewFirst="imageToPreview" :images="imagesListToPreview"
                @on-close="handleClosePreviewer" />
        </template>
    </div>
</template>

<script>
import { EPharmacyService, userService } from '../../services';
import { CHAT_TYPES, ORDER_STATUSES } from '../../constants/epharmacy';
import ImagePreview from '../../components/pharmacy/image-preview.vue';
import messaging from '../../firebase';

export default {
    components: {
        ImagePreview
    },
    data() {
        return {
            orderId: null,
            messages: [],
            order: {},
            type: CHAT_TYPES.PRE_ORDER,
            isMessageSent: true,
            messageInterval: null,
            myUser: {},
            isLoading: false,
            messageListener: null,
            formData: {
                message_text: '',
                prescriptions: []
            },
            showImagePreview: false,
            imageToPreview: null,
            imagesListToPreview: [],
        }
    },
    methods: {
        goBack() {
            this.$router.go(-1);
        },
        markOrderChatAsRead() {
            EPharmacyService.markOrderChatAsRead(this.orderId, CHAT_TYPES.PRE_ORDER).then((resp) => {
                const { status = false } = resp.data || {};
                if (status) {
                    this.triggerMarkAsReadListener();
                }
            })
        },
        unsubscribeMessageLitener() {
            if (this.messageListener) {
                window.removeEventListener('foreground-message', this.messageListener);
            }
        },
        getOrderChat(isInitial = false) {
            if (isInitial) this.isLoading = true;
            EPharmacyService.getOrderChat(this.orderId, this.type).then((resp) => {
                this.isLoading = false;
                const { status = false, data = {} } = resp.data || {};
                if (status && this.isMessageSent) {
                    this.messages = data.items.map((message) => {
                        const { first_name = '', family_name = '' } = message.SENDER || {};
                        message.SENDER.name = `${first_name} ${family_name}`;
                        if (message.IMAGES) {
                            const images = JSON.parse(message.IMAGES);
                            message.IMAGES = images.map(i => this.getPharmacyImageUrl(i));
                        } else {
                            message.IMAGES = [];
                        }
                        return message;
                    });
                    this.markOrderChatAsRead();
                }
            }).catch(() => this.isLoading = false)
        },
        handleClosePreviewer() {
            this.showImagePreview = false;
            this.imageToPreview = null;
            this.imagesListToPreview = []
        },
        handleOpenPrescription(image, imagesList) {
            this.imageToPreview = this.getPharmacyImageUrl(image);
            this.imagesListToPreview = imagesList.map(i => this.getPharmacyImageUrl(i));
            this.showImagePreview = true;
        },
        handleUploadPrescription(event) {
            const file = event.target.files[0];
            if (file.type.includes('image')) {
                this.formData.prescriptions.push({ file, url: URL.createObjectURL(file) });
            } else {
                this.warningToast(this.$t('fileMustBeImage'));
            }
            event.target.value = '';
        },
        setPlaceholderProfilePic(event) {
            event.target.src = require('../../assets/images/other-images/blank-profile.webp')
        },
        setPlaceholderPrescriptionPic(event) {
            event.target.src = require('../../assets/images/pharmacy/dummy-prescription.png')
        },
        isMyMessage(userId) {
            return userId === this.myUser.id || userId === 0;
        },
        getSenderProfilePic(sender) {
            if (this.isMyMessage(sender.id)) {
                return this.myUser.photo ? this.getPharmacyImageUrl(this.myUser.photo.path) : require('../../assets/images/other-images/blank-profile.webp')
            } else {
                return sender.photo ? this.getPharmacyImageUrl(sender.photo.path) : require('../../assets/images/other-images/blank-profile.webp')
            }
        },
        goToPrescription(path) {
            window.open(path, '_blank');
        },
        showCancelButton() {
            return this.formData.message_text || this.formData.prescriptions.length;
        },
        resetMessageForm() {
            this.formData.message_text = '';
            this.formData.prescriptions = [];
        },
        onDeletePrescription(index) {
            this.formData.prescriptions.splice(index, 1);
        },
        sendMessage() {
            if (this.formData.message_text) {
                this.isMessageSent = false;
                const body = new FormData();
                for (let key in this.formData) {
                    if (key === 'prescriptions') {
                        this.formData[key].map(i => body.append(key, i.file));
                    } else {
                        body.append(key, this.formData[key]);
                    }
                }
                body.append('type', this.type);
                this.messages.push({
                    MESSAGE_TEXT: this.formData.message_text,
                    IMAGES: this.formData.prescriptions.map(p => p.url),
                    SENDER: this.myUser,
                    CREATED_AT: new Date(),
                    SENDER_ID: this.myUser.id
                });
                const prevFormData = { ...this.formData };
                this.resetMessageForm();
                EPharmacyService.sendOrderMessage(this.orderId, body).then((resp) => {
                    this.isMessageSent = true;
                    const { status = false } = resp.data || {};
                    if (!status) {
                        this.messages.pop()
                        this.formData = prevFormData
                    }
                }).catch(() => {
                    this.isMessageSent = true;
                    this.messages.pop();
                    this.formData = prevFormData;
                });
            }
        },
        listenForegroundMessages() {
            this.messageListener = ({ detail: payload }) => {
                const { notification = {} } = payload || {};
                const { body = '' } = notification;
                if (Notification.permission === 'granted') {
                    if (Object.keys(notification)) {
                        let orderId;
                        const engRegex = /^You have a new Message on PreOrder \(ID:\s*(\d+)\)$/;
                        const arRegex = /^طلبك\s*\((\d+)\)\s*سيصل قريبًا\. يُرجى التأكد من وصوله إلى العميل في الوقت المحدد\.$/;
                        if (engRegex.test(body)) {
                            orderId = body.match(engRegex)[1];
                        } else if (arRegex.test(body)) {
                            orderId = body.match(arRegex)[1];
                        }

                        if (orderId == this.orderId) {
                            this.getOrderChat();
                        }
                    }
                }
            }

            window.addEventListener('foreground-message', this.messageListener)
        },
        canSendMessage() {
            const statuses = [
                ORDER_STATUSES.DELIVERED,
                ORDER_STATUSES.CANCELLED
            ]
            return !statuses.includes(this.order.STATUS)
        },
        getOrderById() {
            EPharmacyService.getOrderById(this.orderId).then((resp) => {
                const { status = false, data: order = {} } = resp.data || {};
                if (status) {
                    this.order = order;
                }
            })
        }
    },
    beforeDestroy() {
        this.unsubscribeMessageLitener();
    },
    mounted() {
        const { params } = this.$route;
        this.myUser = userService.currentUser();
        this.myUser.name = `${this.myUser.first_name} ${this.myUser.family_name}`;

        if (params.id) {
            this.orderId = params.id;
            this.getOrderById();
            this.getOrderChat(true);
            this.listenForegroundMessages();
        }
    }
}
</script>

<style scoped lang="scss">
.chat-container {
    padding: 2rem;

    .support-management {
        margin-top: 1rem;

        .heading {
            margin-bottom: 2rem;

            h2 {
                margin: 0;
                color: #000000;
                font-size: 20px;
                font-weight: 500;
            }
        }

        .pharmacist {
            background-color: #EFF4FF;
            border: none;
            border-radius: 15px;
            padding: 1rem;
            margin-bottom: 1rem;

            .pharmacist-heading {
                display: flex;
                justify-content: space-between;

                .left-side {
                    display: flex;
                    align-items: center;
                    gap: 12px;

                    .icon img {
                        width: 46px;
                        height: 46px;
                        border-radius: 50%;
                    }

                    .name {
                        span {
                            color: #6AB654;
                            font-size: 14px;
                            font-weight: 700;
                            margin: 0;

                            &.customer {
                                color: #6E6B6F;
                            }
                        }

                        p {
                            color: #6E6B6F;
                            font-size: 14px;
                            font-weight: 500;
                            margin: 0;
                        }
                    }

                }

                .right-side {
                    p {
                        color: #6E6B6F;
                        font-size: 14px;
                        font-weight: 500;
                        margin: 0;
                    }
                }
            }

            .prescriptions-wrapper {
                width: 100%;
                display: flex;
                gap: 1rem;
                flex-wrap: wrap;
                margin-top: 2em;

                .particular-prescription {
                    width: 66px;
                    height: 76px;
                    position: relative;

                    img {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        cursor: pointer;
                    }

                    .delete {
                        width: 14px;
                        height: 16px;
                        position: absolute;
                        top: -5px;
                        right: -3px;
                        cursor: pointer;
                    }
                }
            }

            .content {
                margin-top: 1.5rem;

                input {
                    width: 100%;
                    height: 100%;
                    background: transparent;
                    border: none;
                    outline: none;
                    color: #6E6B6F;
                }

                p {
                    color: #1C1C27;
                    font-size: 16px;
                    font-weight: 400;
                    margin: 0;
                }

                .img {
                    width: 66px;
                    height: 76px;
                    display: flex;
                    gap: 15px;
                    margin-top: 1em;

                    img {
                        width: 100%;
                        object-fit: cover;
                        cursor: pointer;
                    }
                }

            }

            .layout-with-buttons {
                display: flex;
                justify-content: space-between;
                align-items: end;
                margin-top: 1em;

                @media screen and (max-width:680px) {
                    flex-direction: column;
                    gap: 10px;
                }

                .attach-layout {
                    @media screen and (max-width:530px) {
                        width: 100%;
                    }

                    label {
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: .5em;
                        color: white;
                        background-color: #6AB654;
                        border: none;
                        border-radius: 10px;
                        padding: 10px;
                        height: 36px;
                        width: 126px;
                        font-size: 12px;
                        font-weight: 500;
                    }
                }

                .buttons {
                    display: flex;
                    align-items: center;
                    justify-content: end;
                    gap: 10px;

                    @media screen and (max-width:530px) {
                        width: 100%;
                        flex-direction: column;
                    }

                    .send {
                        height: 50px;
                        width: 218px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                        color: white;
                        background-color: #6AB654;
                        border: none;
                        border-radius: 5px;
                        font-size: 16px;
                        font-weight: 700;
                        cursor: pointer;

                        @media screen and (max-width:530px) {
                            width: 100%;
                        }
                    }

                    .cancel {
                        height: 50px;
                        width: 218px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                        color: #808D9E;
                        background-color: #E2E8F0;
                        border: none;
                        border-radius: 5px;
                        font-size: 16px;
                        font-weight: 700;
                        cursor: pointer;

                        @media screen and (max-width:530px) {
                            width: 100%;
                        }
                    }
                }
            }
        }
    }

    .loader-section {
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;

        .loader {
            width: 60px;
            height: 60px;
            border: 5px solid #6AB654;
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
</style>