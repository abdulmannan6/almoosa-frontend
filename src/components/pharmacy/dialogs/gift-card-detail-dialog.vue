<template>
  <div class="gift-card-detail-overlay" @click.self="$emit('close')">
    <section class="gift-card-detail-dialog" role="dialog" aria-modal="true">
      <header class="gift-card-detail-dialog__header">
        <img v-if="cardBannerImage" class="gift-card-detail-dialog__image" :src="cardBannerImage" alt="">
        <button class="gift-card-detail-dialog__close" type="button" aria-label="Close" @click="$emit('close')">
          <span></span>
          <span></span>
        </button>
        <div class="gift-card-detail-dialog__header-content">
          <p>{{ $t('gift-card') }}</p>
          <h2>
            {{ cardAmount }}
            <small>{{ $t('SAR') }}</small>
          </h2>
        </div>
      </header>

      <div class="gift-card-detail-dialog__body">
        <span class="gift-card-detail-dialog__status" :class="{ pending: isPendingStatus }">
          {{ statusDetailLabel }}
        </span>

        <dl class="gift-card-detail-dialog__details">
          <div>
            <dt>{{ primaryPersonLabel }}</dt>
            <dd>{{ primaryPersonName }}</dd>
          </div>
          <div v-if="primaryPhone">
            <dt>{{ $t('gift-card-phone-number') }}</dt>
            <dd>{{ primaryPhone }}</dd>
          </div>
          <div>
            <dt>{{ $t('gift-card-sent-via') }}</dt>
            <dd>{{ deliveryChannel }}</dd>
          </div>
          <div v-if="formattedDeliveryDate">
            <dt>{{ deliveryDateLabel }}</dt>
            <dd>{{ formattedDeliveryDate }}</dd>
          </div>
          <div v-if="personalMessage">
            <dt>{{ $t('personal-message') }}</dt>
            <dd class="gift-card-detail-dialog__message">{{ personalMessage }}</dd>
          </div>
        </dl>

        <div class="gift-card-detail-dialog__note" v-if="!isRedeemed">
          {{ $t('gift-card-not-redeemed-note') }}
        </div>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: 'gift-card-detail-dialog',
  props: {
    giftCard: { type: Object, default: () => ({}) },
    listingType: { type: String, default: 'available' },
  },
  methods: {
    formatGiftCardDate(date) {
      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) return date;

      return parsedDate.toLocaleString('en-US', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).replace(',', '');
    },
  },
  computed: {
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
    rawStatus() {
      return (this.giftCard.STATUS || this.giftCard.status || '').toString();
    },
    statusKey() {
      return this.rawStatus.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    },
    statusTranslationKey() {
      if (!this.statusKey) return '';

      return `giftCardStatus${this.statusKey
        .split('-')
        .filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join('')}`;
    },
    statusLabel() {
      if (this.statusTranslationKey) {
        const translatedStatus = this.$t(this.statusTranslationKey);
        if (translatedStatus !== this.statusTranslationKey) return translatedStatus;
      }

      if (!this.statusKey) return this.isRedeemed ? this.$t('redeemed') : this.$t('pending');

      return this.statusKey
        .split('-')
        .filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    },
    statusDetailLabel() {
      if (this.isRedeemed) return this.statusLabel;
      return `${this.statusLabel} - ${this.$t('gift-card-not-yet-redeemed')}`;
    },
    isPendingStatus() {
      return !this.isRedeemed;
    },
    isRedeemed() {
      return !!(
        this.giftCard.REEDEM_BY
        || this.giftCard.REDEEM_BY
        || this.giftCard.IS_REDEEMED
        || this.statusKey === 'redeemed'
      );
    },
    primaryPersonLabel() {
      return this.listingType === 'received'
        ? this.$t('gift-card-received-from')
        : this.$t('gift-card-sent-to');
    },
    primaryPersonName() {
      if (this.listingType === 'received') {
        return this.giftCard.SENDER_NAME
          || this.giftCard.senderName
          || this.giftCard.sender_name
          || '-';
      }

      return this.giftCard.RECIPIENT_NAME
        || this.giftCard.recipientName
        || this.giftCard.recipient_name
        || this.giftCard.NAME
        || '-';
    },
    primaryPhone() {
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
    deliveryChannel() {
      const channel = this.giftCard.DELIVERY_CHANNEL
        || this.giftCard.deliveryChannel
        || this.giftCard.delivery_channel
        || '';

      if (channel) return channel;

      return this.giftCard.RECIPIENT_EMAIL || this.giftCard.SENDER_EMAIL ? this.$t('email') : 'SMS';
    },
    deliveryDate() {
      return this.giftCard.DELIVERY_DATE
        || this.giftCard.deliveryDate
        || this.giftCard.delivery_date
        || this.giftCard.DELIVERY_SMS_SENT_AT
        || '';
    },
    deliveryDateLabel() {
      return this.listingType === 'received'
        ? this.$t('gift-card-received-on')
        : this.$t('gift-card-sent-on');
    },
    formattedDeliveryDate() {
      if (!this.deliveryDate) return '';
      return this.formatGiftCardDate(this.deliveryDate);
    },
    personalMessage() {
      return (this.giftCard.PERSONAL_MESSAGE
        || this.giftCard.personalMessage
        || this.giftCard.personal_message
        || '').toString().trim();
    },
  },
};
</script>

<style lang="scss" scoped>
.gift-card-detail-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.gift-card-detail-dialog {
  width: 100%;
  max-width: 474px;
  max-height: calc(100vh - 48px);
  border-radius: 24px;
  background: #ffffff;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(5, 32, 48, 0.28);

  &__header {
    min-height: 144px;
    padding: 28px 30px 32px;
    position: relative;
    color: #ffffff;
    background: linear-gradient(135deg, #4fb3e4 0%, #0f3b5b 100%);
    overflow: hidden;

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, rgba(10, 42, 58, 0.3), rgba(10, 42, 58, 0.06));
      z-index: 1;
    }

    p {
      margin: 0 0 10px;
      font-size: 16px;
      font-weight: 400;
    }

    h2 {
      margin: 0;
      display: flex;
      align-items: baseline;
      gap: 12px;
      color: #ffffff;
      font-size: 38px;
      font-weight: 800;
      line-height: 1;
    }

    small {
      font-size: 34px;
      font-weight: 800;
    }
  }

  &__image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    z-index: 0;
  }

  &__header-content {
    position: relative;
    z-index: 2;
  }

  &__close {
    position: absolute;
    top: 18px;
    right: 18px;
    width: 42px;
    height: 42px;
    border: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 3;

    span {
      position: absolute;
      width: 24px;
      height: 3px;
      border-radius: 8px;
      background: #ffffff;

      &:first-child {
        transform: rotate(45deg);
      }

      &:last-child {
        transform: rotate(-45deg);
      }
    }
  }

  &__body {
    padding: 32px 30px;
    overflow-y: auto;
    max-height: calc(100vh - 192px);
  }

  &__status {
    min-height: 30px;
    border-radius: 100px;
    background: rgba(106, 182, 84, 0.14);
    color: #3c8c25;
    display: inline-flex;
    align-items: center;
    padding: 0 18px;
    font-size: 14px;
    font-weight: 700;

    &.pending {
      background: #fff4dc;
      color: #d79b25;
    }
  }

  &__details {
    margin: 26px 0 0;

    div {
      padding: 16px 16px;
      border-bottom: 1px solid #e4d8c4;

      &:first-child {
        padding-top: 10px;
      }
    }

    dt {
      margin: 0 0 4px;
      color: #6d8294;
      font-size: 15px;
      font-weight: 400;
    }

    dd {
      margin: 0;
      color: #1c2d3b;
      font-size: 17px;
      font-weight: 800;
      line-height: 1.25;
    }
  }

  &__message {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  &__note {
    margin-top: 22px;
    border-radius: 12px;
    background: #fff4dc;
    color: #1c2d3b;
    padding: 24px 30px;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.45;
  }

}

@media screen and (max-width: 520px) {
  .gift-card-detail-overlay {
    padding: 14px;
  }

  .gift-card-detail-dialog {
    border-radius: 20px;

    &__header {
      padding: 24px 24px 28px;
    }

    &__body {
      padding: 28px 24px;
    }
  }
}
</style>
