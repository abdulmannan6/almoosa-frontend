<template>
  <main class="gift-cards-listing">
    <h1 class="gift-cards-title" v-if="isAuthenticated">{{ $t('gift-card') }}</h1>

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
          <img class="premium-gift-card-icon" src="../../assets/images/pharmacy/premium-healthcare-giftcard.svg" alt="">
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

    <div class="gift-card-tabs" v-if="showGiftCardTabs">
      <button
        type="button"
        :class="{ active: activeGiftCardTab === 'collection' }"
        @click="setActiveGiftCardTab('collection')"
      >
        <span>{{ $t('gift-card-collection') }}</span>
        <small v-if="activeGiftCardTab === 'collection' && myGiftCardsFilters.total_records">
          {{ myGiftCardsFilters.total_records }}
        </small>
      </button>
      <button
        type="button"
        :class="{ active: activeGiftCardTab === 'sent' }"
        @click="setActiveGiftCardTab('sent')"
      >
        <span>{{ $t('sent-gift-cards') }}</span>
        <small v-if="activeGiftCardTab === 'sent' && myGiftCardsFilters.total_records">
          {{ myGiftCardsFilters.total_records }}
        </small>
      </button>
      <button
        type="button"
        :class="{ active: activeGiftCardTab === 'received' }"
        @click="setActiveGiftCardTab('received')"
      >
        <span>{{ $t('received-gift-cards') }}</span>
        <small v-if="activeGiftCardTab === 'received' && myGiftCardsFilters.total_records">
          {{ myGiftCardsFilters.total_records }}
        </small>
      </button>
    </div>

    <section class="gift-card-section" v-if="showAvailableGiftCardsSection">
      <div class="gift-card-section__header">
        <h2>{{ $t('available-gift-cards') }}</h2>
      </div>

      <div class="gift-card-grid" v-if="giftCards.length">
        <template v-for="giftCard of giftCards">
          <template>
            <GiftCard :key="giftCard.ID" :giftCard="giftCard" @redeemed="handleGiftCardRedeemed" />
          </template>
        </template>
      </div>
      <div class="gift-card-empty-state" v-else>
        {{ $t('noRecord') }}
      </div>

      <button class="view-all" type="button" v-if="showGiftCardsViewAllBtn" @click="handleViewAllGiftCards">{{
        $t('view-all') }}</button>
    </section>

    <section class="gift-card-section gift-card-section--collection" v-if="showPurchasedGiftCardsSection">
      <div class="gift-card-section__header" v-if="activeGiftCardTab === 'collection'">
        <h2>{{ collectionSectionTitle }}</h2>
      </div>

      <div class="gift-card-grid" :class="{ 'gift-card-grid--tab-content': activeGiftCardTab !== 'collection' }" v-if="myGiftCards.length">
        <template v-for="giftCard of myGiftCards">
          <template>
            <GiftCard
              :key="giftCard.ID || giftCard.CARD_NUMBER"
              :giftCard="giftCard"
              :listingType="activeGiftCardType"
              @edit-scheduled="openDeliveryDateDialog"
              @redeemed="handleGiftCardRedeemed"
            />
          </template>
        </template>
      </div>
      <div class="gift-card-empty-state" v-else>
        {{ $t('noRecord') }}
      </div>

      <button class="view-all" type="button" v-if="showMyGiftCardsViewAllBtn" @click="handleViewAllMyGiftCards">{{
        $t('view-all') }}</button>
    </section>

    <GiftCardDeliveryDateDialog
      v-if="selectedScheduledGiftCard"
      :giftCard="selectedScheduledGiftCard"
      @close="selectedScheduledGiftCard = null"
      @updated="handleGiftCardDeliveryDateUpdated"
    />
  </main>
</template>

<script>
import GiftCard from '../../components/pharmacy/gift-card.vue';
import GiftCardDeliveryDateDialog from '../../components/pharmacy/dialogs/gift-card-delivery-date-dialog.vue';
import { ROUTE_NAMES } from '../../constants/epharmacy';
import { userService } from '../../services';
import { EPharmacyService } from '../../services/e-pharmacy.service';

export default {
  name: 'gift-cards-listing',
  components: {
    GiftCard,
    GiftCardDeliveryDateDialog,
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
      activeGiftCardTab: 'collection',
      selectedScheduledGiftCard: null,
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
      const query = `?page=${this.myGiftCardsFilters.page}&perPage=${this.myGiftCardsFilters.limit}&type=${this.activeGiftCardType}`;
      EPharmacyService.getMyGiftCards(query).then((resp) => {
        const { status, data } = resp.data;
        if (status) {
          const { items = [], totalPages, total_records } = data;
          this.myGiftCards = items.map((giftCard => {
            const card = giftCard.GIFT_CARD || giftCard;
            const bannerImage = card.BANNER_IMAGE
              || giftCard.DESIGN_URL
              || giftCard.DESIGN_IMAGE
              || giftCard.DESIGN_IMAGE_URL
              || giftCard.design_image;
            return {
              ...giftCard,
              ...card,
              PURCHASED_GIFT_CARD_ID: giftCard.ID,
              GIFT_CARD_ID: giftCard.GIFT_CARD_ID || giftCard.GIFTT_CARD_ID || card.ID,
              BANNER_IMAGE: bannerImage ? this.getPharmacyImageUrl(bannerImage) : '',
              CARD_NUMBER: giftCard.CARD_NUMBER,
              SERIAL_NUMBER: giftCard.SERIAL_NUMBER,
              STATUS: giftCard.STATUS,
              DELIVERY_DATE: giftCard.DELIVERY_DATE,
              DELIVERY_SMS_SENT_AT: giftCard.DELIVERY_SMS_SENT_AT,
              SENDER_NAME: giftCard.SENDER_NAME,
              SENDER_PHONE_NUMBER: giftCard.SENDER_PHONE_NUMBER,
              SENDER_EMAIL: giftCard.SENDER_EMAIL,
              RECIPIENT_NAME: giftCard.RECIPIENT_NAME,
              RECIPIENT_PHONE_NUMBER: giftCard.RECIPIENT_PHONE_NUMBER,
              PERSONAL_MESSAGE: giftCard.PERSONAL_MESSAGE,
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
    setActiveGiftCardTab(tab) {
      if (this.activeGiftCardTab === tab) return;

      this.activeGiftCardTab = tab;
      this.myGiftCardsFilters.page = 1;
      this.myGiftCardsFilters.limit = 10;
      this.myGiftCardsFilters.totalPages = 0;
      this.myGiftCardsFilters.total_records = 0;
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
    openDeliveryDateDialog(giftCard) {
      this.selectedScheduledGiftCard = giftCard;
    },
    handleGiftCardDeliveryDateUpdated() {
      this.selectedScheduledGiftCard = null;
      this.getMyGiftCards(true);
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
    showGiftCardTabs() {
      return this.isAuthenticated;
    },
    showAvailableGiftCardsSection() {
      return !this.isAuthenticated || this.activeGiftCardTab === 'collection';
    },
    showPurchasedGiftCardsSection() {
      return this.isAuthenticated;
    },
    showMyGiftCardsViewAllBtn() {
      return this.myGiftCardsFilters.totalPages > this.myGiftCardsFilters.page;
    },
    showGiftCardsViewAllBtn() {
      return this.filters.totalPages > this.filters.page;
    },
    activeGiftCardType() {
      return this.activeGiftCardTab === 'collection' ? 'my' : this.activeGiftCardTab;
    },
    collectionSectionTitle() {
      if (this.activeGiftCardTab === 'sent') return this.$t('sent-gift-cards');
      if (this.activeGiftCardTab === 'received') return this.$t('received-gift-cards');
      return this.$t('my-collection');
    },
  },
  mounted() {
    if (!this.isAuthenticated) {
      this.activeGiftCardTab = 'collection';
    }
    this.getGiftCards();
    if (this.isAuthenticated) {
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
  padding: 2rem 0 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
}

.gift-cards-title {
  margin: 0;
  color: #1e445c;
  font-size: 34px;
  font-weight: 700;
  line-height: 1.2;
}

.gift-cards-header-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.75rem;
  width: 100%;

  @media screen and (max-width: 991px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}

.send-gift-card-card {
  background: #3b7638;
  border-radius: 24px;
  box-shadow: 0 34px 46px rgba(30, 68, 92, 0.28);
  padding: 22px 44px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #ffffff;
  min-height: 250px;
  overflow: hidden;
  position: relative;

  .card-left {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    z-index: 2;
    flex: 1;
    height: 100%;

    h2 {
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 10px;
      color: #ffffff;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    p {
      font-size: 15px;
      color: rgba(255, 255, 255, 0.85);
      margin: 0 0 22px;
      line-height: 1.45;
      max-width: 360px;
    }
  }

  .features-list {
    list-style: none;
    padding: 0;
    margin: 0 0 24px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    li {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;

      .check-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 18px;
        height: 18px;
        background: #78bf5e;
        color: #3b7638;
        border-radius: 50%;
        font-size: 10px;
        font-weight: bold;
      }
    }
  }

  .send-btn {
    align-self: flex-start;
    background: #6ab654;
    color: #ffffff;
    border: none;
    border-radius: 10px;
    padding: 14px 34px;
    font-size: 18px;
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
    width: 210px;
    display: flex;
    align-items: center;
    justify-content: center;

    @media screen and (max-width: 480px) {
      display: none;
    }
  }

  .premium-gift-card-icon {
    // width: 310px;
    // height: 145px; 
    object-fit: contain;
    transform: rotate(-18deg);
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
  border-radius: 24px;
  background: #1e445c;
  box-shadow: 0 34px 46px rgba(30, 68, 92, 0.32);
  padding: 32px 48px;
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
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 55px;
      height: 55px;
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

.gift-card-tabs {
  width: 580px;
  max-width: 100%;
  min-height: 64px;
  border: 1px solid #d8e2dc;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 10px 22px rgba(30, 68, 92, 0.1);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: center;
  padding: 8px;
  margin-top: -6px;

  button {
    height: 48px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #7b8b9b;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    padding: 0 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition: background 0.2s ease, color 0.2s ease;

    &.active {
      background: #4a7f31;
      color: #ffffff;
      box-shadow: 0 8px 16px rgba(74, 127, 49, 0.2);
    }

    small {
      min-width: 24px;
      height: 24px;
      border-radius: 100px;
      background: rgba(255, 255, 255, 0.18);
      color: #ffffff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0 8px;
      font-size: 12px;
      font-weight: 800;
    }
  }
}

.gift-card-section {
  display: flex;
  flex-direction: column;
  gap: 22px;

  &--collection {
    margin-top: 2.75rem;
  }

  &__header {
    padding-left: 40px;

    h2 {
      margin: 0;
      color: #1e445c;
      font-size: 28px;
      font-weight: 700;
    }
  }
}

.gift-card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2rem 1.75rem;

  &--tab-content {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.gift-card-empty-state {
  min-height: 150px;
  border: 1px dashed rgba(30, 68, 92, 0.22);
  border-radius: 16px;
  background: #ffffff;
  color: #7b8b9b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  box-shadow: 0 12px 24px rgba(30, 68, 92, 0.08);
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
  .gift-card-tabs {
    width: 100%;
    grid-template-columns: 1fr;
    min-height: auto;

    button {
      width: 100%;
    }
  }

  .gift-card-grid {
    grid-template-columns: 1fr;

    &--tab-content {
      grid-template-columns: 1fr;
    }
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
