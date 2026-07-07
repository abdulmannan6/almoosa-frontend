<template>
  <article class="gift-card" :class="{ 'gift-card--owned': giftCard.CARD_NUMBER, 'gift-card--preview': preview }">
    <img class="gift-card__banner" :src="giftCard.BANNER_IMAGE" alt="">

    <div class="gift-card__content">
      <div class="gift-card__details">
        <h3>{{ giftCard.NAME }}</h3>
        <div class="gift-card__amount">
          <img src="../../assets/images/pharmacy/riyal-green.svg" alt="SAR">
          <span>{{ giftCard.AMOUNT }}</span>
        </div>
      </div>

      <div class="gift-card__actions">
        <span class="gift-card__status" v-if="giftCard.REEDEM_BY">{{ $t('redeemed') }}</span>
        <span class="gift-card__status" v-else-if="giftCard.CARD_NUMBER">{{ $t('active') }}</span>
        <button class="gift-card__button" type="button" @click="handlePurchaseClick" v-else>
          {{ $t('buy-now') }}
        </button>

        <div class="gift-card__owned-actions" v-if="giftCard.CARD_NUMBER && !giftCard.REEDEM_BY">
          <span>**** {{ cardLast4Digits }}</span>
          <button
            type="button"
            :aria-label="$t('copy-gift-card-code')"
            :disabled="isCopying"
            @click="copyCardNumber"
          >
            <i v-if="isCopying" class="fa fa-spinner fa-spin"></i>
            <i v-else class="fa fa-clone"></i>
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
  </article>
</template>

<script>
import { ROUTE_NAMES } from '../../constants/epharmacy';
import { EPharmacyService } from '../../services/e-pharmacy.service';
import { userService } from '../../services/user.service.js'
import {
  extractRevealedCardNumber,
  isMaskedCardNumber,
} from '../../helpers/gift-card-reveal';

export default {
  name: 'gift-card',
  props: {
    giftCard: { type: Object, default: () => ({}) },
    preview: { type: Boolean, default: false },
  },
  data() {
    return {
      isCopying: false,
      isSharing: false,
      isRedeeming: false,
      revealedCardNumber: '',
    };
  },
  methods: {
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
  },
  computed: {
    cardLast4Digits() {
      const number = this.revealedCardNumber || this.giftCard.CARD_NUMBER || '';
      return number.slice(-4);
    },
  },
};
</script>

<style lang="scss" scoped>
.gift-card {
  min-height: 140px;
  border: 1px solid #6ab654;
  border-radius: 10px;
  background: #ffffff;
  overflow: hidden;
  padding: 0;

  &__banner {
    width: 100%;
    height: 93px;
    object-fit: cover;
    display: block;
    background: #f2f7ee;
  }

  &__content {
    min-height: 45px;
    background: #ffffff;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 0 0.75rem;
    padding: 0.35rem 0.85rem 0.45rem;
  }

  &__details {
    min-width: 0;

    h3 {
      margin: 0;
      color: #20251f;
      font-size: 14px;
      font-weight: 500;
      line-height: 1.2;
    }
  }

  &__amount {
    display: flex;
    align-items: center;
    gap: 4px;
    color: #20251f;
    font-size: 18px;
    font-weight: 700;
    line-height: 1;

    img {
      width: 16px;
      height: 18px;
      margin-top: 0;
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
    min-width: 58px;
    height: 18px;
    border-radius: 100px;
    background: #6ab654;
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 8px;
    font-weight: 700;
  }

  &__button {
    min-width: 58px;
    height: 18px;
    border: 0;
    border-radius: 100px;
    background: #6ab654;
    color: #ffffff;
    font-size: 8px;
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
    gap: 5px;
    color: #9fb3bd;
    font-size: 9px;

    button {
      width: 20px;
      height: 20px;
      border: 0;
      border-radius: 6px;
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
        width: 13px;
        height: 13px;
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
    &__content {
      flex-direction: column;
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
