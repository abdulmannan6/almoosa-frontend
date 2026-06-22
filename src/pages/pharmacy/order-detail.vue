<template>
    <div class="order-detail-main">
        <div class="header-section">
            <div class="back-navigation" @click="goBack()">
                <div class="arrow-icon">
                    <img src="../../assets/images/pharmacy/chevron_backward.svg" alt="">
                </div>
                <div class="navigation-text">
                    <span>{{ $t('back') }}</span>
                </div>
            </div>
            <div class="heading">
                <span v-if="showCancelForm">{{ $t('cancel-your-order') }}</span>
                <!-- <span v-else>{{ $t(order.STATUS + '') }}</span> -->
                <span v-else-if="(orderStatus == 'active' || orderStatus == 'completed')">{{ $t(`${orderStatus}-order`)
                }}</span>
                <span v-else class="danger">{{ $t(`${orderStatus}-order`) }}</span>
            </div>
            <div></div>
        </div>
        <div class="content-section">
            <div class="content-section-left-part">
                <div class="rejection-section" v-if="isOrderRejected()">
                    <div class="heading-section">
                        <span>{{ $t('order-rejected') }}</span>
                    </div>
                    <div class="rejection-reasons">
                        <div class="title">
                            <span>{{ $t('rejection-reasons') }}</span>
                        </div>
                        <div class="reason">
                            <span>{{ order.REJECTION_REASON }}</span>
                        </div>
                    </div>
                    <div class="admin-support-section" @click="toggleChat()">
                        <div class="admin-support-section-left-part">
                            <div class="admin-support-icon">
                                <img src="../../assets/images/pharmacy/admin-support.svg" alt="">
                            </div>
                            <div class="detail-part w300">
                                <div class="admin-support">
                                    {{ $t('admin-support') }}
                                </div>
                                <div class="see-msgs">
                                    {{ $t('see-msg-and-reply') }}
                                </div>
                            </div>
                        </div>
                        <div class="admin-support-section-right-part">
                            <div class="arrow-icon">
                                <img src="../../assets/images/pharmacy/right-black-arrow.svg" alt="">
                                <div class="dot" v-if="unreadCount">{{ unreadCount }}</div>
                            </div>
                        </div>
                    </div>

                    <div class="cant-decide-section" v-if="isChatOpen">
                        <div class="heading">
                            <span>{{ $t('cant-decide') }}</span>
                        </div>
                        <div class="capsules-wrapper">
                            <div class="particular-capsule green" @click="toggleConsultDoctorDialog">
                                <div class="icon-part">
                                    <img src="../../assets/images/pharmacy/strethoscope-primary.svg" alt="">
                                </div>
                                <div class="title">
                                    {{ $t('consult-a-doctor') }}
                                </div>
                            </div>
                            <div class="particular-capsule blue" @click="goToConsultPharmacist">
                                <div class="icon-part">
                                    <img src="../../assets/images/pharmacy/whatsapp.svg" alt="">
                                </div>
                                <div class="title">
                                    {{ $t('consult-a-pharmacist') }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <template v-if="showOrderProgress()">
                    <div class="section-heading">
                        <span>{{ $t('order-status') }}</span>
                    </div>
                    <div class="order-progress-section">
                        <div class="progress-wrapper">
                            <div class="particular-progress" v-for="(progress, index) of orderProgress">
                                <div class="particular-progress-left-part">
                                    <div class="progress-date w300">
                                        <span v-if="progress.status !== 'pending'">{{ progress.date }}</span>
                                    </div>
                                    <div class="progress-box" :class="progress.status">
                                        <div class="circle-wrapper">
                                            <div class="circle"></div>
                                        </div>
                                        <div class="line"
                                            :class="{ pending: orderProgress[index + 1].status == 'pending' }"
                                            v-if="index !== orderProgress.length - 1"></div>
                                    </div>
                                </div>
                                <div class="particular-progress-right-part" :class="progress.status">
                                    <div class="progress-name">
                                        <span>{{ $t(progress.title) }}</span>
                                    </div>
                                    <div class="description w300" v-if="progress.status === 'done'">
                                        {{ $t(progress.description) + ` ${progress.time}` }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>
                <div class="products-listing">
                    <div class="heading">
                        <span>{{ $t('products') }}</span>
                    </div>
                    <div class="particular-product" v-for="product of order.ITEMS">
                        <div class="product-detail">
                            <div class="product-image" v-if="product && product.IMAGE">
                                <img :src="getPharmacyImageUrl(product.IMAGE)" alt="">
                            </div>
                            <div class="product-image" v-else>
                                <img src="../../assets/images/pharmacy/product-placeholder.png" alt="">
                            </div>
                            <div class="product-desc">
                                <div class="product-title w300">
                                    <span>{{ getLangSpecifiedString(product.PRODUCT_NAME_EN, product.PRODUCT_NAME_AR)
                                        }}</span>
                                </div>
                                <template v-if="isOfferProduct(product)">
                                    <div class="offer-detail" v-html="getOfferTag(product)"
                                        :class="{ link: canGoToOffer(product) }"
                                        v-if="product.OFFER.TYPE !== 'VALUE_BASED_DISCOUNT'"
                                        @click="goToOfferDetail(product)"></div>
                                    <div class="offer-detail" v-html="getOfferTag(product)"
                                        :class="{ link: canGoToOffer(product) }" v-else
                                        @click="goToOfferDetail(product)"></div>
                                </template>
                                <div class="product-price">
                                    <span dir="ltr"><img src="../../assets/images/pharmacy/riyal-green.svg" /> {{
                                        formatProductPrice(product.ACTUAL_TOTAL_PRICE + product.VAT_AMOUNT) }}</span>
                                    <template v-if="hasSomeDiscount(product)">
                                        <span class="obselete"> {{ formatProductPrice(product.ACTUAL_TOTAL_PRICE)
                                            }}</span>
                                    </template>
                                </div>
                                <div class="product-coupon-field" v-if="hasProductCoupon(product)">
                                    <div class="coupon-min-quantity-note" v-if="orderLineCouponMinQty(product) !== null">
                                        {{ $t("couponMinQuantity", { min: orderLineCouponMinQty(product) }) }}
                                    </div>
                                    <div class="field-container">  
                                        <div class="field-part readonly">
                                            <input type="text" :value="product.COUPON_CODE || ''"
                                                readonly disabled />
                                        </div>
                                        <div class="apply-btn">
                                            {{ $t("applied") }}
                                        </div>
                                    </div>
                                    <div class="after-coupon-price" v-if="product.TOTAL_PRICE !== null && product.TOTAL_PRICE !== undefined">
                                        <div class="price-wrapper after-coupon-badge">
                                            <div class="price">
                                                <img src="../../assets/images/pharmacy/Riyal_red.svg" alt="" />
                                                {{ formatProductPrice(product.TOTAL_PRICE) }}
                                            </div>
                                            <div class="after-coupon-text">
                                                {{ $t("after-coupon") }}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- <div class="product-quantity">
                            <span>{{product.PREVIOUS_QUANTITY}} {{ product.QUANTITY }}x</span>
                        </div> -->
                        <div class="product-quantity">
                            <div class="review-btn" v-if="showReviewBtn">
                                <button @click="handleOpenReviewDialog(product)">{{ isProductRatingAdded(product) ?
                                    $t('viewReview') :
                                    $t('writeAReview') }}</button>
                            </div>
                            <span v-if="product.PREVIOUS_QUANTITY && product.PREVIOUS_QUANTITY !== product.QUANTITY"
                                style="text-decoration-line: line-through; color: lightgray; margin-right: 6px;">
                                {{ Math.floor(product.PREVIOUS_QUANTITY) }}x
                            </span>

                            <span>
                                {{ Math.floor(product.QUANTITY) }}x
                            </span>
                        </div>

                    </div>
                </div>
                <template v-if="showCancelForm">
                    <div class="delivery-address-section" v-if="showOrderAddress()">
                        <div class="delivery-address-header">
                            <div class="heading">
                                <span>{{ $t('delivery-address') }}</span>
                            </div>
                        </div>

                        <div class="address-detail">
                            <div class="region-name">
                                <span>{{ order.ADDRESS.ADDRESS_NAME }}</span>
                            </div>
                            <div class="street-address w300">
                                {{ order.ADDRESS.ADDRESS }}
                            </div>
                        </div>
                    </div>

                    <div class="pickup-time-section">
                        <div class="heading">
                            <span>{{ $t('order-schedule') }}</span>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('orderCreatedDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.ORDER_DATE }}</div>
                            </div>
                        </div>
                        <div class="input-field" v-if="order.COMPLETED_DATE">
                            <label for="">{{ $t('orderDeliveredDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.COMPLETED_DATE }}
                                </div>
                            </div>
                        </div>
                        <div class="input-field" v-else-if="order.CANCELLATION_DATE">
                            <label for="">{{ $t('orderCancellationDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.CANCELLATION_DATE }}
                                </div>
                            </div>
                        </div>
                        <div class="input-field" v-else-if="order.REJECTION_DATE && orderStatus === 'rejected'">
                            <label for="">{{ $t('orderRejectionDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.REJECTION_DATE }}
                                </div>
                            </div>
                        </div>
                        <div class="input-field" v-else-if="order.SCHEDULE_DATE">
                            <label for="">{{ $t('orderScheduleDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.SCHEDULE_DATE }}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="payment-summary">
                        <div class="heading">
                            <span>{{ $t('Order Summary') }}</span>
                        </div>
                        <div class="summary-items w300" v-if="showCancelForm">
                            <div class="particular-summary-item" v-for="(summary, index) of summary"
                                :class="{ divider: index == 3 }">
                                <div class="item-name">
                                    <span>{{ $t(summary.title) }}</span>
                                </div>
                                <div class="item-amount">
                                    <span>{{ summary.amount }}</span>
                                </div>
                            </div>
                            <div class="total-amount w500">
                                <div class="title">
                                    <span>{{ $t("total-amount") }}</span>
                                </div>
                                <div class="amount">
                                    <span dir="ltr">
                                        <img src="../../assets/images/pharmacy/Riyal_white.svg" alt="">
                                        {{ totalAmount }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>
                <template v-if="isChatOpen">

                    <div class="delivery-address-section" v-if="showOrderAddress()">
                        <div class="delivery-address-header">
                            <div class="heading">
                                <span>{{ $t('delivery-address') }}</span>
                            </div>
                        </div>

                        <div class="address-detail">
                            <div class="region-name">
                                <span>{{ order.ADDRESS.ADDRESS_NAME }}</span>
                            </div>
                            <div class="street-address w300">
                                {{ order.ADDRESS.ADDRESS }}
                            </div>
                        </div>
                    </div>

                    <!-- <div class="delivery-address-section">
                        <div class="delivery-address-header">
                            <div class="heading">
                                <span>{{ $t('delivery-address') }}</span>
                            </div>
                        </div>

                        <div class="address-detail">
                            <div class="region-name">
                                <span>AL-KHOBAR Asharqia</span>
                            </div>
                            <div class="street-address w300">
                                Flat no. 25, Building no. 12, Street no. 17, Dammam, Saudi Arabia
                            </div>
                        </div>
                    </div> -->
                    <div class="pickup-time-section">
                        <div class="heading">
                            <span>{{ $t('order-schedule') }}</span>
                        </div>
                        <div class="input-field">
                            <label for="">{{ $t('orderCreatedDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.ORDER_DATE }}</div>
                            </div>
                        </div>
                        <div class="input-field" v-if="order.COMPLETED_DATE">
                            <label for="">{{ $t('orderDeliveredDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.COMPLETED_DATE }}
                                </div>
                            </div>
                        </div>
                        <div class="input-field" v-else-if="order.CANCELLATION_DATE">
                            <label for="">{{ $t('orderCancellationDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.CANCELLATION_DATE }}
                                </div>
                            </div>
                        </div>
                        <div class="input-field" v-else-if="order.REJECTION_DATE && orderStatus === 'rejected'">
                            <label for="">{{ $t('orderRejectionDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.REJECTION_DATE }}
                                </div>
                            </div>
                        </div>
                        <div class="input-field" v-else-if="order.SCHEDULE_DATE">
                            <label for="">{{ $t('orderScheduleDateTime') }}</label>
                            <div class="field-part">
                                <div class="input">{{ order.SCHEDULE_DATE }}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="payment-summary">
                        <div class="heading">
                            <span>{{ $t('Order Summary') }}</span>
                        </div>

                        <div class="summary-items w300">
                            <div class="particular-summary-item" v-for="(summary, index) of summary"
                                :class="{ divider: index == 3 }">
                                <div class="item-name">
                                    <span>{{ $t(summary.title) }}</span>
                                </div>
                                <div class="item-amount">
                                    <span>{{ summary.amount }}</span>
                                </div>
                            </div>
                            <div class="total-amount w500">
                                <div class="title">
                                    <span>{{ $t("total-amount") }}</span>
                                </div>
                                <div class="amount">
                                    <span dir="ltr">
                                        <img src="../../assets/images/pharmacy/Riyal_white.svg" alt="">
                                        {{ totalAmount }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>



            </div>
            <div class="content-section-right-part">
                <div class="chat-section" v-if="isChatOpen">
                    <div class="heading">
                        <span>{{ $t('chats') }}</span>
                    </div>

                    <div class="chat-wrapper">
                        <div class="particular-chat" v-for="message of messages">
                            <div class="chat-header">
                                <div class="profile-image">
                                    <img :src="getSenderProfilePic(message.SENDER)" @error="setPlaceholderProfilePic">
                                </div>
                                <div class="personal-detail w300">
                                    <div class="account-name">{{ message.SENDER.name }}</div>
                                    <div class="online-status">{{ message.CREATED_AT }}</div>
                                </div>
                            </div>

                            <div class="message-section w300">
                                <div class="message">
                                    {{ message.MESSAGE_TEXT }}
                                </div>
                                <div class="images" v-if="message.IMAGES.length">
                                    <div class="images-wrapper">
                                        <div class="particular-prescription" v-for="(image, index) of message.IMAGES">
                                            <div class="presc-image"
                                                @click="handleOpenPrescription(image, message.IMAGES)">
                                                <img :src="image" @error="setPlaceholderPrescriptionPic">
                                            </div>
                                            <!-- <div class="delete-icon">
                                                <img src="../../assets/images/pharmacy/delete-icon.svg" alt="">
                                            </div> -->
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>



                        <div class="particular-chat" v-if="canSendMessage()">
                            <div class="chat-header">
                                <div class="profile-image">
                                    <img :src="getSenderProfilePic(myUser)" @error="setPlaceholderProfilePic">
                                </div>
                                <div class="personal-detail w300">
                                    <div class="account-name">{{ myUser.name }}</div>
                                </div>
                            </div>

                            <div class="message-section w300">
                                <div class="images" v-if="formData.prescriptions.length">
                                    <div class="images-wrapper">
                                        <div class="particular-prescription"
                                            v-for="(image, index) of formData.prescriptions">
                                            <div class="presc-image" @click="goToPrescription(image)">
                                                <img :src="image.url" @error="setPlaceholderPrescriptionPic">
                                            </div>
                                            <div class="delete-icon">
                                                <img src="../../assets/images/pharmacy/delete-icon.svg"
                                                    @click="onDeletePrescription(index)">
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="chat-input-bar">
                                    <label class="attach-btn" for="prescription">
                                        <i class="fa fa-paperclip"></i>
                                        <span>{{ $t('attachLayout') }}</span>
                                        <input type="file" style="display: none;" id="prescription"
                                            @change="handleUploadPrescription($event)">
                                    </label>
                                    <input class="message-input" type="text" v-model="formData.message_text"
                                        :placeholder="$t('writeYourMsgHere')" @keyup.enter="sendMessage" />
                                    <button class="send-btn" @click="sendMessage">
                                        <i class="fa fa-play"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <template v-else>
                    <template v-if="!showCancelForm">
                        <div class="delivery-address-section" v-if="showOrderAddress()">
                            <div class="delivery-address-header">
                                <div class="heading">
                                    <span>{{ $t('delivery-address') }}</span>
                                </div>
                            </div>

                            <div class="address-detail">
                                <div class="region-name">
                                    <span>{{ order.ADDRESS.ADDRESS_NAME }}</span>
                                </div>
                                <div class="street-address w300">
                                    {{ order.ADDRESS.ADDRESS }}
                                </div>
                            </div>
                        </div>



                          <div class="delivery-address-header" v-if="order.CANCELLATION_REASON" >
                                <div class="heading">
                                    <span>{{ $t('cancellation-reason') }}</span>
                                </div>
                            </div>
                             <div class="address-detail" v-if="order.CANCELLATION_REASON">
                                <div class="region-name">
                                    <span>{{ order.CANCELLATION_REASON }}</span>
                                </div>
                                <div class="street-address w300">
                                    {{ order.CANCELLATION_MESSAGE}}
                                </div>
                            </div>

                        <div class="pickup-time-section">
                            <div class="heading">
                                <span>{{ $t('order-schedule') }}</span>
                            </div>
                            <div class="input-field">
                                <label for="">{{ $t('orderCreatedDateTime') }}</label>
                                <div class="field-part">
                                    <div class="input">{{ order.ORDER_DATE }}</div>
                                </div>
                            </div>
                            <div class="input-field" v-if="order.COMPLETED_DATE">
                                <label for="">{{ $t('orderDeliveredDateTime') }}</label>
                                <div class="field-part">
                                    <div class="input">{{ order.COMPLETED_DATE }}
                                    </div>
                                </div>
                            </div>
                            <div class="input-field" v-else-if="order.CANCELLATION_DATE">
                                <label for="">{{ $t('orderCancellationDateTime') }}</label>
                                <div class="field-part">
                                    <div class="input">{{ order.CANCELLATION_DATE }}
                                    </div>
                                </div>
                            </div>
                            <div class="input-field" v-else-if="order.REJECTION_DATE && orderStatus === 'rejected'">
                                <label for="">{{ $t('orderRejectionDateTime') }}</label>
                                <div class="field-part">
                                    <div class="input">{{ order.REJECTION_DATE }}
                                    </div>
                                </div>
                            </div>
                            <div class="input-field" v-else-if="order.SCHEDULE_DATE">
                                <label for="">{{ $t('orderScheduleDateTime') }}</label>
                                <div class="field-part">
                                    <div class="input">{{ order.SCHEDULE_DATE }}
                                    </div>
                                </div>
                            </div>
                            <div class="input-field" v-if="order.SPECIAL_INSTRUCTIONS">
                                <label for="">{{ $t('specialInstructions') }}</label>
                                <div class="field-part">
                                    <textarea class="text-area" v-model="order.SPECIAL_INSTRUCTIONS"
                                        disabled></textarea>
                                </div>
                            </div>
                            <div class="input-field" v-if="order.PICKUP_DELIVERY_IMAGE">
                                <label for="">{{ $t('specialInstructionImage') }}</label>
                                <div class="prescriptions-list">
                                    <div class="particular-prescription">
                                        <div class="presc-image" @click="handleOpenPrescription(order.PICKUP_DELIVERY_IMAGE, [order.PICKUP_DELIVERY_IMAGE])">
                                            <img :src="getPharmacyImageUrl(order.PICKUP_DELIVERY_IMAGE)" @error="setPlaceholderPrescriptionPic">
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="input-field">
                                <label for="">{{ $t('paymentMethod') }}</label>
                                <div class="field-part">
                                    <div class="input" style="text-transform: uppercase;">{{ paymentMethodDisplay }}
                                    </div>
                                </div>
                            </div>
                            <div class="input-field" v-if="order.PRESCRIPTIONS && order.PRESCRIPTIONS.length">
                                <label for="">{{ $t('Prescriptions') }}</label>
                                <div class="prescriptions-list">
                                    <div class="particular-prescription" v-for="presc in order.PRESCRIPTIONS" :key="presc.ID">
                                        <div class="presc-image" @click="handleOpenPrescription(presc.IMAGE_URL, order.PRESCRIPTIONS.map(p => p.IMAGE_URL))">
                                            <img :src="getPharmacyImageUrl(presc.IMAGE_URL)" @error="setPlaceholderPrescriptionPic">
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="payment-summary">
                            <div class="heading">
                                <span>{{ $t('Order Summary') }}</span>
                            </div>
                            <div class="summary-items w300">
                                <div class="particular-summary-item" v-for="(summary, index) of summary"
                                    :class="{ divider: index == 3 }">
                                    <div class="item-name">
                                        <span>{{ $t(summary.title) }}</span>
                                    </div>
                                    <div class="item-amount">
                                        <span>{{ summary.amount }}</span>
                                    </div>
                                </div>
                                <div class="total-amount w500">
                                    <div class="title">
                                        <span>{{ $t("total-amount") }}</span>
                                    </div>
                                    <div class="amount">
                                        <span dir="ltr">
                                            <img src="../../assets/images/pharmacy/Riyal_white.svg" alt="">
                                            {{ totalAmount }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>



                    </template>

                    <div class="cancel-reason-section" v-else>
                        <div class="heading">
                            <span>{{ $t('select-any-reason') }}</span>
                        </div>

                        <div class="options-wrapper">
                            <div class="particular-option w300" v-for="reason of cancellationReasons">
                                <div class="checkbox-field">
                                    <input type="checkbox" :id="reason.title" :checked="reason.title === cancelReason"
                                        @change="handleChangeCancelReason(reason.title)"
                                        :readonly="reason.title === cancelReason">
                                </div>
                                <label :for="reason.title">{{ $t(reason.title) }}</label>
                            </div>
                        </div>

                        <div class="other-reason-field" v-if="cancelReason === 'other'">
                            <textarea :placeholder="$t('writeYourissue')" name="" id="" rows="7"
                                v-model="cancelDescription"></textarea>
                        </div>
                    </div>

                    <div class="cancel-btn" v-if="canCancelOrder()">
                        <button @click="cancelOrder()" v-if="orderStatus == 'active' || orderStatus == 'preOrder'">{{
                            $t('cancelOrder')
                            }}</button>
                    </div>
                </template>

    </div>
    <template v-if="openConsultDoctorDialog">
        <ConsultDoctor @close="toggleConsultDoctorDialog" />
    </template>
    <template v-if="showImagePreview">
        <ImagePreview :imageToPreviewFirst="imageToPreview" :images="imagesListToPreview"
            @on-close="toggleImagePreview" />
    </template>
    <template v-if="showReviewDialog">
        <ProductReview :product="productToReview" @onClose="handleCloseReviewDialog" />
    </template>
</div>
</div>
</template>

<script>
import ConsultDoctor from "../../components/pharmacy/dialogs/consult-doctor.vue";
import ProductReview from "../../components/pharmacy/dialogs/product-review.vue";
import ImagePreview from "../../components/pharmacy/image-preview.vue";
import { CHAT_TYPES, OFFER_TYPES, ORDER_MODES, ORDER_STATUSES, PAYMENT_GATEWAYS, getCouponMinProductQuantityForDisplay } from "../../constants/epharmacy";
import { EPharmacyService, userService } from "../../services";
export default {
    components: {
        ConsultDoctor,
        ImagePreview,
        ProductReview
    },
    name: 'order-detail',
    data() {
        return {
            message: '',
            formData: {
                message_text: '',
                prescriptions: []
            },
            showImagePreview: false,
            imageToPreview: null,
            imagesListToPreview: [],
            isMessageSent: true,
            openConsultDoctorDialog: false,
            isLoading: false,
            unreadCount: 0,
            messages: [],
            progresses: [
                {
                    title: 'order-placed',
                    description: 'weHaveReceivedYourOrder',
                    status: 'done',
                    date: '',
                    time: '',
                    log: 'order_placed'
                },
                {
                    title: 'order-confirmed',
                    description: 'weHaveBeenConfirmed',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'order_confirmed'
                },
                {
                    title: 'order-processed',
                    description: 'weArePreparingYourOrder',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'order_processed'
                },
                {
                    title: 'ready-to-ship',
                    description: 'yourOrderIsReadyForShipping',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'ready_to_ship'
                },
                {
                    title: 'outForDelivery',
                    description: 'yourOrderIsOutForDelivery',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'out_for_delivery'
                },
                {
                    title: 'arrived',
                    description: 'theRiderIsArrivedForDelivery',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'arrived'
                },
                {
                    title: 'delivered',
                    description: 'yourOrderHasBeenDelivered',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'delivered'
                },
            ],
            preOrderProgresses: [
                {
                    title: 'order-placed',
                    description: 'weHaveReceivedYourOrder',
                    status: 'done',
                    date: '',
                    time: '',
                    log: 'order_placed'
                },
                {
                    title: 'order-confirmed',
                    description: 'weHaveBeenConfirmed',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'order_confirmed'
                },
                {
                    title: 'delivered',
                    description: 'yourOrderHasBeenDelivered',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'delivered'
                },
            ],
            pickupProgresses: [
                {
                    title: 'order-placed',
                    description: 'weHaveReceivedYourOrder',
                    status: 'done',
                    date: '',
                    time: '',
                    log: 'order_placed'
                },
                {
                    title: 'order-confirmed',
                    description: 'weHaveBeenConfirmed',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'order_confirmed'
                },
                {
                    title: 'order-processed',
                    description: 'weArePreparingYourOrder',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'order_processed'
                },
                {
                    title: 'readyForPickup',
                    description: 'yourOrderIsReadyForPickup',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'ready_for_pickup'
                },
                {
                    title: 'picked',
                    description: 'yourOrderHasBeenPicked',
                    status: 'pending',
                    date: '',
                    time: '',
                    log: 'picked'
                }
            ],
            summaryItems: [
                { title: 'subTotalExcelVat', amount: 0 },
                { title: 'totalVat', amount: 0 },
                { title: 'subTotalInclVat', amount: 0 },
                { title: 'couponDiscount', amount: 0 },
                { title: 'deliveryCharges', amount: 0 },
                // { title: 'fastDeliveryCharges', amount: 0 },
            ],
            cancelReason: '',
            cancelDescription: '',
            order: {},
            orderChat: [],
            isChatOpen: false,
            orderId: null,
            cancellationReasons: [
                // { title: 'select-any-reason' },
                { title: 'wrong-item-order' },
                { title: 'doctor-change-prescription' },
                { title: 'order-too-many-medicine' },
                { title: 'dont-know' },
                { title: 'other' },
            ],
            totalAmount: 0,
            orderStatus: '',
            showCancelForm: false,
            showReviewDialog: false,
            productToReview: null
        }
    },
    methods: {
          toggleImagePreview(imageToPreview) {
      this.showImagePreview = !this.showImagePreview;
      this.imageToPreview = this.getPharmacyImageUrl(imageToPreview);
      this.imagesListToPreview = [this.getPharmacyImageUrl(imageToPreview)];
    },
        cancelOrder() {
            if (this.showCancelForm) {
                this.handleCancelOrder();
            } else {
                this.showCancelForm = true;
            }
        },
        canCancelOrder() {
            const statuses = [
                ORDER_STATUSES.OPEN_ORDER,
                ORDER_STATUSES.REJECTED,
            ]
            return statuses.includes(this.order.STATUS);
        },
        toggleConsultDoctorDialog() {
            this.openConsultDoctorDialog = !this.openConsultDoctorDialog;
        },
        handleCloseReviewDialog(review = null) {
            if (review) {
                const index = this.order.ITEMS.findIndex(p => p.ID == this.productToReview.ID);
                this.order.ITEMS[index].PRODUCT_RATINGS = review;
                this.order = { ...this.order };
            }
            this.showReviewDialog = false;
            this.productToReview = null;
        },
        handleOpenReviewDialog(product) {
            this.productToReview = product;
            this.showReviewDialog = true;
        },
        isProductRatingAdded(product) {
            return !!product.PRODUCT_RATINGS;
        },
        showOrderAddress() {
            return this.order.ADDRESS && this.isDeliveryOrder()
        },
        showOrderProgress() {
            const statuses = [
                ORDER_STATUSES.CANCELLED,
                ORDER_STATUSES.REJECTED
            ]
            return !statuses.includes(this.orderStatus) && !statuses.includes(this.order.STATUS);
        },
        isPreOrder() {
            return this.order.IS_PRE_ORDER_ITEM
        },
        isOrderCompleted() {
            return this.order.COMPLETED_DATE
        },
        isOfferProduct(product) {
            return product.OFFER;
        },
        getOfferTag(product) {
            if (product.OFFER.TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
                if (product.OFFER.DISCOUNT_TYPE === 'percentage') {
                    return `${product.OFFER.DISCOUNT_VALUE}% ${this.$t('off')}`;
                } else {
                    return `${this.formatProductPrice(product.OFFER.DISCOUNT_VALUE)} ${this.$t('off')}`;

                }
            } else if (product.OFFER.TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
                let tag = `<img src="${require('../../assets/images/pharmacy/Riyal_red.svg')}" alt="SAR" class="currency-icon" /> ${product.OFFER.DISCOUNT_VALUE}`;
                if (product.OFFER.DISCOUNT_TYPE === 'percentage') {
                    tag = `${product.OFFER.DISCOUNT_VALUE}%`;
                }
                tag += ` ${this.$t('offOnSecondPc')}`;
                return tag;
            } else if (product.OFFER.TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT) {
                return this.$t('specialOffer')
            } else {
                const result = (product.OFFER.TYPE || '').replace(/BUY_(\d+)_GET_(\d+)/, (_, x, y) => `${x} + ${y} ${this.$t('free')}`);
                return result;
            }
        },
        goToConsultPharmacist() {
            // const number = '+966920022920';
            window.open(`https://wa.me/message/ULQFIEDVSASJB1`, '_blank')
        },
        hasSomeDiscount(product) {
            return this.isOfferProduct(product) && product.TOTAL_PRICE !== product.ACTUAL_TOTAL_PRICE
        },
        hasProductCoupon(product) {
            // Check if product has a coupon applied
            return product.COUPON_CODE !== null && product.COUPON_CODE !== undefined && product.COUPON_CODE !== '';
        },
        orderLineCouponMinQty(product) {
            if (!this.hasProductCoupon(product)) return null;
            return getCouponMinProductQuantityForDisplay(product);
        },
        canGoToOffer(product) {
            return product.OFFER.TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT
        },
        goToOfferDetail(product) {
            if (this.canGoToOffer(product)) {
                const offer = product.OFFER;
                this.$router.push({ name: 'Offer Detail', query: { offer: JSON.stringify(offer) } });
            }
        },
        goBack() {
            const orderTab = this.$route.query.status;
            this.$router.push({ name: 'My Account', query: { orderTab } });
        },
        canSendMessage() {
            const lastMessage = this.messages[this.messages.length - 1];
            if (lastMessage) {
                return lastMessage && !this.isMyMessage(lastMessage.SENDER.id);
            } else if (!this.messages.length) {
                return true;
            } else {
                return false;
            }
        },
        getOrderById() {
            this.setLoadingState(true);
            EPharmacyService.getUserOrderById(this.orderId).then((resp) => {
                const { status = false, data: order = {} } = resp.data || {};
                if (status) {
                    this.order = order;
                    this.order.COUPON_DISCOUNT = (this.order.COUPON_DISCOUNT || 0) + (this.order.TOTAL_PRODUCT_COUPON_DISCOUNT || 0);
                    this.order.ORDER_DATE = this.formatDateTime(this.order.ORDER_DATE, false);
                    if (this.order.SCHEDULE_DATE) this.order.SCHEDULE_DATE = this.formatDateTime(this.order.SCHEDULE_DATE, false);
                    if (this.order.COMPLETED_DATE) this.order.COMPLETED_DATE = this.formatDateTime(this.order.COMPLETED_DATE, false);
                    if (this.order.REJECTION_DATE) this.order.REJECTION_DATE = this.formatDateTime(this.order.REJECTION_DATE, false);
                    if (this.order.CANCELLATION_DATE) this.order.CANCELLATION_DATE = this.formatDateTime(this.order.CANCELLATION_DATE, false);
                    if (this.order.STATUS === ORDER_STATUSES.REJECTED) this.getOrderChat(true);
                    const logs = this.order.LOGS;
                    if (this.isPickupOrder()) {
                        this.pickupProgresses[0].date = this.getDateFromFormattedString(this.order.ORDER_DATE, 'DD/MM/YYYY hh:mm A');
                        this.pickupProgresses[0].time = this.getTimeFromFormattedString(this.order.ORDER_DATE, 'DD/MM/YYYY hh:mm A');
                        this.pickupProgresses.forEach((progress, index) => {
                            const log = logs.find(l => l.ACTION === progress.log);
                            if (log) {
                                log.UPDATED_AT = this.dateFormatter(log.UPDATED_AT, false)
                                progress.status = 'done';
                                progress.date = this.getDateFromFormattedString(log.UPDATED_AT);
                                progress.time = this.getTimeFromFormattedString(log.UPDATED_AT);
                                // if (index !== this.pickupProgresses.length - 1) this.pickupProgresses[index + 1].status = 'active'
                            }
                        })
                    } else if (this.isPreOrder()) {
                        this.preOrderProgresses[0].date = this.getDateFromFormattedString(this.order.ORDER_DATE, 'DD/MM/YYYY hh:mm A');
                        this.preOrderProgresses[0].time = this.getTimeFromFormattedString(this.order.ORDER_DATE, 'DD/MM/YYYY hh:mm A');
                        this.preOrderProgresses.forEach((progress, index) => {
                            const log = logs.find(l => l.ACTION === progress.log);
                            if (log) {
                                log.UPDATED_AT = this.dateFormatter(log.UPDATED_AT, false)
                                progress.status = 'done';
                                progress.date = this.getDateFromFormattedString(log.UPDATED_AT);
                                progress.time = this.getTimeFromFormattedString(log.UPDATED_AT);
                                // if (index !== this.preOrderProgresses.length - 1) this.preOrderProgresses[index + 1].status = 'active'
                            }
                        })
                    } else {
                        this.progresses[0].date = this.getDateFromFormattedString(this.order.ORDER_DATE, 'DD/MM/YYYY hh:mm A');
                        this.progresses[0].time = this.getTimeFromFormattedString(this.order.ORDER_DATE, 'DD/MM/YYYY hh:mm A');
                        this.progresses.forEach((progress, index) => {
                            const log = logs.find(l => l.ACTION === progress.log);
                            if (log) {
                                log.UPDATED_AT = this.dateFormatter(log.UPDATED_AT, false)
                                progress.status = 'done';
                                progress.date = this.getDateFromFormattedString(log.UPDATED_AT);
                                progress.time = this.getTimeFromFormattedString(log.UPDATED_AT);
                                // if (index !== this.progresses.length - 1) this.progresses[index + 1].status = 'active'
                            }
                        })
                    }

                    this.order.ITEMS = this.order.ITEMS.map((item) => {
                        if (item.IS_COMBO) {
                            item.PRODUCT_NAME_AR = item.TITLE_AR;
                            item.PRODUCT_NAME_EN = item.TITLE;
                            item.QUANTITY /= (item.BUY_PRODUCT_QUANTITY + item.FREE_PRODUCT_QUANTITY);
                            item.TOTAL_PRICE = item.BUY.TOTAL_PRICE + item.FREE.TOTAL_PRICE;
                            item.BUY.ACTUAL_TOTAL_PRICE += item.BUY.ACTUAL_TOTAL_PRICE * (item.BUY.VAT_PERCENTAGE ? item.BUY.VAT_PERCENTAGE / 100 : 0);
                            item.FREE.ACTUAL_TOTAL_PRICE += item.FREE.ACTUAL_TOTAL_PRICE * (item.FREE.VAT_PERCENTAGE ? item.FREE.VAT_PERCENTAGE / 100 : 0);
                            item.ACTUAL_TOTAL_PRICE = item.BUY.ACTUAL_TOTAL_PRICE + item.FREE.ACTUAL_TOTAL_PRICE;
                        } else if (item.OFFER && item.OFFER.TYPE) {
                            item.ACTUAL_TOTAL_PRICE += item.ACTUAL_TOTAL_PRICE * (item.VAT_PERCENTAGE ? item.VAT_PERCENTAGE / 100 : 0)
                        }

                        return item;
                    })
                    this.totalAmount = this.formatProductPrice(this.order.AMOUNT)
                }
            }).finally(() => this.setLoadingState(false))
        },
        isPickupOrder() {
            return this.order.ORDER_MODE === ORDER_MODES.REGULAR_PICKUP || this.order.ORDER_MODE === ORDER_MODES.PICKUP_NOW
        },
        goToPrescription(path) {
            window.open(path, '_blank');
        },
        markOrderChatAsRead() {
            EPharmacyService.markOrderChatAsRead(this.orderId, CHAT_TYPES.REJECTED).then((resp) => {
                const { status = false } = resp.data || {};
                if (status) {
                    this.triggerMarkAsReadListener();
                }
            })
        },
        getOrderChat(isInitial = false) {
            if (isInitial) this.isLoading = true;
            EPharmacyService.getOrderChat(this.orderId).then((resp) => {
                this.isLoading = false;
                const { status = false, data = {} } = resp.data || {};
                if (status) {
                    if (this.messages.length !== data.items.length) {
                        if (!isInitial) this.markOrderChatAsRead();
                        this.messages = data.items.map((message) => {
                            const { first_name = '', family_name = '' } = message.SENDER || {};
                            message.SENDER.name = `${first_name} ${family_name}`;
                            if (message.IMAGES) {
                                const images = JSON.parse(message.IMAGES);
                                message.IMAGES = images.map(i => this.getPharmacyImageUrl(i));
                            } else {
                                message.IMAGES = [];
                            }
                            message.CREATED_AT = this.formatDateTime(message.CREATED_AT, false);
                            return message;
                        });
                    }
                }
            }).catch(() => this.isLoading = false)
        },
        sendMessage() {
            if (this.formData.message_text) {
                this.isMessageSent = false;
                const body = new FormData();
                body.append('type', CHAT_TYPES.REJECTED)
                for (let key in this.formData) {
                    if (key === 'prescriptions') {
                        this.formData[key].map(i => body.append(key, i.file));
                    } else {
                        body.append(key, this.formData[key]);
                    }
                }
                this.messages.push({
                    MESSAGE_TEXT: this.formData.message_text,
                    IMAGES: this.formData.prescriptions.map(p => p.url),
                    SENDER: this.myUser,
                    CREATED_AT: this.formatDateTime(new Date(), false),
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
        resetMessageForm() {
            this.formData.message_text = '';
            this.formData.prescriptions = [];
        },
        onDeletePrescription(index) {
            this.formData.prescriptions.splice(index, 1);
        },
        removeUnreadCountQuery() {
            const query = this.$route.query;
            if (query.unreadCount) {
                this.$router.push({ query: { ...query, unreadCount: 0 } });
            }
        },
        toggleChat() {
            this.isChatOpen = !this.isChatOpen;
            if (this.isChatOpen) {
                this.unreadCount = 0;
                this.removeUnreadCountQuery();
                this.markOrderChatAsRead();
            }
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
            return userId === this.myUser.id;
        },
        getSenderProfilePic(sender) {
            if (this.isMyMessage(sender.id)) {
                return this.myUser.photo ? this.getPharmacyImageUrl(this.myUser.photo.path) : require('../../assets/images/other-images/blank-profile.webp')
            } else {
                return sender.photo ? this.getPharmacyImageUrl(sender.photo.path) : require('../../assets/images/other-images/blank-profile.webp')
            }
        },
        handleChangeCancelReason(reason) {
            this.cancelReason = reason;
            this.cancelDescription = '';
        },
        handleCancelOrder() {
            if (this.cancelReason) {
                if (this.cancelReason === 'other' && !this.cancelDescription) {
                    this.warningToast(this.$t('cancelDescriptionRequired'));
                } else {
                    const body = { CANCELLATION_REASON: this.cancelReason === 'other' ? this.cancelDescription : this.cancelReason, BRANCH_ID: this.order.BRANCH.ID };
                    this.cancelUserOrder(body);
                }
            } else {
                this.warningToast(this.$t('cancelDescriptionRequired'));
            }
        },
        cancelUserOrder(body) {
            EPharmacyService.cancelUserOrder(this.orderId, body).then((resp) => {
                const { status } = resp.data;
                if (status) {
                    this.successToast(this.$t('orderCancelledSuccessfully'));
                    this.$router.back();
                }
            })
        },
        isOrderRejected() {
            return this.order.STATUS === ORDER_STATUSES.REJECTED;
        },
        isDeliveryOrder() {
            const statuses = [
                ORDER_MODES.FAST_DELIVERY,
                ORDER_MODES.NORMAL_DELIVERY
            ]
            return statuses.includes(this.order.ORDER_MODE);
        },
        isFastDeliveryOrder() {
            return this.order.ORDER_MODE === ORDER_MODES.FAST_DELIVERY
        },
        unsubscribeMessageLitener() {
            if (this.messageListener) {
                window.removeEventListener('foreground-message', this.messageListener);
            }
        },
        listenForegroundMessages() {
            this.messageListener = ({ detail: payload }) => {
                const { notification = {} } = payload || {};
                const { body = '' } = notification;
                if (Notification.permission === 'granted') {
                    if (Object.keys(notification)) {
                        let orderId;
                        const engRegex = /^You have a new message regarding order #(\d+)\. Please check the chat for details\.$/;
                        const arRegex = /^لديك رسالة جديدة بخصوص الطلب رقم #?(\d+)\. يرجى مراجعة المحادثة للمزيد من التفاصيل\.$/;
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

            window.addEventListener('foreground-message', this.messageListener);
        },
    },
    computed: {
        orderProgress() {
            return this.isPickupOrder() ? this.pickupProgresses : this.isPreOrder() ? this.preOrderProgresses : this.progresses;
        },
        isCodOrder() {
            return this.order.PAYMENT_GATEWAY === PAYMENT_GATEWAYS.COD;
        },
        isCopOrder() {
            return this.order.PAYMENT_GATEWAY === PAYMENT_GATEWAYS.COP;
        },
        paymentMethodDisplay() {
            if (this.isCodOrder) {
                return this.$t('cashOnDelivery');
            } else if (this.isCopOrder) {
                return this.$t('payAtPickup');
            }else if (this.order.PAYMENT_GATEWAY === PAYMENT_GATEWAYS.HYPERPAY) {
                return this.$t('credit/debitCard');
            }
            return this.order.PAYMENT_GATEWAY;
        },

     summary() {
    const summaryItems = [...this.summaryItems.map(i => ({ ...i }))];

    const subtotalExclVat = Number(this.order.exclusiveVat) || 0;
    const subtotalInclVat = Number(this.order.includingVat) || 0;
    const totalVat = Number(this.order.totalVat) || 0;
    const couponDiscount = Number(this.order.totalCouponDiscount) || 0;
    const shippingCharges = Number(this.order.shippingCharges) || 0;

    // Assign values according to your summaryItems order
    summaryItems[0].amount = subtotalExclVat;      // Subtotal Excl VAT
    summaryItems[1].amount = totalVat;      // Subtotal Incl VAT
    summaryItems[2].amount = subtotalInclVat;             // Total VAT
    summaryItems[3].amount = couponDiscount;       // Coupon
    summaryItems[4].amount = shippingCharges;      // Shipping

    // Remove coupon row if zero
    if (!couponDiscount) {
        const index = summaryItems.findIndex(i => i.title === 'Coupon Discount');
        if (index !== -1) summaryItems.splice(index, 1);
    }

    // Remove fast shipping row if not exists (if you still have it)
    if (!this.order.fastShippingCharges) {
        summaryItems.splice(5, 1);
    }

    // Format amounts
    return summaryItems.map(i => ({
        ...i,
        amount: this.formatProductPrice(i.amount)
    }));
}
,



        // summary() {
        //     const summaryItems = [...this.summaryItems.map(i => ({ ...i }))];
            
        //     // Calculate subtotals from items (same as cart calculation)
        //     // Price after offers but before coupon = TOTAL_PRICE + COUPON_DISCOUNT_APPLIED
        //     let totalAmountExcelVat = 0;
        //     let totalVatAmount = 0;
            
        //     if (this.order.ITEMS && this.order.ITEMS.length > 0) {
        //         this.order.ITEMS.forEach((item) => {
        //             // Price after offer but before coupon = Final price + coupon discount applied
        //             const priceAfterOfferBeforeCoupon = (item.TOTAL_PRICE || 0) + (item.COUPON_DISCOUNT_APPLIED || 0);
        //             const itemVatAmount = item.VAT_AMOUNT || 0;
                    
        //             // Add to totals (same calculation as cart)
        //             totalAmountExcelVat += priceAfterOfferBeforeCoupon - itemVatAmount;
        //             totalVatAmount += itemVatAmount;
        //         });
        //     } else {
        //         // Fallback: use ACTUAL_AMOUNT if items not available
        //         totalAmountExcelVat = this.order.ACTUAL_AMOUNT - this.order.VAT_AMOUNT;
        //         totalVatAmount = this.order.VAT_AMOUNT;
        //     }
            
        //     // Subtotal (Excel. VAT) = Price after offers, before coupon, without VAT
        //     summaryItems[0].amount = totalAmountExcelVat;
            
        //     // Subtotal (Incl. VAT) = Price after offers, before coupon, with VAT
        //     summaryItems[1].amount = totalVatAmount + totalAmountExcelVat;
            
        //     // Total VAT
        //     summaryItems[2].amount = totalVatAmount;
            
        //     summaryItems[3].amount = this.order.COUPON_DISCOUNT;
            
        //     summaryItems[4].amount = this.order.SHIPPING_CHARGES
        //     // summaryItems[5].amount = this.order.FAST_SHIPPING_CHARGES;

        //     // if (this.isDeliveryOrder()) {
        //     //     if (this.order.TOTAL_DISTANCE > this.order.DELIVERY_BASE_DISTANCE) {
        //     //         let deliveryAmount = this.order.SHIPPING_CHARGES;
        //     //         const rem = this.order.TOTAL_DISTANCE - this.order.DELIVERY_BASE_DISTANCE;
        //     //         const div = Math.ceil(rem / this.order.DELIVERY_EXTRA_DISTANCE_RATE);
        //     //         deliveryAmount += div * this.order.DELIVERY_EXTRA_AMOUNT;
        //     //         summaryItems[4].amount = deliveryAmount;
        //     //     }
        //     // }
        //     if (!this.order.FAST_SHIPPING_CHARGES) summaryItems.splice(5, 1)

        //     // Hide coupon discount if it's 0
        //     if (!this.order.COUPON_DISCOUNT) {
        //         const couponIndex = summaryItems.findIndex(item => item.title === 'Coupon Discount');
        //         if (couponIndex !== -1) {
        //             summaryItems.splice(couponIndex, 1);
        //         }
        //     }

        //     summaryItems.map(i => {
        //         i.amount = this.formatProductPrice(i.amount);
        //         return i;
        //     })

        //     return summaryItems;
        // },
        showReviewBtn() {
            const statuses = [
                ORDER_STATUSES.DELIVERED,
                ORDER_STATUSES.PICKED,
            ]
            return this.order && statuses.includes(this.order.STATUS);
        }
    },
    beforeDestroy() {
        this.unsubscribeMessageLitener();
    },
    mounted() {
        const { id: orderId = null, unreadCount = 0, isChatOpen = false } = this.$route.query;
        this.orderId = orderId;
        this.unreadCount = unreadCount ? +unreadCount : 0;
        if (this.orderId) this.getOrderById();
        const { status: orderStatus } = this.$route.query;
        this.orderStatus = orderStatus;
        this.myUser = userService.currentUser();
        this.myUser.name = `${this.myUser.first_name} ${this.myUser.family_name}`;
        this.listenForegroundMessages();

        if (this.orderStatus === ORDER_STATUSES.REJECTED) {
            setTimeout(() => {
                this.isChatOpen = isChatOpen;
            }, 1000);
        }
    }
}
</script>

<style lang="scss" scoped>
.order-detail-main {
    width: var(--standard-width) !important;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2em;


    .img {
        width: 40px;
        cursor: pointer;
    }
    
    .offer-detail {
        font-size: 12px;
        font-weight: 400;
        color: #DB2D2D;

        &.link {
            cursor: pointer;
            text-transform: uppercase;
            text-decoration: underline;
        }
    }

    .dot {
        width: 18px;
        height: 18px;
        background: crimson;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 10px;
    }

    .payment-summary {
        border: 1px solid #6AB654;
        border-radius: 9px;
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: .5rem;

        .heading {
            font-size: 20px;
            font-weight: 400;
            color: white;
            background-color: #1E445C;
            border-radius: 9px 9px 0px 0px;
            padding: 10px 15px 10px 25px;

        }

        .summary-items {
            width: 100%;
            display: flex;
            flex-direction: column;

            .particular-summary-item {
                width: 100%;
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 16px;
                font-weight: 400;
                color: #1C1C27;
                // padding-inline: 15px;
                // padding-bottom: 10px;
                padding: 6px 15px 6px 25px;

                .item-name {
                    span {
                        font-size: 14px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                }

                .item-amount {
                    span {
                        font-size: 14px;
                        font-weight: 600;
                        color: #1E445C;
                    }


                }

            }

            .total-amount {
                width: 100%;
                display: flex;
                justify-content: space-between;
                color: white;
                background-color: #6AB654;
                font-size: 16px;
                font-weight: bold;
                border-radius: 0px 0px 9px 9px;
                padding: 10px 15px 10px 25px;


                @media screen and (max-width: 490px) {
                    font-size: 18px;
                }
            }
        }
    }

    .header-section {
        width: 100%;
        display: flex;
        justify-content: space-between;

        .back-navigation {
            display: flex;
            gap: 1em;
            align-items: center;
            cursor: pointer;

            .navigation-text {
                span {
                    font-size: 24px;
                    font-weight: 400;
                    color: var(--theme-default);
                }
            }

            .arrow-icon {
                padding-top: .4em;
            }
        }

        .heading {
            font-size: 24px;
            font-weight: 400;
            color: var(--theme-default);

            span.danger {
                color: #FF6B6B;
            }
        }
    }

    .content-section {
        width: 100%;
        display: flex;
        gap: 2em;

        @media(max-width: 800px) {
            flex-direction: column;
        }

        &-left-part {
            width: 50%;
            display: flex;
            flex-direction: column;
            gap: 1.5em;

            @media(max-width: 800px) {
                width: 100%;
            }

            .section-heading {
                color: #1E445C;
                font-size: 20px;
                font-weight: 400;
            }

            .rejection-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .heading-section {
                    span {
                        font-size: 24px;
                        font-weight: 400;
                        color: #FF6B6B;
                    }
                }

                .rejection-reasons {
                    display: flex;
                    flex-direction: column;

                    .title,
                    .reason {
                        font-size: 16px;
                        font-weight: 400;
                        color: #FF6B6B;
                    }

                    .title {
                        color: var(--theme-default);
                    }

                    .description {
                        padding-top: .5em;
                    }
                }

                .admin-support-section {
                    width: 100%;
                    padding: .5em 1em;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border: 1px solid #E2E8F0;
                    border-radius: 12px;
                    cursor: pointer;

                    &-left-part {
                        display: flex;
                        gap: 1.5em;
                        align-items: center;

                        .detail-part {
                            display: flex;
                            flex-direction: column;

                            .admin-support {
                                font-size: 16px;
                                font-weight: 400;
                                color: #1E445C;
                            }

                            .last-msg-time {
                                color: #808D9E;
                                font-size: 12px;
                                font-weight: 400;
                            }

                            .see-msgs {
                                font-size: 14px;
                                font-weight: 400;
                                color: var(--theme-default);
                                padding-top: .2em;
                            }
                        }
                    }

                    &-right-part {
                        .arrow-icon {
                            display: flex;
                            gap: .5em;
                            align-items: center;
                        }
                    }
                }

                .cant-decide-section {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5em;

                    .capsules-wrapper {
                        width: 100%;
                        display: flex;
                        gap: 1em;


                        .particular-capsule {
                            width: 50%;
                            height: 42px;
                            display: flex;
                            gap: .5em;
                            align-items: center;
                            justify-content: center;
                            border: 1px solid var(--theme-default);
                            border-radius: 200px;
                            cursor: pointer;


                            .icon-part {
                                img {
                                    width: 18px;
                                    height: 18px;
                                }
                            }

                            .title {
                                font-size: 14px;
                                font-weight: 600;
                                color: white;

                                // color: #1E445C;
                            }
                        }

                        .green {
                            background-color: #6AB654;
                        }

                        .blue {
                            background-color: #1E445C;
                        }

                    }
                }
            }

            .order-progress-section {
                .progress-wrapper {
                    display: flex;
                    flex-direction: column;

                    .particular-progress {
                        display: flex;
                        gap: 1.5em;

                        &-left-part {
                            display: flex;
                            gap: 3em;

                            .progress-date {
                                width: 40px;
                                color: var(--theme-default);
                                font-size: 14px;
                                font-weight: 400;
                                margin-top: -.5em;

                            }

                            .progress-box {
                                display: flex;
                                flex-direction: column;
                                align-items: center;

                                &.active {
                                    margin-left: -4px;

                                    .circle-wrapper {
                                        width: 24px;
                                        height: 24px;
                                        display: flex;
                                        justify-content: center;
                                        align-items: center;
                                        border-radius: 50%;
                                        border: 1px solid var(--theme-default);
                                    }
                                }

                                &.pending {
                                    .circle-wrapper {
                                        .circle {
                                            background: #1E445C;
                                        }
                                    }
                                }

                                .circle-wrapper {
                                    .circle {
                                        width: 16px;
                                        height: 16px;
                                        border-radius: 50%;
                                        background: var(--theme-default);
                                    }
                                }

                                .line {
                                    height: 80px;
                                    border-left: 2px solid var(--theme-default);

                                    &.pending {
                                        border-left: 2px solid #1E445C;
                                    }
                                }
                            }
                        }

                        &-right-part {
                            display: flex;
                            flex-direction: column;
                            margin-top: -.6em;

                            &.pending {
                                .progress-name {
                                    color: #808D9E;
                                }
                            }

                            .progress-name {
                                font-size: 16px;
                                font-weight: 400;
                                color: #313131;
                            }

                            .description {
                                font-size: 14px;
                                font-weight: 400;
                                color: #808D9E;
                            }
                        }
                    }
                }
            }

            .products-listing {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;
                padding-top: 2em;

                .heading {
                    font-size: 20px;
                    font-weight: 400;
                    color: #1E445C;
                }

                .particular-product {
                    width: 100%;
                    border: 1px solid #E2E8F0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1em 1.5em;
                    border-radius: 12px;

                    .product-detail {
                        display: flex;
                        gap: 1em;
                        align-items: center;

                        .product-image {
                            width: 70px;
                            height: 65px;
                            display: flex;
                            align-items: center;

                            img {
                                max-width: 100%;
                                max-height: 100%;
                            }
                        }

                        .product-desc {
                            display: flex;
                            flex-direction: column;
                            /* gap: .5em; */

                            .product-title {
                                font-size: 14px;
                                font-weight: 400;
                                color: #1E445C;
                            }

                            .product-price {
                                font-size: 16px;
                                font-weight: 400;
                                color: var(--theme-default);
                                display: flex;
                                gap: .5em;

                                span.obselete {
                                    color: lightgray;
                                    text-decoration: line-through;
                                }
                            }

                            .product-coupon-field {
                                margin-top: 0.5em;
                                width: 100%;

                                .coupon-min-quantity-note {
                                    font-size: 12px;
                                    font-weight: 500;
                                    color: #1e445c;
                                    margin-bottom: 0.4em;
                                }

                                .field-container {
                                    width: 100%;
                                    display: flex;
                                    align-items: center;
                                    gap: 10px;

                                    .field-part {
                                        flex: 1;
                                        height: 45px;
                                        border: 1px solid #e2e8f0;
                                        padding: 0.1em 0.1em 0.1em 1em;
                                        border-radius: 10px;

                                        &.readonly {
                                            border: 1px dashed #e2e8f0;
                                            background: #f9f9f9;
                                            cursor: not-allowed;
                                        }
                                   
                                        input {
                                            border: none;
                                            outline: none;
                                            width: 100%;
                                            height: 100%;
                                            background: transparent;
                                            color: #1c1c27;
                                            font-size: 14px;
                                            border-radius: 10px;

                                            &:read-only {
                                                cursor: not-allowed;
                                            }
                                        }
                                    }

                                    .apply-btn {
                                        text-transform: uppercase;
                                        font-size: 14px;
                                        font-weight: 400;
                                        border: none;
                                        outline: none;
                                        color: #6AB654;
                                        cursor: not-allowed;
                                    }
                                }

                                .after-coupon-price {
                                    margin-top: 0.5em;

                                    .price-wrapper {
                                        display: flex;
                                        align-items: center;
                                        gap: 0.5em;

                                        &.after-coupon-badge {
                                            background: #DB2D2D1A;
                                            padding: 2px 8px;
                                            border-radius: 4px;
                                            align-items: center;
                                            width: max-content;
                                        }

                                        .price {
                                            font-size: 18px;
                                            font-weight: 400;
                                            color: #DB2D2D;
                                            display: flex;
                                            align-items: center;
                                            gap: 6px;

                                            img {
                                                width: 15px;
                                                height: 16px;
                                            }
                                        }

                                        .after-coupon-text {
                                            color: #DB2D2D;
                                            font-size: 12px;
                                            font-weight: 400;
                                            white-space: nowrap;
                                            border-left: 1px solid #DB2D2D;
                                            padding-left: 0.5em;
                                            display: flex;
                                            align-items: center;
                                        }
                                    }
                                }
                            }
                        }
                    }

                    .product-quantity {
                        font-size: 20px;
                        font-weight: 400;
                        color: var(--theme-default);
                        display: flex;
                        // gap: 4px;

                        .review-btn {
                            padding-right: 1rem;
                            margin-inline: 10px;

                            button {
                                width: 100px;
                                height: 25px;
                                border: 1px solid #6AB654;
                                outline: none;
                                background: transparent;
                                color: #6AB654;
                                font-size: 10px;
                                font-weight: 400;
                                border-radius: 200px;
                            }
                        }
                    }
                }

            }

            .delivery-address-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .delivery-address-header {
                    width: 100%;
                    display: flex;
                    justify-content: space-between;

                    .heading {
                        font-size: 20px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    .change-address {
                        display: flex;
                        gap: .1em;

                        .change-text {
                            color: var(--theme-default);
                            font-size: 16px;
                            font-weight: 400;
                        }
                    }
                }

                .address-detail {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: .5em;

                    .region-name {
                        color: var(--theme-default);
                        font-size: 14px;
                        font-weight: 400;
                    }

                    .street-address {
                        font-size: 15px;
                        font-weight: 400;
                        color: #1E445C;
                    }
                }
            }

            .pickup-time-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .heading {
                    font-size: 20px;
                    font-weight: 400;
                    color: #1E445C;
                }

                .input-field {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: .5em;

                    label {
                        color: #1E445C;
                        font-size: 15px;
                        font-weight: 400;
                    }

                    .field-part {
                        width: 100%;
                        display: flex;
                        align-items: center;
                        height: 48px;
                        border: 1px solid #E2E8F0;
                        border-radius: 8px;
                        padding: 0 1em;

                        .input {
                            width: 100%;
                            height: 100%;
                            color: #1C1C27;
                            font-size: 16px;
                            font-weight: 400;
                            display: flex;
                            align-items: center;
                            text-transform: capitalize;
                        }
                    }
                }
            }

        }

        &-right-part {
            width: 50%;
            display: flex;
            flex-direction: column;
            gap: 1em;

            @media(max-width: 800px) {
                width: 100%;
            }


            .delivery-address-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .delivery-address-header {
                    width: 100%;
                    display: flex;
                    justify-content: space-between;

                    .heading {
                        font-size: 20px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    .change-address {
                        display: flex;
                        gap: .1em;

                        .change-text {
                            color: var(--theme-default);
                            font-size: 16px;
                            font-weight: 400;
                        }
                    }
                }

                .address-detail {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: .5em;

                    .region-name {
                        color: var(--theme-default);
                        font-size: 14px;
                        font-weight: 400;
                    }

                    .street-address {
                        font-size: 15px;
                        font-weight: 400;
                        color: #1E445C;
                    }
                }
            }

            .chat-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .heading {
                    font-size: 20px;
                    font-weight: 400;
                    color: #1E445C;
                }

                .chat-wrapper {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;

                    .particular-chat {
                        width: 100%;
                        display: flex;
                        flex-direction: column;
                        gap: 1em;
                        border: 1px solid #E2E8F0;
                        border-radius: 12px;
                        padding: 1em 1.5em;

                        .chat-header {
                            display: flex;
                            align-items: center;
                            gap: 1em;

                            .profile-image {
                                width: 38px;
                                height: 38px;

                                img {
                                    width: 100%;
                                    height: 100%;
                                    border-radius: 50%;
                                }
                            }

                            .personal-detail {
                                .account-name {
                                    font-size: 16px;
                                    font-weight: 400;
                                    color: #1E445C;
                                }

                                .online-status {
                                    font-size: 12px;
                                    font-weight: 400;
                                    color: #808D9E;
                                }
                            }
                        }

                        .message-section {
                            width: 100%;
                            display: flex;
                            flex-direction: column;
                            gap: .5em;

                            .chat-input-bar {
                                display: flex;
                                align-items: center;
                                background: #fff;
                                padding: 8px 12px;
                                border-radius: 24px;
                                box-shadow: 0 1px 4px rgba(30, 68, 92, 0.08);

                                .attach-btn {
                                    display: flex;
                                    -webkit-box-align: center;
                                    -ms-flex-align: center;
                                    align-items: center;
                                    justify-content: center;
                                    background: none;
                                    color: #1E445C;
                                    font-size: 15px;
                                    cursor: pointer;
                                    margin-right: 10px;
                                    border: 1px solid darkgrey;
                                    border-radius: 12px;
                                    padding: .4rem;

                                    i {
                                        font-size: 18px;
                                        margin-right: 4px;
                                    }
                                }

                                .message-input {
                                    flex: 1;
                                    border: none;
                                    outline: none;
                                    font-size: 15px;
                                    padding: 8px 12px;
                                    background: transparent;
                                    color: #1E445C;
                                }

                                .send-btn {
                                    background: #4CB050;
                                    border: none;
                                    border-radius: 50%;
                                    width: 38px;
                                    height: 38px;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    margin-left: 10px;
                                    cursor: pointer;
                                    transition: background 0.2s;

                                    i {
                                        color: #fff;
                                        font-size: 18px;
                                        margin-left: 2px;
                                    }

                                    &:hover {
                                        background: #388e3c;
                                    }
                                }
                            }





                            .text-message {
                                font-size: 16px;
                                font-weight: 400;
                                color: #1C1C27;
                            }

                            .images {
                                max-width: 100%;
                                background: #F9F9F9;
                                padding: 1.3em;

                                .images-wrapper {
                                    width: 100%;
                                    display: flex;
                                    gap: 1em;
                                    flex-wrap: wrap;

                                    .particular-prescription {
                                        width: 65px;
                                        height: 75px;
                                        position: relative;

                                        .presc-image {
                                            width: 100%;
                                            height: 100%;
                                            cursor: pointer;

                                            img {
                                                width: 100%;
                                                height: 100%;
                                                object-fit: cover;
                                            }
                                        }

                                        .delete-icon {
                                            width: 20px;
                                            height: 19px;
                                            position: absolute;
                                            right: -5px;
                                            top: -1.2em;

                                            img {
                                                width: 100%;
                                                height: 100%;
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }



            .cancel-btn {
                width: 100%;

                button {
                    width: 100%;
                    height: 56px;
                    border-radius: 9px;
                    font-size: 16px;
                    font-weight: 400;
                    background: #FF6B6B;
                    outline: none;
                    border: none;
                    color: white;
                }
            }

            .pickup-time-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .heading {
                    font-size: 20px;
                    font-weight: 400;
                    color: #1E445C;
                }

                .input-field {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: .5em;

                    label {
                        color: #1E445C;
                        font-size: 15px;
                        font-weight: 400;

                        &.payment-method {
                            color: #6AB654;
                        }
                    }

                    .field-part {
                        width: 100%;
                        display: flex;
                        align-items: center;
                        height: 48px;
                        border: 1px solid #E2E8F0;
                        border-radius: 8px;
                        padding: 0 1em;

                        .input {
                            width: 100%;
                            height: 100%;
                            color: #1C1C27;
                            font-size: 16px;
                            font-weight: 400;
                            display: flex;
                            align-items: center;
                            text-transform: capitalize;
                        }

                        .text-area {
                            width: 100%;
                            height: auto;
                            color: #1C1C27;
                            font-size: 16px;
                            font-weight: 400;
                            border: none;
                            outline: none;
                            resize: none;
                            background: transparent;
                            text-transform: capitalize;
                        }
                    }
                }

                .prescriptions-list {
                    width: 100%;
                    display: flex;
                    gap: 1em;
                    flex-wrap: wrap;
                    background: #F9F9F9;
                    border-radius: 8px;
                    padding: 1em;

                    .particular-prescription {
                        width: 65px;
                        height: 75px;
                        position: relative;

                        .presc-image {
                            width: 100%;
                            height: 100%;
                            cursor: pointer;

                            img {
                                width: 100%;
                                height: 100%;
                                object-fit: cover;
                                border-radius: 4px;
                            }
                        }
                    }
                }
            }

            .cancel-reason-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1.5em;

                .heading {
                    font-size: 20px;
                    font-weight: 400;
                    color: #1E445C;
                }

                .options-wrapper {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1em;

                    .particular-option {
                        display: flex;
                        gap: 1em;
                        align-items: center;

                        .checkbox-field {
                            input {
                                width: 16px;
                                height: 16px;
                            }
                        }

                        label {
                            font-size: 14px;
                            font-weight: 400;
                            color: #1E445C;
                        }
                    }
                }

                .other-reason-field {
                    width: 100%;
                    font-size: 14px;
                    border: 1px solid #E5E5EA;
                    border-radius: 5px;
                    padding: .1em;

                    textarea {
                        width: 100%;
                        border: none;
                        outline: none;
                        resize: none;
                        outline: none;
                        padding: .5em;
                        color: black;
                    }
                }
            }
        }
    }
}
</style>