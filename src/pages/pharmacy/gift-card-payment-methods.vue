<template>
  <main class="gift-card-payment-methods">
    <section class="payment-method-section">
      <article class="gift-card-summary">
        <img class="gift-card-summary__image" :src="giftCard.BANNER_IMAGE" alt="">
        <div class="gift-card-summary__content">
          <span>{{ $t("gift-card") }}</span>
          <h2>{{ $t(giftCard.NAME) }}</h2>
          <div class="gift-card-summary__amount">
            <img src="../../assets/images/pharmacy/riyal-green.svg" alt="SAR">
            <strong>{{ giftCard.AMOUNT }}</strong>
          </div>
        </div>
      </article>

      <h1>{{ $t("select-payment-method") }}</h1>

      <div class="methods-wrapper">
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

      <template v-if="paymentMethods.length">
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
import { EPharmacyService } from '../../services';

export default {
  name: "gift-card-payment-methods",
  data() {
    return {
      selectedPaymentMethod: "",
      acceptPolicy: false,
      paymentMethods: [],
      giftCard: {},
      eGiftPayload: null,
    };
  },
  computed: {
    isEGiftPurchase() {
      return this.$route.query.eGift && this.eGiftPayload;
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
              name: "tabby",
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
    handleCheckout() {
      if (!this.acceptPolicy) {
        this.warningToast(this.$t("acceptThePolicyToCheckout"));
      } else {
        if (!this.selectedPaymentMethod) {
          this.warningToast(this.$t("pleaseSelectPaymentMethodToProceed"));
        } else {
          this.purchaseDigitalGiftCard();
        }
      }
    },
    onSelectPaymentMethod(paymentMethod) {
      this.selectedPaymentMethod = paymentMethod.value;
    },
    purchaseDigitalGiftCard() {
      if (this.isEGiftPurchase) {
        this.purchaseEGiftCard();
        return;
      }

      const body = {
        giftCardId: +this.giftCard.ID,
        payment_method: this.selectedPaymentMethod,
        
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
      EPharmacyService.purchaseDigitalGiftCard(body).then((resp) => {
        const { status, data, message = '' } = resp.data;
        if (status) {
          const { urls: { checkout_url } } = data;
          if (checkout_url) {
            window.location.href = checkout_url;
          }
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
      formData.append("payment_method", this.selectedPaymentMethod);

      if (payload.DESIGN_IMAGE) {
        formData.append("DESIGN_IMAGE", this.dataUrlToFile(payload.DESIGN_IMAGE, "gift-card-design.png"));
      }

      EPharmacyService.purchaseEGiftCard(formData).then((resp) => {
        const { status, data, message = "" } = resp.data || {};
        if (status) {
          const checkout_url = data && data.urls ? data.urls.checkout_url : "";
          if (checkout_url) {
            sessionStorage.removeItem("sendGiftCardPayload");
            sessionStorage.removeItem("sendGiftCardDraft");
            window.location.href = checkout_url;
          } else {
            this.failureToast(message || this.$t("somethingWentWrong"));
          }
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

.gift-card-summary {
  width: 100%;
  min-height: 150px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 14px 26px rgba(30, 68, 92, 0.1);
  padding: 1rem;
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 1.5rem;
  align-items: center;

  &__image {
    width: 100%;
    height: 120px;
    border-radius: 8px;
    object-fit: cover;
    display: block;
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;

    span {
      color: #6ab654;
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
    }

    h2 {
      margin: 0;
      color: #1e445c;
      font-size: 24px;
      font-weight: 700;
      line-height: 1.2;
    }
  }

  &__amount {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #6ab654;

    img {
      width: 24px;
      height: 26px;
    }

    strong {
      font-size: 32px;
      font-weight: 700;
      line-height: 1;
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
  .gift-card-summary {
    grid-template-columns: 1fr;

    &__image {
      height: 110px;
    }

    &__content {
      h2 {
        font-size: 20px;
      }
    }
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
