<template>
  <main class="gift-cards-listing">
    <div class="gift-cards-header-grid" v-if="isAuthenticated">
      <!-- SEND GIFT CARD CARD -->
      <section class="send-gift-card-card">
        <div class="card-left">
          <h2>{{ $t('send-gift-card') }}</h2>
          <p>{{ $t('send-gift-card-desc') }}</p>
          <ul class="features-list">
            <li>
              <span class="check-icon">✓</span>
              <span>{{ $t('instant-delivery-via-email-or-sms') }}</span>
            </li>
            <li>
              <span class="check-icon">✓</span>
              <span>{{ $t('personalize-your-message') }}</span>
            </li>
            <li>
              <span class="check-icon">✓</span>
              <span>{{ $t('safe-and-secure-transfers') }}</span>
            </li>
          </ul>
          <button class="send-btn" type="button" @click="goToSendGiftCard">
            <span class="paper-plane-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </span>
            {{ $t('send-a-gift-card') }}
          </button>
        </div>
        <div class="card-right">
          <!-- Floating card visual decoration -->
          <div class="floating-gift-card">
            <div class="floating-logo">
              <img src="../../assets/images/logo/ash-icon.png" alt="" />
            </div>
            <div class="floating-decor">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)"
                stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </div>
          </div>
        </div>
      </section>

      <!-- WALLET AMOUNT CARD -->
      <section class="wallet-card-redesigned">
        <div class="wallet-card-top">
          <div class="wallet-card-content">
            <span class="wallet-card-label">{{ $t('wallet-amount') }}</span>
            <div class="wallet-card-amount">
              <img src="../../assets/images/pharmacy/riyal-green.svg" alt="SAR">
              <span>{{ userWalletAmount }}</span>
            </div>
          </div>

          <div class="wallet-card-icon-wrapper">
            <img src="../../assets/images/pharmacy/gift-card-blue-bg-wallet-icon.svg" alt="">
          </div>
        </div>

        <form class="wallet-card-form" @submit.prevent="redeemGiftCard">
          <label for="vault-code" class="wallet-card-form-label">{{ $t('enter-vault-code-label') }}</label>
          <div class="wallet-card-input-group">
            <input id="vault-code" type="text" placeholder="XXXX-XXXX-XXXX" v-model="cardNumber" required>
            <button type="submit" :disabled="isRedeeming">{{ $t('redeem') }}</button>
          </div>
        </form>
      </section>
    </div>

    <section class="gift-card-section" v-if="isAuthenticated">
      <div class="gift-card-section__header">
        <h2>{{ $t('your-collection') }}</h2>
      </div>

      <div class="gift-card-grid">
        <template v-for="giftCard of myGiftCards">
          <template>
            <GiftCard :key="giftCard.ID || giftCard.CARD_NUMBER" :giftCard="giftCard" @redeemed="handleGiftCardRedeemed" />
          </template>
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
          <template>
            <GiftCard :key="giftCard.ID" :giftCard="giftCard" @redeemed="handleGiftCardRedeemed" />
          </template>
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
          const { items = [], totalPages, total_records } = data;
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
          const { items = [], totalPages, total_records } = data;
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
    goToSendGiftCard() {
      this.navigateTo(ROUTE_NAMES.SEND_GIFT_CARD);
    },
  },
  computed: {
    isAuthenticated() {
      return userService.isAuthenticatedUser();
    },
    showMyGiftCardsViewAllBtn() {
      return this.myGiftCardsFilters.totalPages > this.myGiftCardsFilters.page;
    },
    showGiftCardsViewAllBtn() {
      return this.filters.totalPages > this.filters.page;
    },
  },
  mounted() {
    this.getGiftCards();
    if (userService.isAuthenticatedUser()) {
      this.getMyGiftCards();
      this.getUserWalletAmount();
    }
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
  gap: 2.5rem;
}

.gift-cards-header-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  width: 100%;

  @media screen and (max-width: 991px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}

.send-gift-card-card {
  background: linear-gradient(135deg, #3d7a5a 0%, #2e5942 100%);
  border-radius: 18px;
  box-shadow: 0 16px 28px rgba(61, 122, 90, 0.15);
  padding: 32px;
  display: flex;
  justify-content: space-between;
  color: #ffffff;
  min-height: 236px;
  overflow: hidden;
  position: relative;

  .card-left {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    z-index: 2;
    flex: 1;

    h2 {
      font-size: 22px;
      font-weight: 700;
      margin: 0 0 8px;
      color: #ffffff;
      text-transform: uppercase;
    }

    p {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.85);
      margin: 0 0 16px;
      line-height: 1.4;
      max-width: 90%;
    }
  }

  .features-list {
    list-style: none;
    padding: 0;
    margin: 0 0 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    li {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;

      .check-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 16px;
        height: 16px;
        background: rgba(255, 255, 255, 0.2);
        color: #ffffff;
        border-radius: 50%;
        font-size: 9px;
        font-weight: bold;
      }
    }
  }

  .send-btn {
    align-self: flex-start;
    background: #6ab654;
    color: #ffffff;
    border: none;
    border-radius: 100px;
    padding: 10px 24px;
    font-size: 14px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: background 0.2s ease, transform 0.1s ease;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);

    &:hover {
      background: #5fa54a;
      transform: translateY(-1px);
    }

    &:active {
      transform: translateY(0);
    }

    .paper-plane-icon {
      display: inline-flex;
    }
  }

  .card-right {
    position: relative;
    width: 140px;
    display: flex;
    align-items: center;
    justify-content: center;

    @media screen and (max-width: 480px) {
      display: none;
    }
  }

  .floating-gift-card {
    width: 130px;
    height: 82px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 10px;
    position: relative;
    transform: rotate(-15deg) translateY(-10px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
    backdrop-filter: blur(5px);
    display: flex;
    align-items: center;
    justify-content: center;

    .floating-logo {
      width: 42px;
      height: 57px;
      opacity: 0.9;
      filter: brightness(0) invert(1);

      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
    }

    .floating-decor {
      position: absolute;
      top: -15px;
      right: -15px;
      transform: rotate(15deg);
      animation: floatPlane 3s ease-in-out infinite alternate;
    }
  }
}

@keyframes floatPlane {
  0% {
    transform: translate(0, 0) rotate(15deg);
  }

  100% {
    transform: translate(5px, -5px) rotate(10deg);
  }
}

.wallet-card-redesigned {
  min-height: 236px;
  border-radius: 18px;
  background: #1e445c;
  box-shadow: 0 16px 28px rgba(30, 68, 92, 0.2);
  padding: 32px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #ffffff;

  .wallet-card-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20px;
  }

  .wallet-card-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .wallet-card-label {
    font-size: 13px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.7);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .wallet-card-amount {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #6ab654;
    font-size: 48px;
    font-weight: 700;
    line-height: 1;

    img {
      width: 42px;
      height: 46px;
    }
  }

  .wallet-card-icon-wrapper {
    background: rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 24px;
      height: 24px;
    }
  }

  .wallet-card-form {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .wallet-card-form-label {
      font-size: 11px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.7);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .wallet-card-input-group {
      display: flex;
      gap: 16px;

      @media screen and (max-width: 480px) {
        flex-direction: column;
        gap: 10px;
      }
    }

    input {
      flex: 1;
      height: 48px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 100px;
      background: #142e3f;
      color: #ffffff;
      padding: 0 24px;
      outline: none;
      font-size: 14px;
      transition: border-color 0.2s;

      &:focus {
        border-color: rgba(255, 255, 255, 0.4);
      }

      &::placeholder {
        color: rgba(255, 255, 255, 0.3);
      }
    }

    button {
      height: 48px;
      border: 0;
      border-radius: 100px;
      background: #6ab654;
      color: #ffffff;
      font-size: 14px;
      font-weight: 700;
      padding: 0 32px;
      cursor: pointer;
      transition: background 0.2s;

      &:hover {
        background: #5fa54a;
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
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
  .gift-card-grid {
    grid-template-columns: 1fr;
  }
}

@media screen and (max-width: 520px) {
  .gift-cards-listing {
    padding-top: 1rem;
  }

  .send-gift-card-card {
    padding: 24px;

    .card-left {
      h2 {
        font-size: 18px;
      }

      p {
        font-size: 13px;
        max-width: 100%;
      }
    }
  }

  .wallet-card-redesigned {
    border-radius: 14px;
    padding: 24px;

    .wallet-card-amount {
      font-size: 38px;

      img {
        width: 32px;
        height: 36px;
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
