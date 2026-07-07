<template>
  <main class="gift-card-payment-methods">
    <section class="payment-method-section">
      <div class="gift-card-preview">
        <GiftCard :giftCard="giftCard" preview />
      </div>

      <section class="wallet-section" v-if="userWalletAmount > 0">
        <div class="heading">
          <span>{{ $t("wallet") }}</span>
        </div>
        <div class="wallet-usage-part w200">
          <div class="upper-section">
            <div class="radio-field">
              <div class="radio">
                <input
                  id="use-wallet"
                  type="radio"
                  :checked="walletMode === 'full' || walletMode === 'partial'"
                  @change="walletMode = 'full'"
                />
              </div>
              <label for="use-wallet">{{ $t("use-wallet") }}</label>
            </div>
            <div class="radio-field">
              <div class="radio">
                <input
                  id="without-wallet"
                  type="radio"
                  :checked="walletMode === ''"
                  @change="walletMode = ''"
                />
              </div>
              <label for="without-wallet">{{ $t("without-wallet") }}</label>
            </div>
          </div>
          <div class="payment-type">
            <div class="left-part">
              <div class="radio-field">
                <div class="radio">
                  <input
                    id="use-full-amount"
                    type="radio"
                    name="wallet-payment-subtype"
                    :checked="walletMode === 'full'"
                    :disabled="walletMode === ''"
                    @change="walletMode = 'full'"
                  />
                </div>
                <label for="use-full-amount" class="w300" :class="{ disabled: walletMode === '' }">
                  {{ $t("use-full-amount") }}
                </label>
              </div>
            </div>
            <div class="right-part">
              <div class="total-amount w500">
                <span dir="ltr">
                  <img src="../../assets/images/pharmacy/riyal-green.svg" alt="SAR" />
                  {{ userWalletAmount }}
                </span>
              </div>
              <div class="radio-field">
                <div class="radio">
                  <input
                    id="use-partial"
                    type="radio"
                    name="wallet-payment-subtype"
                    :checked="walletMode === 'partial'"
                    :disabled="walletMode === ''"
                    @change="walletMode = 'partial'"
                  />
                </div>
                <label for="use-partial" class="w300" :class="{ disabled: walletMode === '' }">
                  {{ $t("use-partial") }}
                </label>
              </div>
            </div>
          </div>
          <div class="wallet-field" v-if="walletMode === 'partial'">
            <div class="field-container">
              <div class="field-part">
                <input
                  type="number"
                  min="0"
                  :max="maxWalletPayableAmount"
                  v-model.number="customWalletAmount"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <h1 v-if="remainingAmountToPay > 0">{{ $t("select-payment-method") }}</h1>

      <div class="methods-wrapper" v-if="remainingAmountToPay > 0">
        <template v-if="paymentMethods.length">
          <button class="particular-method" type="button" v-for="paymentMethod of paymentMethods"
            :key="paymentMethod.value" :class="{ active: selectedPaymentMethod === paymentMethod.value }"
            @click="onSelectPaymentMethod(paymentMethod)">
            <span class="radio-field">
              <input type="radio" name="gift-card-payment-method"
                :checked="selectedPaymentMethod === paymentMethod.value">
            </span>
            <span class="method-logo" :class="{ auto: paymentMethod.size === 'auto' }">
              <img :src="paymentMethod.icon" alt="">
            </span>
            <span class="method-title w200">{{ $t(paymentMethod.name) }}</span>
          </button>
        </template>
        <template v-else>
          <div class="no-payment-methods">
            <span class="w200">{{ $t("noPaymentMethodsAvailable") }}</span>
          </div>
        </template>
      </div>

      <template v-if="remainingAmountToPay > 0 && giftCardAmount">
        <TabbyCard :price="giftCardAmount" :currency="'SAR'" :lang="$i18n.locale" />
      </template>

      <section class="payment-summary">
        <div class="heading">
          <span>{{ $t("Order Summary") }}</span>
        </div>
        <div class="summary-items w200">
          <div class="particular-summary-item">
            <div class="item-name">
              <span>{{ $t("gift-card") }}</span>
            </div>
            <div class="item-amount">
              <span>{{ formatProductPrice(giftCardAmount) }}</span>
            </div>
          </div>
          <div class="particular-summary-item" v-if="walletAmountToPay">
            <div class="item-name">
              <span>{{ $t("payingByWallet") }}</span>
            </div>
            <div class="item-amount">
              <span>{{ formatProductPrice(walletAmountToPay) }}</span>
            </div>
          </div>
          <div class="particular-summary-item" v-if="walletAmountToPay">
            <div class="item-name">
              <span>{{ $t("remainingAmount") }}</span>
            </div>
            <div class="item-amount">
              <span>{{ formatProductPrice(remainingAmountToPay) }}</span>
            </div>
          </div>
          <div class="total-amount w500">
            <div class="title">
              <span>{{ $t("total") }}</span>
            </div>
            <div class="amount">
              <span dir="ltr">
                <img src="../../assets/images/pharmacy/Riyal_white.svg" alt="">
                {{ formatProductPrice(giftCardAmount) }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <template v-if="paymentMethods.length || remainingAmountToPay === 0">
        <label class="conditions-section">
          <input type="checkbox" v-model="acceptPolicy">
          <span>
            {{ $t("I acknowledge that I have reviewed and accept the") }}
            <button type="button" @click.prevent="goToReturnPolicy">
              {{ $t("return-policy") }}.
            </button>
          </span>
        </label>
        <button class="checkout-btn w200" type="button" @click="handleCheckout">
          {{ $t("checkout") }}
        </button>
      </template>

    </section>
  </main>
</template>

<script>
import { EPharmacyService, userService } from '../../services';
import GiftCard from '../../components/pharmacy/gift-card.vue';
import TabbyCard from "../../components/pharmacy/tabby-card.vue";

export default {
  name: "gift-card-payment-methods",
  components: {
    GiftCard,
    TabbyCard,
  },
  data() {
    return {
      selectedPaymentMethod: "",
      acceptPolicy: false,
      paymentMethods: [],
      giftCard: {},
      eGiftPayload: null,
      userWalletAmount: 0,
      walletMode: "",
      customWalletAmount: 0,
    };
  },
  computed: {
    isEGiftPurchase() {
      return this.$route.query.eGift && this.eGiftPayload;
    },
    giftCardAmount() {
      return +(this.giftCard.AMOUNT || this.giftCard.amount || 0);
    },
    maxWalletPayableAmount() {
      return Math.min(+this.userWalletAmount || 0, this.giftCardAmount);
    },
    walletAmountToPay() {
      if (this.walletMode === "full") {
        return this.maxWalletPayableAmount;
      }

      if (this.walletMode === "partial") {
        return Math.min(+(this.customWalletAmount || 0), this.maxWalletPayableAmount);
      }

      return 0;
    },
    remainingAmountToPay() {
      return Math.max(this.giftCardAmount - this.walletAmountToPay, 0);
    },
  },
  methods: {
    goToReturnPolicy() {
      this.navigateTo("Return Policy");
    },
    getPaymentMethods() {
      const query = `?type=giftCard`
      EPharmacyService.getPaymentMethods(query).then((resp) => {
        const { status, data = {} } = resp.data;
        if (status) {
          const paymentMethods = [
            {
              icon: require("../../assets/images/pharmacy/tamara-logo.png"),
              name: "tamara",
              value: "tamara",
            },
            {
              icon: require("../../assets/images/pharmacy/tabby.png"),
              name: "payLaterWithTabby",
              value: "tabby",
            },
            {
              icon: require("../../assets/images/pharmacy/credit-debit.svg"),
              name: "credit/debitCard",
              value: "hyperpay",
              size: "auto",
            },
          ]
          const items = data.items.map(i => i.VALUE_EN.toLowerCase());
          this.paymentMethods = paymentMethods.filter(method => items.includes(method.value));
          this.$forceUpdate();
        }
      })
    },
    getUserWalletAmount() {
      if (!userService.isAuthenticatedUser()) return;

      userService.getUserWalletAmount().then((resp) => {
        const { status, data = {} } = resp.data || {};
        if (status) {
          this.userWalletAmount = +data.wallet_balance || 0;
        }
      })
    },
    isWalletAmountValid() {
      if (this.walletMode !== "partial") return true;

      if (!this.customWalletAmount || +this.customWalletAmount <= 0) {
        this.warningToast(this.$t("selectWalletAmount"));
        return false;
      }

      if (+this.customWalletAmount > +this.userWalletAmount) {
        this.warningToast(this.$t("providedAmountLessThanWalletAmount"));
        return false;
      }

      if (+this.customWalletAmount > this.giftCardAmount) {
        this.warningToast(this.$t("walletAmountCannotBeMoreThanOrder"));
        return false;
      }

      return true;
    },
    handleCheckout() {
      if (!this.acceptPolicy) {
        this.warningToast(this.$t("acceptThePolicyToCheckout"));
      } else if (!this.isWalletAmountValid()) {
        return;
      } else if (this.remainingAmountToPay === 0) {
        this.purchaseDigitalGiftCard();
      } else if (!this.selectedPaymentMethod) {
        this.warningToast(this.$t("pleaseSelectPaymentMethodToProceed"));
      } else {
        this.purchaseDigitalGiftCard();
      }
    },
    onSelectPaymentMethod(paymentMethod) {
      this.selectedPaymentMethod = paymentMethod.value;
    },
    getPurchasePaymentMethod() {
      return this.remainingAmountToPay === 0 ? "wallet" : this.selectedPaymentMethod;
    },
    appendWalletAmountToPayload(payload) {
      if (this.remainingAmountToPay === 0) return;
      payload.wallet_amount = this.walletAmountToPay || 0;
    },
    appendWalletAmountToFormData(formData) {
      if (this.remainingAmountToPay === 0) return;
      formData.append("wallet_amount", this.walletAmountToPay || 0);
    },
    getTabbyCheckoutUrl(data = {}) {
      const urls = data && data.urls ? data.urls : {};
      const configuration = urls.configuration || data.configuration;
      const availableProducts = configuration && configuration.available_products;
      const installments = availableProducts && availableProducts.installments;

      if (installments && installments.length > 0 && installments[0].web_url) {
        return installments[0].web_url;
      }

      return urls.web_url || "";
    },
    clearSendGiftCardCache() {
      sessionStorage.removeItem("sendGiftCardPayload");
      sessionStorage.removeItem("sendGiftCardDraft");
    },
    handleGiftCardPurchaseSuccess(data = {}, message = "") {
      this.clearSendGiftCardCache();

      const paymentMethod = data && data.payment_method ? data.payment_method : this.getPurchasePaymentMethod();
      const tabbyCheckoutUrl = paymentMethod === "tabby" ? this.getTabbyCheckoutUrl(data) : "";
      const checkoutUrl = data && data.urls ? data.urls.checkout_url : "";

      if (tabbyCheckoutUrl) {
        window.location.href = tabbyCheckoutUrl;
        return;
      }

      if (checkoutUrl) {
        window.location.href = checkoutUrl;
        return;
      }

      this.successToast(message || this.$t("giftCardPurchasedSuccessfully"));
      this.navigateTo("Gift Cards Listing");
    },
    purchaseDigitalGiftCard() {
      if (this.isEGiftPurchase) {
        this.purchaseEGiftCard();
        return;
      }

      const body = {
        giftCardId: +this.giftCard.ID,
        payment_method: this.getPurchasePaymentMethod(),
        
        // Pass customization parameters if they exist in query
        amount: this.giftCard.AMOUNT ? +this.giftCard.AMOUNT : undefined,
        sender_name: this.giftCard.senderName || undefined,
        sender_phone: this.giftCard.senderPhone || undefined,
        sender_email: this.giftCard.senderEmail || undefined,
        recipient_name: this.giftCard.recipientName || undefined,
        recipient_phone: this.giftCard.recipientPhone || undefined,
        message: this.giftCard.personalMessage || undefined,
        delivery_date: this.giftCard.deliveryDate || undefined,
        delivery_mode: this.giftCard.deliveryMode || undefined,
        
        // Custom card designs
        selected_template: this.giftCard.selectedTemplate || undefined,
        selected_color: this.giftCard.selectedColor || undefined,
        uploaded_image: this.giftCard.uploadedImage || undefined,
        card_message: this.giftCard.cardMessage || undefined,
        price_id: this.giftCard.priceId ? +this.giftCard.priceId : undefined,
      }
      this.appendWalletAmountToPayload(body);
      EPharmacyService.purchaseDigitalGiftCard(body).then((resp) => {
        const { status, data, message = '' } = resp.data;
        if (status) {
          this.handleGiftCardPurchaseSuccess(data, message);
        } else {
          this.failureToast(message || this.$t("somethingWentWrong"));
        }
      }).catch((error) => {
        this.failureToast(this.getApiErrorMessage(error) || this.$t("somethingWentWrong"));
      })
    },
    purchaseEGiftCard() {
      const formData = new FormData();
      const payload = this.eGiftPayload;

      formData.append("AMOUNT", payload.AMOUNT);
      formData.append("SENDER_NAME", payload.SENDER_NAME);
      formData.append("SENDER_PHONE_NUMBER", this.getPhoneNumberWithCountryCode(payload.SENDER_PHONE_NUMBER));
      formData.append("SENDER_EMAIL", payload.SENDER_EMAIL);
      formData.append("RECIPIENT_NAME", payload.RECIPIENT_NAME);
      formData.append("RECIPIENT_PHONE_NUMBER", this.getPhoneNumberWithCountryCode(payload.RECIPIENT_PHONE_NUMBER));
      formData.append("PERSONAL_MESSAGE", payload.PERSONAL_MESSAGE);
      formData.append("DELIVERY_DATE", payload.DELIVERY_DATE);
      formData.append("payment_method", this.getPurchasePaymentMethod());
      this.appendWalletAmountToFormData(formData);

      if (payload.DESIGN_IMAGE) {
        formData.append("DESIGN_IMAGE", this.dataUrlToFile(payload.DESIGN_IMAGE, "gift-card-design.png"));
      }

      EPharmacyService.purchaseEGiftCard(formData).then((resp) => {
        const { status, data, message = "" } = resp.data || {};
        if (status) {
          this.handleGiftCardPurchaseSuccess(data, message);
        } else {
          this.failureToast(message || this.$t("somethingWentWrong"));
        }
      }).catch((error) => {
        this.failureToast(this.getApiErrorMessage(error) || this.$t("somethingWentWrong"));
      });
    },
    dataUrlToFile(dataUrl, filename) {
      const arr = dataUrl.split(",");
      const mime = (arr[0].match(/:(.*?);/) || [])[1] || "image/png";
      const binaryString = atob(arr[1]);
      const bytes = new Uint8Array(binaryString.length);

      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      return new File([bytes], filename, { type: mime });
    },
    getPhoneNumberWithCountryCode(phoneNumber) {
      const digits = (phoneNumber || "").replace(/\D/g, "");

      if (digits.indexOf("966") === 0) {
        return `+${digits}`;
      }

      return `+966${digits}`;
    },
    getApiErrorMessage(error) {
      return error && error.response && error.response.data && error.response.data.message;
    },
  },
  mounted() {
    if (this.$route.query.eGift) {
      this.eGiftPayload = JSON.parse(sessionStorage.getItem("sendGiftCardPayload") || "null");
      if (!this.eGiftPayload) {
        this.navigateTo("Gift Cards Listing");
        return;
      }
      this.giftCard = {
        NAME: this.eGiftPayload.NAME,
        AMOUNT: this.eGiftPayload.AMOUNT,
        BANNER_IMAGE: this.eGiftPayload.BANNER_IMAGE,
      };
    } else {
      this.giftCard = this.$route.query;
    }
    this.getPaymentMethods();
    this.getUserWalletAmount();
  }
};
</script>

<style lang="scss" scoped>
.gift-card-payment-methods {
  width: var(--standard-width) !important;
  margin: 0 auto;
  padding-top: 6rem;
  display: flex;
  justify-content: center;

  @media screen and (max-width: 768px) {
    padding-top: 2rem;
  }
}

.no-payment-methods {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  color: crimson;
  // border: 1px solid #e2e8f0;
  // border-radius: 8px;
  // background: #ffffff;
  // box-shadow: 0 14px 26px rgba(30, 68, 92, 0.1);
}

.payment-method-section {
  width: 100%;
  max-width: 1044px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  h1 {
    margin: 0;
    color: #1e445c;
    font-size: 20px;
    font-weight: 700;
  }
}

.gift-card-preview {
  width: 100%;
  max-width: 320px;
}

.wallet-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1em;

  .heading {
    font-size: 20px;
    font-weight: 400;
    color: #1e445c;
  }

  .wallet-usage-part {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1em;

    .upper-section {
      width: 100%;
      display: flex;
      gap: 2em;
    }

    .radio-field {
      display: flex;
      gap: 1em;
      align-items: center;

      .radio {
        input[type="radio"] {
          width: 20px;
          height: 20px;
          opacity: 1 !important;
          accent-color: var(--theme-default-accent-color);
          outline: none;
          border: none;
        }
      }

      label {
        font-size: 16px;
        font-weight: 400;
        color: black;

        &.disabled {
          opacity: 0.5;
        }
      }
    }

    .payment-type {
      width: 100%;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1em;

      .right-part {
        display: flex;
        gap: 2em;
        align-items: center;

        .total-amount {
          color: var(--theme-default);
          font-weight: 400;
          font-size: 16px;
          padding-bottom: 0.5em;

          span {
            direction: ltr !important;
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;

            img {
              width: 18px;
              height: 20px;
              object-fit: contain;
            }
          }
        }
      }
    }
  }

  .wallet-field {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1em;

    .field-container {
      width: 100%;
      display: flex;

      .field-part {
        width: 100%;
        height: 45px;
        border: 1px solid #e2e8f0;
        border-start-start-radius: 6px;
        border-end-start-radius: 6px;
        padding: 0.1em 0.1em 0.1em 1em;

        input {
          border: none;
          outline: none;
          width: 100%;
          height: 100%;
        }
      }
    }
  }
}

.payment-summary {
  border: 1px solid #6ab654;
  border-radius: 9px;
  width: 100%;
  display: flex;
  flex-direction: column;

  .heading {
    font-size: 20px;
    font-weight: 400;
    color: #ffffff;
    background-color: #1e445c;
    border-radius: 9px 9px 0 0;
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
      gap: 1rem;
      font-size: 16px;
      font-weight: 400;
      color: #1c1c27;
      padding: 10px 15px 10px 25px;
    }

    .total-amount {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      color: #ffffff;
      background-color: #6ab654;
      font-size: 16px;
      font-weight: bold;
      border-radius: 0 0 9px 9px;
      padding: 10px 15px 10px 25px;

      .amount {
        span {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }

        img {
          width: 16px;
          height: 18px;
          object-fit: contain;
        }
      }
    }
  }
}

.methods-wrapper {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.particular-method {
  width: 100%;
  min-height: 68px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  padding: 0.75rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  text-align: start;
  cursor: pointer;

  &.active {
    border-color: var(--theme-default);
  }

  .radio-field {
    display: flex;
    align-items: center;

    input[type="radio"] {
      width: 18px;
      height: 18px;
      margin: 0;
      accent-color: var(--theme-default-accent-color);
      cursor: pointer;
    }
  }

  .method-logo {
    width: 52px;
    height: 52px;
    border-radius: 4px;
    background: #f8f8f8;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      max-width: 70%;
      max-height: 70%;
      object-fit: contain;
    }

    &.auto img {
      max-width: 30px;
      max-height: 30px;
    }
  }

  .method-title {
    color: #1c1c27;
    font-size: 20px;
  }
}

.conditions-section {
  width: fit-content;
  max-width: 100%;
  min-height: 38px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.45rem 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;

  input[type="checkbox"] {
    width: 16px;
    height: 16px;
    margin: 0;
    accent-color: var(--theme-default-accent-color);
  }

  span {
    color: #1c1c27;
    font-size: 15px;
    font-weight: 700;
  }

  button {
    border: 0;
    background: transparent;
    color: var(--theme-default);
    padding: 0;
    font: inherit;
    cursor: pointer;
  }
}

.checkout-btn {
  width: 100%;
  height: 50px;
  border: 0;
  border-radius: 7px;
  background: #1e445c;
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

@media screen and (max-width: 520px) {
  .gift-card-preview {
    max-width: 100%;
  }

  .particular-method {
    gap: 0.75rem;
    padding: 0.75rem;

    .method-title {
      font-size: 16px;
    }
  }

  .conditions-section {
    align-items: flex-start;

    span {
      font-size: 13px;
    }
  }
}
</style>
