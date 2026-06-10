<template>
  <main class="gift-cards-listing">
    <section class="wallet-card">
      <div class="wallet-card__content">
        <p>{{ $t('wallet-amount') }}</p>
        <div class="wallet-card__amount">
          <img src="../../assets/images/pharmacy/riyal-green.svg" alt="SAR">
          <span>{{ userWalletAmount }}</span>
        </div>
      </div>

      <button class="wallet-card__icon" type="button" :aria-label="$t('wallet')">
        <img src="../../assets/images/pharmacy/gift-card-blue-bg-wallet-icon.svg" alt="">
      </button>

      <form class="wallet-card__form" @submit.prevent="redeemGiftCard">
        <label for="vault-code">{{ $t('enter-wallet-code') }}</label>
        <div>
          <input id="vault-code" type="text" placeholder="XXXX-XXXX-XXXX" v-model="cardNumber" required>
          <button type="submit" :disabled="isRedeeming">{{ $t('redeem') }}</button>
        </div>
      </form>
    </section>

    <section class="gift-card-section">
      <div class="gift-card-section__header">
        <h2>{{ $t('your-collection') }}</h2>
      </div>

      <div class="gift-card-grid">
        <template v-for="giftCard of myGiftCards">
          <GiftCard :giftCard="giftCard" @redeemed="handleGiftCardRedeemed" />
        </template>
      </div>

      <button class="view-all" type="button" v-if="showMyGiftCardsViewAllBtn" @click="handleViewAllMyGiftCards">{{
        $t('view-all') }}</button>
    </section>

    <section class="gift-card-section">
      <div class="gift-card-section__header">
        <h2>{{ $t('available-gift-card') }}</h2>
      </div>

      <div class="gift-card-grid">
        <template v-for="giftCard of giftCards">
          <GiftCard :giftCard="giftCard" @redeemed="handleGiftCardRedeemed" />
        </template>
      </div>

      <button class="view-all" type="button" v-if="showGiftCardsViewAllBtn" @click="handleViewAllGiftCards">{{
        $t('view-all') }}</button>
    </section>
  </main>
</template>

<script>
import GiftCard from '../../components/pharmacy/gift-card.vue';
import { ROUTE_NAMES } from '../../constants/epharmacy';
import { userService } from '../../services';
import { EPharmacyService } from '../../services/e-pharmacy.service';

export default {
  name: 'gift-cards-listing',
  components: {
    GiftCard,
  },
  data() {
    return {
      giftCards: [],
      myGiftCards: [],
      myGiftCardsFilters: {
        page: 1,
        totalPages: 0,
        limit: 10,
        total_records: 0
      },
      filters: {
        page: 1,
        totalPages: 0,
        limit: 10,
        total_records: 0
      },
      userWalletAmount: 0,
      cardNumber: '',
      isRedeeming: false,
    }
  },
  methods: {
    getGiftCards(viewAll = false) {
      if (viewAll) this.giftCards = [];
      const query = `?page=${this.filters.page}&perPage=${this.filters.limit}`;
      EPharmacyService.getGiftCards(query).then((resp) => {
        const { status, data } = resp.data;
        if (status) {
          const { items = [], limit, page, totalPages, total_records } = data;
          this.giftCards = items.map(i => ({ ...i, BANNER_IMAGE: this.getPharmacyImageUrl(i.BANNER_IMAGE) }));
          this.filters.totalPages = totalPages;
          this.filters.total_records = total_records;
        }
      })
    },
    getMyGiftCards(viewAll = false) {
      if (viewAll) this.myGiftCards = [];
      const query = `?page=${this.myGiftCardsFilters.page}&perPage=${this.myGiftCardsFilters.limit}`;
      EPharmacyService.getMyGiftCards(query).then((resp) => {
        const { status, data } = resp.data;
        if (status) {
          const { items = [], limit, page, totalPages, total_records } = data;
          this.myGiftCards = items.map((giftCard => {
            return {
              ...giftCard,
              ...giftCard.GIFT_CARD,
              BANNER_IMAGE: this.getPharmacyImageUrl(giftCard.GIFT_CARD.BANNER_IMAGE),
              CARD_NUMBER: giftCard.CARD_NUMBER,
              SERIAL_NUMBER: giftCard.SERIAL_NUMBER,
            }
          }));
          this.myGiftCardsFilters.totalPages = totalPages;
          this.myGiftCardsFilters.total_records = total_records;
        }
      })
    },
    handleViewAllMyGiftCards() {
      this.myGiftCardsFilters.limit = this.myGiftCardsFilters.total_records;
      this.getMyGiftCards(true);
    },
    handleViewAllGiftCards() {
      this.filters.limit = this.filters.total_records;
      this.getGiftCards(true);
    },
    getUserWalletAmount() {
      userService.getUserWalletAmount().then((resp) => {
        const { status, data = {} } = resp.data;
        if (status) {
          this.userWalletAmount = data.wallet_balance || 0;
        }
      });
    },
    getApiErrorMessage(err) {
      return err && err.response && err.response.data && err.response.data.message;
    },
    handleGiftCardRedeemed() {
      this.getUserWalletAmount();
      this.getMyGiftCards();
    },
    redeemGiftCard() {
      const giftCardCode = (this.cardNumber || '').trim();
      if (!giftCardCode) {
        this.failureToast(this.$t('enter-wallet-code'));
        return;
      }

      this.isRedeeming = true;
      EPharmacyService.redeemGiftCard({ giftCardCode }).then((resp) => {
        const { status = false, message = '' } = resp.data || {};
        if (status) {
          this.successToast(message || this.$t('giftCardRedeemedSuccessfully'));
          this.cardNumber = '';
          this.getUserWalletAmount();
          this.getMyGiftCards();
          return;
        }

        this.failureToast(message || this.$t('error.somethingWentWrong'));
      }).catch((err) => {
        this.failureToast(this.getApiErrorMessage(err) || this.$t('error.somethingWentWrong'));
      }).finally(() => {
        this.isRedeeming = false;
      });
    },
  },
  computed: {
    showMyGiftCardsViewAllBtn() {
      return this.myGiftCardsFilters.totalPages > this.myGiftCardsFilters.page;
    },
    showGiftCardsViewAllBtn() {
      return this.filters.totalPages > this.filters.page;
    },
  },
  mounted() {
    this.getGiftCards();
    this.getMyGiftCards();
    this.getUserWalletAmount();
  }
};
</script>

<style lang="scss" scoped>
.gift-cards-listing {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem 0 3rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.wallet-card {
  min-height: 236px;
  border-radius: 18px;
  background: #1e445c;
  box-shadow: 0 16px 28px rgba(30, 68, 92, 0.2);
  padding: 32px 48px 34px;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 28px 36px;
  color: #ffffff;

  &__content {
    p {
      margin: 0 0 12px;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0;
    }
  }

  &__amount {
    display: flex;
    align-items: center;
    gap: 14px;
    color: #6ab654;
    font-size: 58px;
    font-weight: 700;
    line-height: 1;

    img {
      width: 50px;
      height: 54px;
    }
  }

  &__icon {
    align-self: center;
    width: 74px;
    height: 64px;
    border: 0;
    background: transparent;
    cursor: pointer;
    padding: 0;

    img {
      width: 100%;
      height: 100%;
      display: block;
    }
  }

  &__form {
    grid-column: 1 / -1;

    label {
      display: block;
      margin-bottom: 10px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0;
    }

    div {
      display: grid;
      grid-template-columns: 1fr 132px;
      gap: 48px;
    }

    input {
      width: 100%;
      height: 56px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 100px;
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      padding: 0 28px;
      outline: none;

      &::placeholder {
        color: rgba(255, 255, 255, 0.32);
      }
    }

    button {
      height: 56px;
      border: 0;
      border-radius: 100px;
      background: #6ab654;
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
  }
}

.gift-card-section {
  display: flex;
  flex-direction: column;
  gap: 18px;

  &__header {

    h2 {
      margin: 0;
      color: #1e445c;
      font-size: 24px;
      font-weight: 700;
    }
  }
}

.gift-card-grid {
  // display: grid;
  // grid-template-columns: repeat(2, minmax(0, 1fr));
  // gap: 28px 34px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(24rem, 1fr));
  gap: 1.5rem;
}

.view-all {
  align-self: center;
  border: 0;
  background: transparent;
  color: #6ab654;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

@media screen and (max-width: 768px) {
  .wallet-card {
    padding: 28px;

    &__form {
      div {
        grid-template-columns: 1fr;
        gap: 14px;
      }
    }
  }

  .gift-card-grid {
    grid-template-columns: 1fr;
  }
}

@media screen and (max-width: 520px) {
  .gift-cards-listing {
    padding-top: 1rem;
  }

  .wallet-card {
    grid-template-columns: 1fr;
    border-radius: 14px;
    padding: 24px;

    &__icon {
      display: none;
    }

    &__content {
      p {
        font-size: 16px;
      }
    }

    &__amount {
      font-size: 44px;

      img {
        width: 38px;
        height: 41px;
      }
    }
  }

  .gift-card-section {
    &__header {
      padding: 0;

      h2 {
        font-size: 20px;
      }
    }
  }
}
</style>
