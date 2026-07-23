<template>
  <article>
    <div
      class="gift-card"
      :class="{
        'gift-card--owned': giftCard.CARD_NUMBER,
        'gift-card--preview': preview,
        'gift-card--transfer': isTransferCard,
        'gift-card--received': isReceivedTransferCard,
        'gift-card--clickable': canOpenDetailDialog,
      }"
    >
    <div
      class="gift-card__visual"
      :role="canOpenDetailDialog ? 'button' : null"
      :tabindex="canOpenDetailDialog ? 0 : null"
      @click="openDetailDialog"
      @keydown.enter.prevent="openDetailDialog"
      @keydown.space.prevent="openDetailDialog"
    >
      <img v-if="cardBannerImage" class="gift-card__banner" :src="cardBannerImage" alt="">
      <div class="gift-card__visual-overlay">
        <div class="gift-card__visual-top" v-if="isReceivedTransferCard && !isRedeemedGiftCard">
          <div class="gift-card__received-code" v-if="cardLast4Digits">
            <span>**** {{ cardLast4Digits }}</span>
            <button
              type="button"
              :aria-label="$t('copy-gift-card-code')"
              :disabled="isCopying"
              @click.stop="copyCardNumber"
            >
              <i v-if="isCopying" class="fa fa-spinner fa-spin"></i>
              <img v-else src="../../assets/images/pharmacy/solar_copy-bold.svg" alt="">
            </button>
          </div>
        </div>
        <div class="gift-card__visual-amount">
          <img src="../../assets/images/pharmacy/riyal-green.svg" alt="SAR">
          <span>{{ cardAmount }}</span>
          <small v-if="isReceivedTransferCard">SAR</small>
        </div>
      </div>
      <button
        v-if="isEditableScheduledSentCard"
        class="gift-card__edit-schedule"
        type="button"
        aria-label="Edit"
        @click.stop="$emit('edit-scheduled', giftCard)"
      >
        <img src="../../assets/images/pharmacy/white-edit-pencil.svg" alt="">
      </button>
    </div>

    <div class="gift-card__content" v-if="isTransferCard">
      <div class="gift-card__details gift-card__details--transfer">
        <h3>{{ transferName }}</h3>
        <p v-if="transferPhone">{{ transferPhone }}</p>
      </div>

      <div class="gift-card__actions">
        <span class="gift-card__status" :class="{ 'gift-card__status--pending': isPendingTransferStatus }">
          {{ transferStatusLabel }}
        </span>
      </div>

      <div class="gift-card__schedule" v-if="transferDeliveryDate">
        <span>{{ transferDeliveryMode }}</span>
        <strong>{{ transferDeliveryDate }}</strong>
      </div>
    </div>

    <div class="gift-card__content" v-else>
      <div class="gift-card__details">
        <h3>{{ cardName }}</h3>
      </div>

      <div class="gift-card__actions">
        <span class="gift-card__status" v-if="giftCard.REEDEM_BY">{{ $t('redeemed') }}</span>
        <span class="gift-card__status" v-else-if="giftCard.CARD_NUMBER">{{ $t('active') }}</span>
        <button class="gift-card__button" type="button" @click="handlePurchaseClick" v-else-if="!preview">
          {{ $t('buy-now') }}
        </button>

        <div class="gift-card__owned-actions" v-if="giftCard.CARD_NUMBER && !isRedeemedGiftCard">
          <span>**** {{ cardLast4Digits }}</span>
          <button
            type="button"
            :aria-label="$t('copy-gift-card-code')"
            :disabled="isCopying"
            @click="copyCardNumber"
          >
            <i v-if="isCopying" class="fa fa-spinner fa-spin"></i>
            <img v-else src="../../assets/images/pharmacy/solar_copy-bold.svg" alt="">
          </button>
          <button
            type="button"
            :aria-label="$t('share-gift-card')"
            :disabled="isSharing"
            @click="handleShareGiftCardNumber"
          >
            <i v-if="isSharing" class="fa fa-spinner fa-spin"></i>
            <img v-else src="../../assets/images/pharmacy/share-2.svg" alt="">
          </button>
          <!-- <button
            type="button"
            class="gift-card__redeem-btn"
            :disabled="isCopying || isSharing || isRedeeming"
            @click="redeemToWallet"
          >
            {{ $t('redeem') }}
          </button> -->
        </div>
      </div>
    </div>

    </div>

    <GiftCardDetailDialog
      v-if="isDetailDialogOpen"
      :giftCard="giftCard"
      :listingType="listingType"
      @close="isDetailDialogOpen = false"
    />
  </article>
</template>

<script>
import { ROUTE_NAMES } from '../../constants/epharmacy';
import GiftCardDetailDialog from './dialogs/gift-card-detail-dialog.vue';
import { EPharmacyService } from '../../services/e-pharmacy.service';
import { userService } from '../../services/user.service.js'
import {
  extractRevealedCardNumber,
  isMaskedCardNumber,
} from '../../helpers/gift-card-reveal';

export default {
  name: 'gift-card',
  components: {
    GiftCardDetailDialog,
  },
  props: {
    giftCard: { type: Object, default: () => ({}) },
    preview: { type: Boolean, default: false },
    listingType: { type: String, default: 'available' },
  },
  data() {
    return {
      isCopying: false,
      isSharing: false,
      isRedeeming: false,
      revealedCardNumber: '',
      isDetailDialogOpen: false,
    };
  },
  methods: {
    openDetailDialog() {
      if (!this.canOpenDetailDialog) return;

      this.isDetailDialogOpen = true;
    },
    setActionLoading(action, loading) {
      if (action === 'copy') {
        this.isCopying = loading;
      } else if (action === 'share') {
        this.isSharing = loading;
      }
    },
    getSerialNumber() {
      return this.giftCard.SERIAL_NUMBER || this.giftCard.serial_number || '';
    },
    getApiErrorMessage(err) {
      return err && err.response && err.response.data && err.response.data.message;
    },
    revealCardNumber(action) {
      const cachedNumber = this.revealedCardNumber
        || (!isMaskedCardNumber(this.giftCard.CARD_NUMBER) ? this.giftCard.CARD_NUMBER : '');

      if (cachedNumber) {
        this.revealedCardNumber = cachedNumber;
        return Promise.resolve(cachedNumber);
      }

      const serialNumber = this.getSerialNumber();
      if (!serialNumber) {
        return Promise.reject(new Error(this.$t('error.somethingWentWrong')));
      }

      this.setActionLoading(action, true);
      return EPharmacyService.viewGiftCardBySerialNumber({
        serial_number: [serialNumber],
      }).then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (!status) {
          throw new Error(this.$t('error.somethingWentWrong'));
        }

        const cardNumber = extractRevealedCardNumber(data, serialNumber);
        if (!cardNumber || isMaskedCardNumber(cardNumber)) {
          throw new Error(this.$t('error.somethingWentWrong'));
        }

        this.revealedCardNumber = cardNumber;
        return cardNumber;
      }).finally(() => {
        this.setActionLoading(action, false);
      });
    },
    copyCardNumber() {
      this.revealCardNumber('copy')
        .then((cardNumber) => navigator.clipboard.writeText(cardNumber))
        .then(() => {
          this.successToast(this.$t('gift-card-code-copied'));
        })
        .catch((err) => {
          this.failureToast(this.getApiErrorMessage(err) || err.message || this.$t('error.somethingWentWrong'));
        });
    },
    async handleShareGiftCardNumber() {
      try {
        const cardNumber = await this.revealCardNumber('share');
        if (navigator.share) {
          await navigator.share({
            title: this.$t('share-gift-card'),
            text: cardNumber,
          });
        } else {
          await navigator.clipboard.writeText(cardNumber);
          this.successToast(this.$t('gift-card-code-copied'));
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        this.failureToast(this.getApiErrorMessage(err) || (err && err.message) || this.$t('error.somethingWentWrong'));
      }
    },
    redeemToWallet() {
      this.isRedeeming = true;
      this.revealCardNumber()
        .then((cardNumber) => EPharmacyService.redeemGiftCard({ giftCardCode: cardNumber }))
        .then((resp) => {
          const { status = false, message = '' } = resp.data || {};
          if (!status) {
            throw new Error(message || this.$t('error.somethingWentWrong'));
          }
          this.successToast(message || this.$t('giftCardRedeemedSuccessfully'));
          this.$emit('redeemed');
        })
        .catch((err) => {
          this.failureToast(this.getApiErrorMessage(err) || (err && err.message) || this.$t('error.somethingWentWrong'));
        })
        .finally(() => {
          this.isRedeeming = false;
        });
    },
    goToPurchaseGiftCard() {
      this.$router.push({
        name: ROUTE_NAMES.GIFT_CARD_PAYMENT_METHODS,
        query: { ...this.giftCard },
      });
    },
    handlePurchaseClick() {
      if (this.preview) return;

      if (!userService.isAuthenticatedUser()) {
        const query = {...this.giftCard};
        this.toggleAuthDialog(ROUTE_NAMES.GIFT_CARD_PAYMENT_METHODS, query);
        return;
      }

      this.goToPurchaseGiftCard();
    },
    formatGiftCardDate(date) {
      const parsedDate = this.parseGiftCardDate(date);

      if (Number.isNaN(parsedDate.getTime())) return date;

      return parsedDate.toLocaleString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    },
    parseGiftCardDate(date) {
      if (!date) return new Date('');

      const parsedDate = new Date(date);
      if (!Number.isNaN(parsedDate.getTime())) return parsedDate;

      const normalizedDate = date.toString().trim();
      const match = normalizedDate.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
      if (!match) return parsedDate;

      let hour = +match[2];
      const minute = +match[3];
      const second = +(match[4] || 0);
      const period = (match[5] || '').toUpperCase();

      if (period === 'PM' && hour < 12) hour += 12;
      if (period === 'AM' && hour === 12) hour = 0;

      return new Date(`${match[1]}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`);
    },
  },
  computed: {
    isTransferCard() {
      return this.listingType === 'sent' || this.listingType === 'received';
    },
    canOpenDetailDialog() {
      return !this.preview && (this.isTransferCard || !!this.giftCard.CARD_NUMBER);
    },
    isReceivedTransferCard() {
      return this.listingType === 'received';
    },
    cardName() {
      return this.getLangSpecifiedString(
        this.giftCard.NAME_EN || this.giftCard.NAME,
        this.giftCard.NAME_AR || this.giftCard.NAME
      );
    },
    cardAmount() {
      return this.giftCard.AMOUNT || this.giftCard.amount || 0;
    },
    cardBannerImage() {
      const bannerImage = this.giftCard.BANNER_IMAGE
        || this.giftCard.banner_image
        || this.giftCard.DESIGN_URL
        || this.giftCard.DESIGN_IMAGE
        || this.giftCard.DESIGN_IMAGE_URL
        || '';

      if (!bannerImage) return '';

      if (/^(https?:|data:|blob:)/.test(bannerImage)) {
        return bannerImage;
      }

      return this.getPharmacyImageUrl(bannerImage);
    },
    transferName() {
      if (this.listingType === 'received') {
        return this.giftCard.SENDER_NAME
          || this.giftCard.senderName
          || this.giftCard.sender_name
          || (this.giftCard.SENDER && this.giftCard.SENDER.name)
          || this.cardName;
      }

      return this.giftCard.RECIPIENT_NAME
        || this.giftCard.recipientName
        || this.giftCard.recipient_name
        || (this.giftCard.RECIPIENT && this.giftCard.RECIPIENT.name)
        || this.cardName;
    },
    transferPhone() {
      if (this.listingType === 'received') {
        return this.giftCard.SENDER_PHONE_NUMBER
          || this.giftCard.SENDER_PHONE
          || this.giftCard.senderPhone
          || this.giftCard.sender_phone
          || '';
      }

      return this.giftCard.RECIPIENT_PHONE_NUMBER
        || this.giftCard.RECIPIENT_PHONE
        || this.giftCard.recipientPhone
        || this.giftCard.recipient_phone
        || '';
    },
    transferDeliveryDate() {
      if (!this.transferRawDeliveryDate) return '';

      return this.formatGiftCardDate(this.transferRawDeliveryDate);
    },
    transferDeliveryMode() {
      return this.listingType === 'received'
        ? this.$t('gift-card-received-on')
        : this.$t('gift-card-sent-on');
    },
    transferRawDeliveryDate() {
      return this.transferScheduleRawDate
        || this.giftCard.DELIVERY_SMS_SENT_AT
        || this.giftCard.deliverySmsSentAt
        || this.giftCard.delivery_sms_sent_at
        || '';
    },
    transferScheduleRawDate() {
      return this.giftCard.DELIVERY_DATE
        || this.giftCard.deliveryDate
        || this.giftCard.delivery_date
        || this.giftCard.SCHEDULE_DATE
        || this.giftCard.SCHEDULED_DATE
        || this.giftCard.scheduledDate
        || this.giftCard.scheduled_date
        || '';
    },
    isRedeemedGiftCard() {
      const status = (this.giftCard.STATUS || this.giftCard.status || '').toString().toLowerCase();
      return !!(
        this.giftCard.REEDEM_BY
        || this.giftCard.REDEEM_BY
        || this.giftCard.IS_REDEEMED
        || ['redeemed', 'redeem', 'reedeem'].includes(status)
      );
    },
    isTransferRedeemed() {
      return this.isRedeemedGiftCard;
    },
    transferStatus() {
      return (this.giftCard.STATUS || this.giftCard.status || '').toString();
    },
    transferStatusKey() {
      return this.transferStatus.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    },
    transferStatusTranslationKey() {
      if (!this.transferStatusKey) return '';

      return `giftCardStatus${this.transferStatusKey
        .split('-')
        .filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join('')}`;
    },
    fallbackTransferStatusLabel() {
      if (!this.transferStatusKey) return '';

      return this.transferStatusKey
        .split('-')
        .filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    },
    isPendingTransferStatus() {
      return ['pending', 'scheduled'].includes(this.transferStatusKey);
    },
    isEditableScheduledSentCard() {
      if (this.listingType !== 'sent' || this.isTransferRedeemed || !this.transferScheduleRawDate) return false;

      const deliveryDate = this.parseGiftCardDate(this.transferScheduleRawDate);
      if (Number.isNaN(deliveryDate.getTime())) return false;

      return deliveryDate.getTime() > Date.now();
    },
    transferStatusLabel() {
      if (this.transferStatusTranslationKey) {
        const translatedStatus = this.$t(this.transferStatusTranslationKey);
        return translatedStatus !== this.transferStatusTranslationKey ? translatedStatus : this.fallbackTransferStatusLabel;
      }

      return this.isTransferRedeemed ? this.$t('redeemed') : this.$t('pending');
    },
    cardLast4Digits() {
      const number = this.revealedCardNumber || this.giftCard.CARD_NUMBER || '';
      return number.slice(-4);
    },
  },
};
</script>

<style lang="scss" scoped>
.gift-card {
  min-height: 264px;
  border: 1px solid #6ab654;
  border-radius: 18px;
  background: #ffffff;
  overflow: hidden;
  padding: 0;
  box-shadow: 0 16px 28px rgba(30, 68, 92, 0.18);

  &__visual {
    min-height: 176px;
    background: #f2f7ee;
    color: #ffffff;
    position: relative;
    overflow: hidden;
    display: flex;
  }

  &--clickable {
    .gift-card__visual {
      cursor: pointer;
    }
  }

  &__banner {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
    background: #5fa54a;
    z-index: 0;
  }

  &__edit-schedule {
    position: absolute;
    top: 28px;
    right: 28px;
    z-index: 2;
    width: 38px;
    height: 38px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    cursor: pointer;

    img {
      width: 24px;
      height: 24px;
      object-fit: contain;
    }
  }

  &__visual-overlay {
    position: relative;
    z-index: 1;
    width: 100%;
    min-height: 176px;
    padding: 26px 28px 24px;
    color: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: linear-gradient(90deg, rgba(16, 46, 64, 0.28), rgba(16, 46, 64, 0.04));

  }

  &__visual-top {
    display: flex;
    align-items: flex-start;
    justify-content: flex-end;
    gap: 1rem;
  }

  &__received-code {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-left: auto;
    color: #ffffff;
    font-size: 13px;
    font-weight: 700;

    button {
      width: 34px;
      height: 34px;
      border: 0;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.28);
      color: #ffffff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;

      &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }

      img {
        width: 18px;
        height: 18px;
        object-fit: contain;
      }
    }
  }

  &__visual-amount {
    display: inline-flex;
    align-items: flex-end;
    gap: 6px;
    color: #ffffff;
    font-weight: 800;
    line-height: 1;

    img {
      width: 30px;
      height: 32px;
      object-fit: contain;
      filter: brightness(0) invert(1);
      margin-bottom: 1px;
    }

    span {
      font-size: 36px;
    }

    small {
      font-size: 14px;
      font-weight: 800;
      margin-bottom: 5px;
    }
  }

  &__content {
    min-height: 72px;
    background: #ffffff;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 8px 1rem;
    padding: 18px 34px;
  }

  &__details {
    min-width: 0;

    h3 {
      margin: 0;
      color: #07324a;
      font-size: 22px;
      font-weight: 700;
      line-height: 1.2;
    }

    p {
      margin: 7px 0 0;
      color: #6b7f90;
      font-size: 13px;
      line-height: 1.2;
    }

    &--transfer {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
  }

  &__actions {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    gap: 6px;
    grid-column: 2;
    grid-row: 1;
  }

  &__status {
    min-width: 84px;
    height: 24px;
    border-radius: 100px;
    background: rgba(106, 182, 84, 0.16);
    color: #3c8c25;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;

    &--pending {
      background: #fff4dc;
      color: #d79b25;
    }
  }

  &__schedule {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    grid-column: 1 / -1;
    width: 100%;
    margin-top: 2px;
    color: #20251f;
    font-size: 8px;
    text-transform: uppercase;

    span {
      color: #6ab654;
      font-weight: 800;
    }

    strong {
      color: #20251f;
      font-weight: 800;
      text-align: right;
    }
  }

  &__button {
    min-width: 132px;
    height: 36px;
    border: 0;
    border-radius: 100px;
    background: #6ab654;
    color: #ffffff;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  &--preview {
    .gift-card__button {
      cursor: default;
    }
  }

  &__owned-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 10px;
    color: #9fb3bd;
    font-size: 13px;

    button {
      width: 34px;
      height: 34px;
      border: 0;
      border-radius: 8px;
      background: rgba(106, 182, 84, 0.16);
      color: #6ab654;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      img {
        width: 17px;
        height: 17px;
      }
    }
  }

  &__redeem-btn {
    width: auto !important;
    min-width: 62px;
    height: 24px !important;
    padding: 0 10px;
    font-size: 10px;
    font-weight: 700;
    color: #ffffff !important;
    background: #1e445c !important;
  }
}

@media screen and (max-width: 520px) {
  .gift-card {
    min-height: 230px;

    &__visual {
      min-height: 152px;
    }

    &__visual-overlay {
      min-height: 152px;
      padding: 20px;
    }

    &__edit-schedule {
      top: 18px;
      right: 18px;
    }

    &__visual-amount span {
      font-size: 30px;
    }

    &__content {
      padding: 16px 20px;
      grid-template-columns: 1fr;
      gap: 12px;
    }

    &__details h3 {
      font-size: 18px;
    }

    &__actions {
      align-items: stretch;
      flex-direction: row;
    }

    &__owned-actions {
      margin-left: auto;
    }
  }
}
</style>
