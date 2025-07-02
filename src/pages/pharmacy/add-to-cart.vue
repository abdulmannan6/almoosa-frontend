<template>
  <div class="add-to-cart-main">
    <div class="back-navigation-section">
      <div class="back-navigation" @click="goBack()">
        <div class="arrow-icon">
          <img src="../../assets/images/pharmacy/chevron_backward.svg" alt="" />
        </div>
        <div class="navigation-text">
          <span>{{ $t("back") }}</span>
        </div>
      </div>
    </div>
    <div class="cart-section">
      <div class="cart-left">
        <div class="products-listing">
          <div class="particular-product" v-for="(product, index) of cartProducts">
            <div class="upper-section">
              <div class="product-detail">
                <div class="product-image" @click="goToProductDetail(product)">
                  <template v-if="product.IMAGE || product.IMAGES">
                    <img :src="getPharmacyImageUrl(
                      product.IMAGE
                        ? product.IMAGE
                        : product.IMAGES
                          ? product.IMAGES[0]
                          : ''
                    )
                      " alt="" />
                  </template>
                  <template v-else>
                    <img :src="require('../../assets/images/pharmacy/product-placeholder.png')
                      " alt="" />
                  </template>
                </div>
                <div class="product-desc">
                  <div class="product-title w200">
                    <span>{{
                      getLangSpecifiedString(
                        product.VIEWPRODUCT_MEDICINE_NAME,
                        product.VIEWPRODUCT_ARABIC_NAME
                      )
                    }}</span>
                  </div>
                  <div class="offer-detail" v-if="isOfferedProduct(product)">
                    <div class="img">
                      <img src="../../assets/images/pharmacy/offer-icon.svg">
                    </div>
                    {{ offerTitle(product) }}
                  </div>

                  <span class="presc-req no-stock" v-if="isProductOutOfStock(product)">
                    {{ $t("outOfStock") }}
                  </span>
                  <span class="presc-req" v-else-if="isProductPrescriptionRequired(product)">
                    {{ $t("prescriptionReq") }}
                  </span>
                  <span class="presc-req no-stock" v-else-if="isProductOfferExpired(product)">
                    {{ $t("offerExpired") }}
                  </span>
                  <template
                    v-if="!isProductOutOfStock(product) && !product.FREE_PRODUCT_IS_NO_STOCK && !isProductOfferExpired(product)">
                    <div class="product-price" :class="{ 'black': !isOfferAppliedOnProduct(product) }">
                      <span v-if="isDiscountedProduct(product)">
                        <!-- {{ $t("SAR") }} -->
                        <div class="img">
                          <img class="currency" src="../../assets/images/pharmacy/Riyal_red.svg" alt=""
                            v-if="isOfferAppliedOnProduct(product)">
                          <img class="currency" src="../../assets/images/pharmacy/Riyal_black.svg" alt="" v-else>
                        </div>
                        {{ formatProductPrice(product.TOTAL_PRICE_AFTER_DISCOUNT) }}
                      </span>
                      <span :class="{ strike: isDiscountedProduct(product) }">
                        <div class="img" v-if="!isDiscountedProduct(product)">
                          <img class="currency" src="../../assets/images/pharmacy/Riyal_red.svg" alt=""
                            v-if="isOfferAppliedOnProduct(product)">
                          <img class="currency" src="../../assets/images/pharmacy/Riyal_black.svg" alt="" v-else>
                        </div>

                        {{ formatProductPrice(product.TOTAL_PRICE_WITHOUT_DISCOUNT) }}
                      </span>
                      <span v-if="product.STOCK_VAT_PERCENTAGE">({{ formatProductPrice(product.STOCK_VAT_PERCENTAGE) }}%
                        {{ $t("VAT") }})</span>
                      <span class="strike" v-if="product.OBSELETE_PRE_OFFER_PRICE">
                        {{ formatProductPrice(product.OBSELETE_PRE_OFFER_PRICE) }}
                      </span>
                    </div>
                  </template>
                </div>
              </div>
              <div class="action-section">
                <div class="add-remove-section">
                  <div class="delete-icon" @click="removeFromCart(product.CART_ID, index)">
                    <img src="../../assets/images/pharmacy/delete-icon.svg" alt="" />
                  </div>
                </div>
                <div class="quantity-section w200" v-if="
                  !productId &&
                  !isProductOutOfStock(product) &&
                  !isProductOfferExpired(product)
                ">
                  <div class="operator" @click="decreaseProductQuantity(product)"
                    :class="{ disabled: !canDecreaseProductQuantity(product) }">
                    -
                  </div>
                  <div class="quantity">
                    <span>{{ product.CART_COUNT }}</span>
                  </div>
                  <div class="operator" @click="increaseProductQuantity(product)">
                    +
                  </div>
                </div>
                <div class="quantity-section w200"
                  v-else-if="!isProductOutOfStock(product) && !isProductOfferExpired(product)">
                  <span class="free-quantity">{{ $t("quantity") }}: {{ product.CART_COUNT }}</span>
                </div>
              </div>
            </div>
            <div class="lower-section">
              <div class="offer-message" v-if="showOfferMessage(product)">
                <span v-if="isBuyXGetXOffer(product)" class="info">
                  <div class="img">
                    <img src="../../assets/images/pharmacy/Info.svg" />
                  </div>
                  {{ $t('buyXGetXOfferMessage', {
                    moreRequired:
                      product.REQUIRED_MORE_FOR_OFFER,
                    freeProducts: product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY
                  }) }}
                </span>
                <template v-if="product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT">
                  <span v-if="!isCriteriaMetForSpecialOffer(product)">
                    <div class="img">
                      <img src="../../assets/images/pharmacy/Info.svg" />
                    </div>
                    {{ $t('specialOfferMessage', {
                      moreRequired: formatProductPrice(product.OFFER_MIN_SPEND_AMOUNT -
                        product.TOTAL_PRICE_WITHOUT_DISCOUNT),
                    }) }}<span dir="ltr">
                      <img class="currency" src="../../assets/images/pharmacy/Riyal_red.svg" /> {{
                        product.OFFER_DISCOUNT_VALUE }}
                    </span> {{
                      $t('of') }}
                    <span class="link" @click="goToFreeProductDetail(product.FREE_PRODUCT_ID)">{{
                      getLangSpecifiedString(product.FREE_PRODUCT_MEDICINE_NAME,
                        product.FREE_PRODUCT_ARABIC_NAME).split(' ')[0] }}</span>
                  </span>
                  <div class="eligible-product-detail" v-else-if="!isDiscountProductAlreadyInTheCart(product)">
                    <span>
                      {{ $t('youAreEligibleFor') }} <span class="price" dir="ltr"><img class="currency"
                          src="../../assets/images/pharmacy/Riyal_red.svg" /> {{
                            product.OFFER_DISCOUNT_VALUE }}</span> {{ $t('on') }} <span class="link"
                        @click="goToFreeProductDetail(product.FREE_PRODUCT_ID)">{{
                          getLangSpecifiedString(product.FREE_PRODUCT_MEDICINE_NAME,
                            product.FREE_PRODUCT_ARABIC_NAME).split(' ')[0] }}</span>
                    </span>
                    <div class="add-btn" v-if="!freeProductLoading">
                      <button @click="addDiscountProductToCart(product)">{{ $t('add') }}</button>
                    </div>
                    <div class="loader-section" v-else>
                      <div class="loader"></div>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
          <div class="add-more-btn" @click="goToHome()" v-if="!productId">
            <button>
              {{
                this.products.length ? $t("add-more-products") : $t("addProducts")
              }}
            </button>
          </div>
        </div>
      </div>
      <div class="cart-right">
        <div class="prescription-section" v-if="isPrescriptionRequired">
          <div class="presc-header">
            <div class="left">
              <div class="heading">
                <span>{{ $t("add-prescription") }}</span>
              </div>
              <div class="description w200" v-html="getLangSpecifiedString(
                prescriptionReqText.VALUE_EN,
                prescriptionReqText.VALUE_AR
              )
                "></div>
            </div>
            <div class="right">
              <div class="add-images-btn" v-if="prescriptions.length <= 4">
                <label for="add-img" style="cursor: pointer;">{{ $t("add-images") }}</label>
                <input type="file" @change="handleUploadPrescription($event)" style="display: none" id="add-img"
                  accept="image/*" />
              </div>
            </div>
          </div>
          <div class="prescription-images" v-if="prescriptions.length">
            <div class="images-wrapper">
              <div class="particular-prescription" v-for="(image, index) of prescriptions"
                @click="toggleImagePreview(image)">
                <div class="presc-image">
                  <img :src="image" alt="" />
                </div>
                <div class="delete-icon cp" @click="handleDeletePrescription(index)">
                  <img src="../../assets/images/pharmacy/delete-icon.svg" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="payment-method-section" v-if="productId">
          <div class="heading">
            <span>{{ $t("select-payment-method") }}</span>
          </div>
          <div class="methods-wrapper">
            <div class="particular-method" v-for="(paymentMethod, index) of paymentMethods" :key="index"
              @click="onChangePaymentMethod(paymentMethod.value)"
              :class="{ active: paymentMethod.value === currentPaymentMethod }">
              <div class="radio-field">
                <input type="radio" :checked="currentPaymentMethod === paymentMethod.value" />
              </div>
              <div class="method-logo">
                <img :src="paymentMethod.icon" alt="" />
              </div>
              <div class="method-title w200">
                <span>{{ $t(paymentMethod.name) }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="coupon-section">
          <template v-if="!productId && canApplyCoupon()">
            <div class="coupon-code-field" v-if="!isCouponApplied()">
              <label for="">{{ $t("coupon-code") }}</label>
              <div class="field-container">
                <div class="field-part">
                  <input type="text" v-model="order.coupon" />
                </div>
                <div class="add-btn">
                  <button :disabled="!order.coupon" type="button" @click="validateCoupon()">
                    {{ $t("add") }}
                  </button>
                </div>
              </div>
            </div>
            <div class="coupon-reward-section" v-else>
              <div class="reward-detail">
                <div class="reward-icon">
                  <img src="../../assets/images/pharmacy/reward-green-svg.svg" alt="" />
                </div>
                <div class="reward-text">
                  {{
                    order.couponDetail.TYPE === "percentage"
                      ? $t("cashback-rewarded-to-you", {
                        cashback: `${voucherCashback}%`,
                      })
                      : $t("sar") +
                      " " +
                      $t("cashback-rewarded-to-you", {
                        cashback: voucherCashback,
                      })
                  }}
                </div>
              </div>
              <div class="divider"></div>
              <div class="voucher-implication">
                <div class="left-part">
                  <div class="check-icon">
                    <img src="../../assets/images/pharmacy/dark-blue-check.svg" alt="" />
                  </div>
                  <div class="verify-text w200">
                    {{ $t("voucher-applied") }}
                  </div>
                </div>
                <div class="right-part">
                  <div class="remove-coupon w200" @click="handleRemoveCoupon()">
                    {{ $t("remove") }}
                  </div>
                </div>
              </div>
            </div>
          </template>

          <div class="wallet-section" v-if="isUserAuthenticated">
            <div class="heading">
              <span>{{ $t("wallet") }}</span>
            </div>
            <div class="wallet-usage-part w200">
              <div class="upper-section">
                <div class="radio-field">
                  <div class="radio">
                    <input type="radio"
                      :checked="order.paymentType === 'wallet' || order.paymentType === 'partial' || order.paymentType === 'full'"
                      id="use-wallet" @change="onChangePaymentType('wallet')" />
                  </div>
                  <label for="use-wallet">{{ $t("use-wallet") }}</label>
                </div>
                <div class="radio-field">
                  <div class="radio">
                    <input type="radio" :checked="order.paymentType === ''" id="without-wallet"
                      @change="onChangePaymentType('')" />
                  </div>
                  <label for="without-wallet">{{ $t("without-wallet") }}</label>
                </div>

              </div>
              <div class="payment-type">
                <div class="left-part">
                  <div class="radio-field">
                    <div class="radio">
                      <input type="radio" :checked="order.paymentSubType === 'full'" name="paymentSubType"
                        :disabled="order.paymentType !== 'wallet'" id="use-full-amount"
                        @change="onChangePaymentSubType('full')" />
                    </div>
                    <label for="use-full-amount" class="w300" :class="{ disabled: order.paymentType !== 'wallet' }">{{
                      $t("use-full-amount") }}</label>
                  </div>
                </div>
                <div class="right-part">
                  <div class="total-amount w500">
                    <span dir="ltr"><img src="../../assets/images/pharmacy/riyal-green.svg" /> {{ userWalletAmount
                    }}</span>
                  </div>
                  <div class="radio-field">
                    <div class="radio">
                      <input type="radio" name="paymentSubType" :disabled="order.paymentType !== 'wallet'"
                        @click="onChangePaymentSubType('partial')" id="use-partial"
                        :checked="order.paymentSubType === 'partial'" />
                    </div>
                    <label for="use-partial" class="w300" :class="{ disabled: order.paymentType !== 'wallet' }">{{
                      $t("use-partial") }}</label>
                  </div>
                </div>
              </div>
              <div class="wallet-field" v-if="order.paymentSubType === 'partial'">
                <div class="field-container">
                  <div class="field-part">
                    <input type="number" min="0" v-model="order.customWalletAmount"
                      @change="onChangeWalletAmount($event)" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="presc-side-info">
            <div class="info-icon">
              <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
            </div>
            <div class="description w200">
              <span>{{ $t("add-items-worth") }}
                <span style="color: #6ab654" class="amount w500" dir="ltr">
                  <img src="../../assets/images/pharmacy/riyal-green.svg" />
                  {{ freeDeliveryAmount }}</span>
                {{ $t("to-your-cart-for-free-delivery") }}
              </span>
            </div>
          </div>

          <div class="payment-summary">
            <div class="heading">
              <span>{{ $t("Order Summary") }}</span>
            </div>

            <div class="summary-items w200">
              <div class="particular-summary-item" v-for="summary of summaryItems">
                <div class="item-name" v-if="summary.title !== 'couponDiscount'">
                  <span>{{ $t(summary.title) }}</span>
                </div>
                <div class="item-name" v-else>
                  <span>{{ $t(summary.title) }}
                    {{
                      order.couponDetail
                        ? order.couponDetail.TYPE === "percentage"
                          ? `(${voucherCashback}%)`
                          : `(${$t("sar")} ${voucherCashback})`
                        : ""
                    }}</span>
                </div>
                <div class="item-amount">
                  <span>{{ formatProductPrice(summary.amount) }}</span>
                </div>
              </div>
              <div class="total-amount w500">
                <div class="title">
                  <span>{{ $t("total") }}</span>
                </div>
                <div class="amount">
                  <span dir="ltr">
                    <img src="../../assets/images/pharmacy/Riyal_white.svg" alt="">
                    {{ formatProductPrice(this.paymentSummary.totalAmount.amount) }}</span>
                </div>
              </div>
            </div>
          </div>
          <div class="only-text injected-html" v-html="getLangSpecifiedString(
            presRequiredText.VALUE_EN,
            presRequiredText.VALUE_AR
          )
            "></div>
          <template v-if="this.products.length">
            <div class="delivery-method-btn" v-if="!productId">
              <button @click="goToDeliveryMethod()" class="w500">
                {{ $t("select-delivery-method") }}
              </button>
            </div>
            <div class="delivery-method-btn" v-else>
              <button @click="handleCheckout()" class="w500">
                {{ $t("payNow") }}
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>
    <div class="free-shipping-dialog" v-if="openFreeShippingDialog">
      <freeShipping @handleClose="handleCloseFreeShippingDialog" :amount="freeDeliveryAmount"
        :currentAmount="this.paymentSummary.totalAmount.amount" />
    </div>
    <template v-if="openImagePreview">
      <image-preview @on-close="toggleImagePreview" :imageToPreviewFirst="imageToPreview" :images="prescriptions" />
    </template>


    <template v-if="openSpecialOfferDialogue">
      <SpecialOfferDialogue @onClose="openSpecialOfferPopup($event)" />
    </template>
  </div>
</template>

<script>
import freeShipping from "../../components/pharmacy/dialogs/free-shopping.vue";
import SpecialOfferDialogue from "../../components/pharmacy/dialogs/special-offer-dialogue.vue";
import imagePreview from "../../components/pharmacy/image-preview.vue";
import { OFFER_TYPES } from "../../constants/epharmacy";
import { EPharmacyService, userService } from "../../services";
import { mapActions, mapGetters } from "vuex";

export default {
  name: "add-to-cart",
  components: {
    freeShipping,
    imagePreview,
    SpecialOfferDialogue
  },
  data() {
    return {
      openSpecialOfferDialogue: false,
      paymentSummary: {
        subTotalExcelVat: {
          amount: 0,
        },
        subTotalInclVat: {
          amount: 0,
        },
        totalVat: {
          amount: 0,
        },
        couponDiscount: {
          amount: 0,
        },
        totalAmount: {
          amount: 0,
        },
      },
      freeProductLoading: false,
      OFFER_TYPES: OFFER_TYPES,
      productId: null,
      freeProductsBuffer: [],
      freeDeliveryAmount: 0,
      prescriptionReqText: {},
      order: {
        prescriptions: [],
        coupon: null,
        wallet_amount: 0,
        paymentType: "",
        paymentSubType: "",
        customWalletAmount: 0,
      },
      paymentMethods: [
        {
          icon: require("../../assets/images/pharmacy/tamara-logo.png"),
          name: "tamara",
          value: "tamara",
        },
        {
          icon: require("../../assets/images/pharmacy/credit-debit.svg"),
          name: "credit/debitCard",
          value: "hyperpay",
        },
      ],
      vatTax: 0,
      presRequiredText: {},
      prescriptions: [],
      couponDetail: null,
      products: [],
      openImagePreview: false,
      imageToPreview: {},
      couponAdded: false,
      openFreeShippingDialog: false,
      userWalletAmount: 0,
      productStatus: "",
      currentPaymentMethod: "hyperpay",
    };
  },
  mounted() {

    this.getCmsSettings();
    if (userService.isAuthenticatedUser()) this.getUserWalletAmount();
    this.productId = this.$route.query.productId;
    if (this.productId) {
      this.getProductById();
    } else {
      this.getCart();
      if (this.orderData) {
        const { prescriptions = [] } = this.orderData || {};
        this.order = { ...this.orderData, paymentType: this.orderData.paymentSubType ? 'wallet' : '' };
        this.prescriptions = prescriptions.map((f) => URL.createObjectURL(f));
      }
    }
  },
  methods: {
    ...mapActions("pharmacy", [
      "removeOrderData",
      "setOrderData",
      "setCart",
      "clearCart",
      "addCartProduct",
      "removeCartProduct",
    ]),
    openSpecialOfferPopup() {
      console.log("Toggle popup clicked!");
      this.openSpecialOfferDialogue = !this.openSpecialOfferDialogue;
    },
    isDiscountProductAlreadyInTheCart(product) {
      return this.products.find((p) => p.PRODUCT_ID === product.FREE_PRODUCT_ID);
    },
    addDiscountProductToCart(product) {
      this.freeProductLoading = true;
      const body = {
        QUANTITY: 1,
        PRODUCT_ID: product.FREE_PRODUCT_ID,
      }

      EPharmacyService.addToCart(body).then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          this.setCart(data.count);
          this.getCart();
        }
      }).catch(() => this.freeProductLoading = false);
    },

    doesSpecialProductsExistAgainstFreeProduct(product) {
      return this.products.some(p => p.FREE_PRODUCT_ID === product.PRODUCT_ID);
    },

    offerTitle(product) {
      if (product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
        if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
          return `${product.OFFER_DISCOUNT_VALUE}% ${this.$t('off')}`;
        } else {
          return `${this.$t('sar')} ${this.formatProductPrice(product.OFFER_DISCOUNT_VALUE)} ${this.$t('off')}`;
        }
      } else if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
        return this.$t('bundleOffer')
      } else if ((product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT) || (product.TOTAL_PRICE_AFTER_DISCOUNT !== product.TOTAL_PRICE_WITHOUT_DISCOUNT)) {
        return this.$t('specialOffer')
      } else {
        const result = (product.OFFER_TYPE || '').replace(/BUY_(\d+)_GET_(\d+)/, (_, x, y) => `${x} + ${y} ${this.$t('free')}`);
        return result;
      }
    },
    toggleCoupon() {
      this.couponAdded = !this.couponAdded;
    },
    getUserWalletAmount() {
      userService.getUserWalletAmount().then((resp) => {
        const { status, data = {} } = resp.data;
        if (status) {
          this.userWalletAmount = data.wallet_balance || 0;
        }
      });
    },
    isOfferAppliedOnProduct(product) {
      return product.OFFER_ID && ((product.CURRENT_FREE_PRODUCTS) || (product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) || (product.TOTAL_PRICE_WITHOUT_DISCOUNT != product.TOTAL_PRICE_AFTER_DISCOUNT));
    },
    onChangeWalletAmount(event) {
      this.order.customWalletAmount = event.target.value;
      this.setOrderData({ ...this.order });
    },
    handleRemoveCoupon() {
      this.order.couponDetail = null;
      this.setOrderData(this.order);
    },
    isProductOutOfStock(product) {
      return product.PRODUCT_IS_NO_STOCK || product.IS_NO_STOCK;
    },
    isOfferedProduct(product) {
      return product.OFFER_ID || product.TOTAL_PRICE_AFTER_DISCOUNT !== product.TOTAL_PRICE_WITHOUT_DISCOUNT;
    },
    onChangePaymentMethod(paymentMethod) {
      this.currentPaymentMethod = paymentMethod;
    },
    getProductById() {
      EPharmacyService.getProductById(this.productId).then((resp) => {
        const { status } = resp.data;
        if (status) {
          const product = { ...resp.data.data, PRODUCT_QUANTITY: 1 };
          products = [product];
        }
      });
    },
    getProductPrice(product) {
      let price = 0;
      const prodPrice = product.STOCK_SELLING_PRICE;
      if (prodPrice) {
        if (product.PRODUCT_QUANTITY) {
          price = product.PRODUCT_QUANTITY * prodPrice;
        } else {
          price = prodPrice;
        }
      }

      return price;
    },
    createOrder() {
      const body = {
        ...this.order,
        productId: this.productId,
        quantity: 1,
        payment_method: this.currentPaymentMethod,
      };
      if (body.couponDetail) {
        body["coupon_code"] = body.couponDetail.COUPON_CODE;
        delete body.couponDetail;
      }
      const formData = new FormData();
      for (let key in body) {
        if (body[key]) {
          if (Array.isArray(body[key])) {
            body[key].map((i) => formData.append(key, i));
          } else {
            formData.append(key, body[key]);
          }
        }
      }
      EPharmacyService.createOrder(formData).then((resp) => {
        const { status } = resp.data;
        if (status) {
          const { checkout_url } = resp.data.data;
          if (checkout_url) {
            window.location.href = checkout_url;
          }
        }
      });
    },
    handleCheckout() {
      if (userService.isAuthenticatedUser()) {
        if (!this.isAnyProductOutOfStock()) {
          if (!this.isAnyProductQuantityExceedsStock()) {
            if (this.isPrescriptionRequired && !this.order.prescriptions.length) {
              this.warningToast(this.$t("prescriptionRequired"));
            } else {
              this.createOrder();
            }
          }
        } else {
          this.warningToast(this.$t("removeOutOfStockProducts"));
        }
      } else {
        this.toggleAuthDialog();
      }
    },
    goToProductDetail(product) {
      const id = product.PRODUCT_ID;
      const {
        OFFER_ID: offerId = undefined,
        OFFER_PRODUCT_BUY_PRODUCT_QUANTITY = undefined,
      } = product;
      this.$router.push({
        name: "Product Detail",
        query: { id, offerId, OFFER_PRODUCT_BUY_PRODUCT_QUANTITY },
      });
    },
    goToFreeProductDetail(id) {
      this.$router.push({
        name: 'Product Detail',
        query: { id }
      })
    },
    goToHome() {
      this.openSpecialOfferPopup()
      // this.$router.push({ name: "Pharmacy Dashboard" });

    },
    handleUploadPrescription(event) {
      // if (userService.isAuthenticatedUser()) {
      const {
        target: { files },
      } = event;
      const file = files[0];
      const isImage = file.type.startsWith("image/");
      if (isImage) {
        this.order.prescriptions = [...this.order.prescriptions, file];
        this.prescriptions = [...this.prescriptions, URL.createObjectURL(file)];
        this.setOrderData(this.order);
        event.target.value = "";
      } else {
        this.warningToast(this.$t("fileTypeMustBeImage"));
      }
      // } else {
      //   this.toggleAuthDialog();
      // }
    },
    handleDeletePrescription(index) {
      this.prescriptions.splice(index, 1);
      this.order.prescriptions.splice(index, 1);
      this.setOrderData(this.order);
    },
    validateCoupon() {
      if (userService.isAuthenticatedUser()) {
        if (this.order.coupon) {
          EPharmacyService.validateCoupon(this.order.coupon).then((resp) => {
            const { status } = resp.data;
            if (status) {
              const { MIN_PURCHASE_AMOUNT } = resp.data.data;
              if (MIN_PURCHASE_AMOUNT) {
                if (
                  MIN_PURCHASE_AMOUNT <= this.paymentSummary.totalAmount.amount
                ) {
                  this.order.couponDetail = resp.data.data;
                  this.setOrderData(this.order);
                  this.order.coupon = "";
                } else {
                  this.warningToast(
                    this.$t("voucherApplyLimitation", {
                      amount: MIN_PURCHASE_AMOUNT,
                    })
                  );
                }
              }
            }
          });
        } else {
          this.warningToast(this.$t("couponCodeRequired"));
        }
      } else {
        this.toggleAuthDialog();
      }
    },
    decreaseProductQuantity(product) {
      if (this.canDecreaseProductQuantity(product)) {
        product.CART_COUNT--;
        if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
          let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
          let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
          if (product.PRODUCT_ID === product.FREE_PRODUCT_ID) {
            let collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease
            buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
          }
          product.STOCK_QUANTITY += buyQuantityToDecrease;
          product.FREE_PRODUCT_STOCK_QUANTITY += freeQuantityToDecrease;
        } else {
          product.STOCK_QUANTITY++;
        }
        const { PRODUCT_ID } = product;
        const body = { PRODUCT_ID, QUANTITY: product.CART_COUNT };
        EPharmacyService.addToCart(body).then((resp) => {
          const { status = false, data = {} } = resp.data;
          const { GUEST_ID, CART, count = 0 } = data;
          if (!status) {
            product.CART_COUNT++;
            if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
              let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
              let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
              if (product.PRODUCT_ID === product.FREE_PRODUCT_ID) {
                let collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease
                buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
              }
              product.STOCK_QUANTITY -= buyQuantityToDecrease;
              product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
            } else {
              product.STOCK_QUANTITY--;
            }
          } else {
            this.setCart(count);
            const productToSave = {
              CART_ID: CART.ID,
              CART_QUANTITY: CART.QUANTITY,
              STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
              OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
              PRODUCT_ID: CART.PRODUCT.ID
            }
            this.addCartProduct(productToSave);
            if (GUEST_ID) {
              userService.setGuestId(GUEST_ID);
            }
          }
        }).catch(() => {
          product.CART_COUNT++;
          product.STOCK_QUANTITY--;
        })
      }
    },
    isDiscountedProduct(product) {
      return (
        product.TOTAL_PRICE_WITHOUT_DISCOUNT !=
        product.TOTAL_PRICE_AFTER_DISCOUNT
      );
    },
    getCmsSettings() {
      EPharmacyService.getCmsSettings().then((resp) => {
        const { status } = resp.data;
        if (status) {
          const { items } = resp.data.data;
          const vat = items.find(
            (i) => i.SETTING_KEY === "Value Added Tax.(VAT)"
          );
          const freeDelivery = items.find(
            (i) => i.SETTING_KEY === "Minimum Range for free Delivery"
          );
          const prescriptionReqText = items.find(
            (i) => i.SETTING_KEY === "Prescription"
          );
          const presRequiredText = items.find(
            (i) => i.SETTING_KEY === "Prescription Required"
          );
          this.prescriptionReqText = prescriptionReqText;
          this.presRequiredText = presRequiredText;
          if (vat) {
            this.vatTax = vat.VALUE_NUMERIC ? vat.VALUE_NUMERIC : 0;
            this.freeDeliveryAmount = freeDelivery.VALUE_NUMERIC;
          }
        }
      });
    },
    canDecreaseProductQuantity(product) {
      return product.CART_COUNT > 1;
    },
    handleIncreaseOfferQuantity(product) {
      product.PRODUCT_QUANTITY += product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
      product.STOCK_QUANTITY -= product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
    },
    handleDecreaseOfferQuantity(product) {
      product.PRODUCT_QUANTITY -= product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
      product.STOCK_QUANTITY += product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
    },
    canIncreaseProductQuantity(product) {
      if (product.OFFER_TYPE && product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
        return (product.STOCK_QUANTITY >= product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) && (product.FREE_PRODUCT_STOCK_QUANTITY >= product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY);
      } else {
        return (product.STOCK_QUANTITY || 0) > 0;
      }
    },
    increaseProductQuantity(product) {
      if (this.canIncreaseProductQuantity(product)) {
        product.CART_COUNT++;
        if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
          let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
          let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
          if (product.PRODUCT_ID === product.FREE_PRODUCT_ID) {
            const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
            buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
          }
          product.STOCK_QUANTITY -= buyQuantityToDecrease;
          product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
        } else {
          product.STOCK_QUANTITY--;
        }
        const { PRODUCT_ID } = product;
        const body = { PRODUCT_ID, QUANTITY: product.CART_COUNT };
        EPharmacyService.addToCart(body).then((resp) => {
          const { status = false, data = {} } = resp.data;
          const { GUEST_ID, CART, count = 0 } = data;
          if (!status) {
            product.CART_COUNT--;
            if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
              let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
              let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
              if (product.PRODUCT_ID === product.FREE_PRODUCT_ID) {
                const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
                buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
              }
              product.STOCK_QUANTITY += buyQuantityToDecrease;
              product.FREE_PRODUCT_STOCK_QUANTITY += freeQuantityToDecrease;
            } else {
              product.STOCK_QUANTITY++;
            }
          } else {
            this.setCart(count);
            const productToSave = {
              CART_ID: CART.ID,
              CART_QUANTITY: CART.QUANTITY,
              STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
              OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
              PRODUCT_ID: CART.PRODUCT.ID
            }
            this.addCartProduct(productToSave);
            if (GUEST_ID) {
              userService.setGuestId(GUEST_ID);
            }
          }
        }).catch(() => {
          product.CART_COUNT--;
          product.STOCK_QUANTITY++;
        })
      } else {
        this.warningToast(this.$t("productStockFull"));
      }
    },
    goBack() {
      this.$router.back();
    },
    onChangePaymentType(paymentType) {
      this.order.paymentType = paymentType;
      if (paymentType === 'wallet') {
        this.order.paymentSubType = 'full';
      } else {
        this.order.paymentSubType = "";
        this.order.customWalletAmount = 0;
      }
      this.order = { ...this.order };
      this.setOrderData(this.order);
    },
    onChangePaymentSubType(paymentSubType) {
      this.order = { ...this.order, paymentSubType, customWalletAmount: 0 };
      this.setOrderData(this.order);
    },
    isAnyProductOutOfStock() {
      return this.cartProducts.some(
        (p) => p.PRODUCT_IS_NO_STOCK || p.IS_NO_STOCK);
    },
    isProductOfferExpired(product) {
      return product.OFFER_TYPE && product.OFFER_IS_ACTIVE == -1;
    },
    toggleImagePreview(imageToPreview) {
      this.openImagePreview = !this.openImagePreview;
      this.imageToPreview = imageToPreview;
    },
    getCart() {
      EPharmacyService.getCart().then((resp) => {
        this.freeProductLoading = false;
        const { status, data = null } = resp.data;
        if (status && data) {
          let products = data.items;
          products.sort((a, b) => {
            const aId = a.OFFER_ID || -Infinity;
            const bId = b.OFFER_ID || -Infinity;
            return bId - aId;
          })
          this.products = products.map((product) => {
            product.CART_COUNT = product.CART_QUANTITY;
            product.STOCK_QUANTITY -= product.CART_COUNT;
            product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY = 1;
            return product;
          });
          if (!this.products.length) {
            this.showModal();
            this.clearCart();
          }
        } else {
          this.showModal();
        }
      }).catch(() => {
        this.freeProductLoading = false;
        this.products = [];
      })
    },
    isFreeProduct(product) {
      return (
        product.IS_FREE &&
        product.OFFER_TYPE !== "BUNDLE_DISCOUNT" &&
        product.OFFER_TYPE !== "VALUE_BASED_DISCOUNT"
      );
    },
    isAnyProductOfferExpired() {
      return this.cartProducts.some(i => this.isProductOfferExpired(i));
    },
    isAnyProductQuantityExceedsStock() {
      let defectedProduct = null;
      this.cartProducts.forEach((product) => {
        const { STOCK_QUANTITY } = product;
        if (STOCK_QUANTITY < 0) defectedProduct = product;
      })

      if (defectedProduct) {
        const { STOCK_QUANTITY, PRODUCT_QUANTITY, VIEWPRODUCT_MEDICINE_NAME, VIEWPRODUCT_ARABIC_NAME } = defectedProduct;
        const productName = this.getLangSpecifiedString(VIEWPRODUCT_MEDICINE_NAME, VIEWPRODUCT_ARABIC_NAME);
        const exceededQuantity = Math.abs(STOCK_QUANTITY);
        const stock = PRODUCT_QUANTITY - exceededQuantity
        this.warningToast(this.$t('reduceXQuantityOfProduct', { productName, stock, exceededQuantity }));
      }

      return defectedProduct;
    },
    removeFromCart(cartId, index) {
      const productsBeforeRemoving = [...this.products.map(p => ({ ...p }))];
      this.products.splice(index, 1);
      EPharmacyService.removeFromCart(cartId).then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          this.removeCartProduct(cartId);
          this.successToast(this.$t("itemRemovedFromCart"));
          this.setCart(data.count);
          if (!this.products.length) this.navigateTo('Pharmacy Dashboard');
        } else {
          this.produts = productsBeforeRemoving
        }
      }).catch(() => this.produts = productsBeforeRemoving);
    },
    handleExitFromCart() {
      this.removeOrderData();
      this.showModal();
    },
    isWalletAmountEnoughForPayment() {
      let isWalletAmountEnough = true;
      this.order.customWalletAmount = this.order.customWalletAmount || 0;
      this.order = { ...this.order, customWalletAmount: this.order.customWalletAmount };
      if (this.order.paymentType === "wallet") {
        // if (this.order.paymentSubType === "full") {
        //   isWalletAmountEnough =
        //     +this.userWalletAmount >= +this.paymentSummary.totalAmount.amount;
        //   if (!isWalletAmountEnough) {
        //     this.warningToast(this.$t("walletAmountNotEnoughForOrder"));
        //   }
        // } else
        if (this.order.paymentSubType === "partial") {
          isWalletAmountEnough = this.order.customWalletAmount > 0;
          if (!isWalletAmountEnough) {
            this.warningToast(this.$t('providedAmountMustBeGreaterThanZero'));
            return false;
          }
          isWalletAmountEnough =
            (+this.order.customWalletAmount <= +this.userWalletAmount);
          if (!isWalletAmountEnough) {
            this.warningToast(this.$t("providedAmountLessThanWalletAmount"));
          } else {
            isWalletAmountEnough =
              +this.order.customWalletAmount <=
              +this.paymentSummary.totalAmount.amount;
            if (!isWalletAmountEnough) {
              this.warningToast(
                this.$t("providedAmountMoreThanTheOrderAmount")
              );
            }
          }
        }
      }

      return isWalletAmountEnough;
    },
    goToDeliveryMethod() {
      if (userService.isAuthenticatedUser()) {
        if (!this.isAnyProductOutOfStock()) {
          if (!this.isAnyProductOfferExpired()) {
            if (!this.isAnyProductQuantityExceedsStock()) {
              if (this.isWalletAmountEnoughForPayment()) {
                if (this.isPrescriptionRequired && !this.prescriptions.length) {
                  this.warningToast(this.$t("prescriptionRequired"));
                } else {
                  this.openFreeShippingDialog = true;
                }
              }
            }
          } else {
            this.warningToast(this.$t('plsRemoveExpiredOfferToProceed'));
          }
        } else {
          this.warningToast(this.$t("removeOutOfStockProducts"));
        }
      } else {
        this.toggleAuthDialog();
      }
    },

    isProductPrescriptionRequired(product) {
      return (
        product.PRODUCT_PRESCRIPTION_REQUIRED || product.PRESCRIPTION_REQUIRED
      );
    },
    showModal() {
      if (!this.productId) {
        this.successIconModal(
          this.$t("yourCartIsEmpty"),
          this.$t("pleaseAddItemsToCartToProceed"),
          "m-payment-failure"
        ).then(() => {
          this.navigateTo("Pharmacy Dashboard");
        });
      }
    },
    isCouponApplied() {
      if (this.order.couponDetail) {
        const { MIN_PURCHASE_AMOUNT } = this.order.couponDetail;
        let myPurchaseExcOffers = 0;
        this.products.forEach((product) => {
          if (!product.OFFER_TYPE) {
            myPurchaseExcOffers += product.STOCK_PRICE_X_QUANTITY;
          }
        })
        return (
          MIN_PURCHASE_AMOUNT <= myPurchaseExcOffers
        );
      } else {
        return false;
      }
    },
    canApplyCoupon() {
      return this.products.some(p => !p.OFFER_TYPE);
    },
    getUnofferedProductsAmount() {
      let myPurchaseExcOffers = 0;
      this.products.forEach((product) => {
        if (!product.OFFER_TYPE) {
          myPurchaseExcOffers += product.STOCK_PRICE_X_QUANTITY;
        }
      })

      return myPurchaseExcOffers;
    },
    showOfferMessage(product) {
      return product.REQUIRED_MORE_FOR_OFFER || product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT
    },
    isBuyXGetXOffer(product) {
      return product.OFFER_TYPE.match(/^BUY_(\d+)_GET_(\d+)$/)
    },
    handleCloseFreeShippingDialog(openFreeShippingDialog) {
      this.openFreeShippingDialog = openFreeShippingDialog;
    },
    previewImage() {
      window.open(
        require("../../assets/images/pharmacy/dummy-prescription.png"),
        { target: "_blank" }
      );
    },
    isCriteriaMetForSpecialOffer(product) {
      let purchaseAmount = 0;
      let minSpendAmount = 0;
      this.cartProducts.forEach((p) => {
        if (p.OFFER_ID === product.OFFER_ID) {
          purchaseAmount += p.TOTAL_PRICE_WITHOUT_DISCOUNT;
          minSpendAmount = p.OFFER_MIN_SPEND_AMOUNT;
        }
      });

      return purchaseAmount >= minSpendAmount;
      // const groupedProducts = this.cartProducts.filter(p => p.OFFER_ID === product.OFFER_ID);
      // return groupedProducts.some(p => !p.REQUIRED_MORE_FOR_OFFER);
    }
  },
  computed: {
    ...mapGetters("pharmacy", ["orderData"]),
    cartProducts() {
      return this.products.map((product) => {
        const {
          OFFER_DISCOUNT_VALUE = 0,
          OFFER_DISCOUNT_TYPE = "flat",
          CART_COUNT,
          OFFER_TYPE = null,
        } = product;
        if (product.OFFER_ID && this.isBuyXGetXOffer(product)) {
          const match = product.OFFER_TYPE.match(/BUY_(\d+)_GET_(\d+)/);
          product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY = match[1] ? parseInt(match[1]) : 0;
          product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY = match[2] ? parseInt(match[2]) : 0;
          const offerPair = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY + product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
          const currentBoughtOffers = Math.floor(product.CART_COUNT / offerPair);
          const moreProductsToBuyForNextOffer = (currentBoughtOffers + 1) * offerPair - product.CART_COUNT
          product.REQUIRED_MORE_FOR_OFFER = moreProductsToBuyForNextOffer !== offerPair ? moreProductsToBuyForNextOffer : 0;
          product.CURRENT_FREE_PRODUCTS = currentBoughtOffers * product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
        }

        if (product.OFFER_TYPE !== OFFER_TYPES.BUNDLE_DISCOUNT) {
          product["STOCK_PRICE_X_QUANTITY"] = +product.STOCK_SELLING_PRICE * (+CART_COUNT - (product.CURRENT_FREE_PRODUCTS || 0));
          const obseleteStockXPriceX = +product.STOCK_SELLING_PRICE * +CART_COUNT;
          product["TOTAL_PRICE_AFTER_DISCOUNT"] = product.STOCK_PRICE_X_QUANTITY;
          product["TOTAL_PRICE_WITHOUT_DISCOUNT"] = product["STOCK_PRICE_X_QUANTITY"] +
            ((product.STOCK_VAT_PERCENTAGE
              ? product.STOCK_VAT_PERCENTAGE / 100
              : 0) *
              product["STOCK_PRICE_X_QUANTITY"]);

          if (product.CURRENT_FREE_PRODUCTS) {
            product.OBSELETE_PRE_OFFER_PRICE = obseleteStockXPriceX + (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100 : 0) * obseleteStockXPriceX;
          } else if ('OBSELETE_PRE_OFFER_PRICE' in product) {
            delete product.OBSELETE_PRE_OFFER_PRICE;
          }
        }


        if (product.OFFER_ID) {
          if (OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
            if (OFFER_DISCOUNT_TYPE === "percentage") {
              product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
                (+OFFER_DISCOUNT_VALUE / 100) *
                product["TOTAL_PRICE_AFTER_DISCOUNT"];
            } else {
              product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
                +OFFER_DISCOUNT_VALUE * CART_COUNT;
            }
            if (product["TOTAL_PRICE_AFTER_DISCOUNT"] < 0) {
              product["TOTAL_PRICE_AFTER_DISCOUNT"] = 0;
            }
          } else if (product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT) {
            let purchaseAmount = 0;
            let minSpendAmount = 0;
            this.products.forEach((p) => {
              if (p.OFFER_ID === product.OFFER_ID) {
                purchaseAmount += p.TOTAL_PRICE_WITHOUT_DISCOUNT;
                minSpendAmount = p.OFFER_MIN_SPEND_AMOUNT;
              }
            });

            if (purchaseAmount >= minSpendAmount) {
              delete product.REQUIRED_MORE_FOR_OFFER;
              const discountedProduct = this.isDiscountProductAlreadyInTheCart(product);
              if (discountedProduct) {
                discountedProduct.IS_SPECIAL_DISCOUNTED_PRODUCT = true;
                discountedProduct.SPECIAL_DISCOUNT = product.OFFER_DISCOUNT_VALUE;
                if ('TOTAL_PRICE_AFTER_DISCOUNT' in discountedProduct)
                  discountedProduct.TOTAL_PRICE_AFTER_DISCOUNT -= discountedProduct.SPECIAL_DISCOUNT;
              }
            } else {
              const discountedProduct = this.isDiscountProductAlreadyInTheCart(product);
              if (discountedProduct && 'IS_SPECIAL_DISCOUNTED_PRODUCT' in discountedProduct) {
                delete discountedProduct.IS_SPECIAL_DISCOUNTED_PRODUCT;
                delete discountedProduct.SPECIAL_DISCOUNT;
              }
              product.REQUIRED_MORE_FOR_OFFER = minSpendAmount - product.TOTAL_PRICE_WITHOUT_DISCOUNT;
            }
          } else if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
            product.TOTAL_PRICE_WITHOUT_DISCOUNT = 0;
            product.TOTAL_PRICE_AFTER_DISCOUNT = 0;
            product.STOCK_VAT_AMOUNT = 0;
            for (let i = 0; i < product.CART_COUNT; i++) {
              let totalAmount = 0;
              let buyProductVatAmount = 0;
              let freeProductVatAmount = 0;
              totalAmount += product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY * product.STOCK_SELLING_PRICE;
              if (product.STOCK_VAT_PERCENTAGE) {
                buyProductVatAmount = (totalAmount + (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100 : 0) * totalAmount);
                totalAmount += buyProductVatAmount;
              }
              product.TOTAL_PRICE_WITHOUT_DISCOUNT += totalAmount;
              let freeProductAmount = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY * product.FREE_PRODUCT_STOCK_SELLING_PRICE;
              let freeProductOriginalAmount = freeProductAmount;
              if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
                freeProductAmount -= freeProductAmount * (product.OFFER_DISCOUNT_VALUE / 100);
              } else {
                freeProductAmount -= product.OFFER_DISCOUNT_VALUE;
              }
              if (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE) {
                freeProductVatAmount = freeProductAmount * (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE / 100);
                freeProductOriginalAmount += freeProductOriginalAmount * (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE / 100);
                totalAmount += freeProductVatAmount;
              }

              totalAmount += freeProductAmount;
              product.TOTAL_PRICE_WITHOUT_DISCOUNT += freeProductOriginalAmount;
              product.TOTAL_PRICE_AFTER_DISCOUNT += totalAmount;
              product.STOCK_VAT_AMOUNT += (buyProductVatAmount + freeProductVatAmount);
            }
          }
        } else if (product.IS_SPECIAL_DISCOUNTED_PRODUCT && this.doesSpecialProductsExistAgainstFreeProduct(product)) {
          product["TOTAL_PRICE_AFTER_DISCOUNT"] -= product.SPECIAL_DISCOUNT;
        }

        if (product.OFFER_TYPE !== OFFER_TYPES.BUNDLE_DISCOUNT) {
          product["STOCK_VAT_AMOUNT"] =
            (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100
              : 0) * product["TOTAL_PRICE_AFTER_DISCOUNT"];
          product["TOTAL_PRICE_AFTER_DISCOUNT"] += product.STOCK_VAT_AMOUNT;
        }

        if (product.TOTAL_PRICE_AFTER_DISCOUNT < 0) {
          product.TOTAL_PRICE_AFTER_DISCOUNT = 0;
        }

        if (product.TOTAL_PRICE_WITHOUT_DISCOUNT < 0) {
          product.TOTAL_PRICE_WITHOUT_DISCOUNT = 0;
        }

        if (product["STOCK_VAT_AMOUNT"]) {
          product["STOCK_VAT_AMOUNT"] = 0;
        }

        return product;
      })
    },

    // cartProducts() {
    //   const freeProductKeys = [
    //     "FREE_PRODUCT_ARABIC_NAME",
    //     "FREE_PRODUCT_IMAGE",
    //     "FREE_PRODUCT_IS_LIMITED_STOCK",
    //     "FREE_PRODUCT_IS_NO_STOCK",
    //     "FREE_PRODUCT_MEDICINE_NAME",
    //     "FREE_PRODUCT_PRESCRIPTION_REQUIRED",
    //     "FREE_PRODUCT_STOCK_BATCHNO",
    //     "FREE_PRODUCT_STOCK_BUOM_UNIT",
    //     "FREE_PRODUCT_STOCK_CPT_CODE",
    //     "FREE_PRODUCT_STOCK_ERP_ITEMNUMBER",
    //     "FREE_PRODUCT_STOCK_EXPDATE",
    //     "FREE_PRODUCT_STOCK_GTIN_NO",
    //     "FREE_PRODUCT_STOCK_HOSPITAL_ID",
    //     "FREE_PRODUCT_STOCK_INV_MAST_SERVICE_ID",
    //     "FREE_PRODUCT_STOCK_PH_SUBLOCATION_ID",
    //     "FREE_PRODUCT_STOCK_QUANTITY",
    //     "FREE_PRODUCT_STOCK_SELLING_PRICE",
    //     "FREE_PRODUCT_STOCK_VAT_PERCENTAGE",
    //   ];
    //   const productNameFields = [
    //     "FREE_PRODUCT_MEDICINE_NAME",
    //     "FREE_PRODUCT_ARABIC_NAME",
    //   ];
    //   const discountOfferTypes = ["BUNDLE_DISCOUNT", "FLAT_DISCOUNT"];
    //   const products = [];
    //   this.products.map((product) => {
    //     const {
    //       OFFER_DISCOUNT_VALUE = 0,
    //       OFFER_DISCOUNT_TYPE = "flat",
    //       PRODUCT_QUANTITY,
    //       OFFER_TYPE = null,
    //     } = product;
    //     // product.STOCK_SELLING_PRICE = this.formatProductPrice(product.STOCK_SELLING_PRICE);
    //     product["STOCK_PRICE_X_QUANTITY"] = +product.STOCK_SELLING_PRICE * +PRODUCT_QUANTITY;
    //     product["TOTAL_PRICE_AFTER_DISCOUNT"] = product.STOCK_PRICE_X_QUANTITY;
    //     product["TOTAL_PRICE_WITHOUT_DISCOUNT"] =
    //       product["STOCK_PRICE_X_QUANTITY"] +
    //       (product.STOCK_VAT_PERCENTAGE
    //         ? product.STOCK_VAT_PERCENTAGE / 100
    //         : 0) *
    //       product["STOCK_PRICE_X_QUANTITY"];
    //     if (
    //       OFFER_TYPE &&
    //       OFFER_TYPE !== "BUNDLE_DISCOUNT" &&
    //       OFFER_TYPE !== "VALUE_BASED_DISCOUNT"
    //     ) {
    //       if (OFFER_DISCOUNT_TYPE === "percentage") {
    //         product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
    //           (+OFFER_DISCOUNT_VALUE / 100) *
    //           product["TOTAL_PRICE_AFTER_DISCOUNT"];
    //       } else {
    //         product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
    //           +OFFER_DISCOUNT_VALUE * PRODUCT_QUANTITY;
    //       }
    //       if (product["TOTAL_PRICE_AFTER_DISCOUNT"] < 0) {
    //         product["TOTAL_PRICE_AFTER_DISCOUNT"] = 0;
    //       }
    //     }

    //     product["STOCK_VAT_AMOUNT"] =
    //       (product.STOCK_VAT_PERCENTAGE
    //         ? product.STOCK_VAT_PERCENTAGE / 100
    //         : 0) * product["TOTAL_PRICE_AFTER_DISCOUNT"];
    //     product["TOTAL_PRICE_AFTER_DISCOUNT"] += product.STOCK_VAT_AMOUNT;
    //     if (product.OFFER_ID) {
    //       if (discountOfferTypes.includes(product.OFFER_TYPE)) {
    //         const {
    //           OFFER_DISCOUNT_VALUE,
    //           OFFER_DISCOUNT_TYPE,
    //           PRODUCT_QUANTITY,
    //         } = product;
    //         if (product.OFFER_TYPE === discountOfferTypes[0]) {
    //           const freeProduct = {
    //             OFFER_TYPE: product.OFFER_TYPE,
    //             IS_FREE: true,
    //             PRODUCT_QUANTITY,
    //             PRODUCT_ID: product["FREE_PRODUCT_ID"],
    //             OFFER_IS_ACTIVE: product.OFFER_IS_ACTIVE
    //           };
    //           for (let key in product) {
    //             if (freeProductKeys.includes(key)) {
    //               if (productNameFields.includes(key)) {
    //                 freeProduct[key.replace("FREE_PRODUCT_", "VIEWPRODUCT_")] =
    //                   product[key];
    //               } else {
    //                 freeProduct[key.replace("FREE_PRODUCT_", "")] =
    //                   product[key];
    //               }
    //             }
    //           }

    //           //discounted product
    //           freeProduct["STOCK_PRICE_X_QUANTITY"] = +freeProduct.STOCK_SELLING_PRICE * +freeProduct.PRODUCT_QUANTITY;
    //           freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] =
    //             freeProduct.STOCK_PRICE_X_QUANTITY;
    //           freeProduct["TOTAL_PRICE_WITHOUT_DISCOUNT"] =
    //             freeProduct["STOCK_PRICE_X_QUANTITY"] +
    //             (freeProduct.STOCK_VAT_PERCENTAGE / 100) *
    //             freeProduct["STOCK_PRICE_X_QUANTITY"];
    //           if (OFFER_DISCOUNT_TYPE === "percentage") {
    //             freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] -=
    //               (+OFFER_DISCOUNT_VALUE / 100) *
    //               freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"];
    //           } else {
    //             freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] -=
    //               +OFFER_DISCOUNT_VALUE * PRODUCT_QUANTITY;
    //           }

    //           freeProduct["STOCK_VAT_AMOUNT"] =
    //             (freeProduct.STOCK_VAT_PERCENTAGE
    //               ? freeProduct.STOCK_VAT_PERCENTAGE / 100
    //               : 0) * freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"];
    //           freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] +=
    //             freeProduct.STOCK_VAT_AMOUNT;
    //           if (freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] < 0) {
    //             freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] = 0;
    //           }

    //           this.products.push(product);
    //           this.products.push(freeProduct);
    //         } else {
    //           this.products.push(product);
    //         }
    //       } else if (product.OFFER_TYPE === "VALUE_BASED_DISCOUNT") {
    //         let purchaseAmount = 0;
    //         let minSpendAmount = 0;
    //         this.products.forEach((p) => {
    //           if (p.OFFER_ID === product.OFFER_ID) {
    //             purchaseAmount += p.STOCK_PRICE_X_QUANTITY;
    //             minSpendAmount = p.OFFER_MIN_SPEND_AMOUNT;
    //           }
    //         });
    //         const productIndexIfAlreadyExists = this.products.findIndex(
    //           (p) => p.IS_FREE && p.OFFER_ID == product.OFFER_ID
    //         );
    //         if (minSpendAmount <= purchaseAmount) {
    //           if (productIndexIfAlreadyExists < 0) {
    //             const freeProduct = {
    //               OFFER_TYPE: product.OFFER_TYPE,
    //               IS_FREE: true,
    //               PRODUCT_QUANTITY: 1,
    //               PRODUCT_ID: product["FREE_PRODUCT_ID"],
    //               OFFER_ID: product.OFFER_ID,
    //               OFFER_IS_ACTIVE: product.OFFER_IS_ACTIVE
    //             };

    //             for (let key in product) {
    //               if (freeProductKeys.includes(key)) {
    //                 if (productNameFields.includes(key)) {
    //                   freeProduct[
    //                     key.replace("FREE_PRODUCT_", "VIEWPRODUCT_")
    //                   ] = product[key];
    //                 } else {
    //                   freeProduct[key.replace("FREE_PRODUCT_", "")] =
    //                     product[key];
    //                 }
    //               }
    //             }

    //             //discounted product
    //             freeProduct["STOCK_PRICE_X_QUANTITY"] = this.formatProductPrice(+freeProduct.STOCK_SELLING_PRICE * +freeProduct.PRODUCT_QUANTITY);
    //             freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] =
    //               freeProduct.STOCK_PRICE_X_QUANTITY;
    //             freeProduct["TOTAL_PRICE_WITHOUT_DISCOUNT"] =
    //               this.formatProductPrice(freeProduct["STOCK_PRICE_X_QUANTITY"] +
    //                 (freeProduct.STOCK_VAT_PERCENTAGE / 100) *
    //                 freeProduct["STOCK_PRICE_X_QUANTITY"]);
    //             freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] -=
    //               +OFFER_DISCOUNT_VALUE;
    //             if (freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] < 0) {
    //               freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] = 0;
    //             }

    //             freeProduct["STOCK_VAT_AMOUNT"] =
    //               this.formatProductPrice((freeProduct.STOCK_VAT_PERCENTAGE
    //                 ? freeProduct.STOCK_VAT_PERCENTAGE / 100
    //                 : 0) * freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"]);
    //             freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] += freeProduct.STOCK_VAT_AMOUNT;

    //             this.products.push(product);
    //             this.products.push(freeProduct);
    //           } else {
    //             this.products.push(product);
    //           }
    //         } else {
    //           this.products.push(product);
    //           if (productIndexIfAlreadyExists >= 0) {
    //             this.products.splice(productIndexIfAlreadyExists, 1);
    //           }
    //         }
    //       }
    //       else {
    //         const freeProduct = {
    //           OFFER_TYPE: product.OFFER_TYPE,
    //           IS_FREE: true,
    //           PRODUCT_ID: product["FREE_PRODUCT_ID"],
    //           PRODUCT_QUANTITY:
    //             (product.PRODUCT_QUANTITY /
    //               product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) *
    //             product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY,
    //           OFFER_IS_ACTIVE: product.OFFER_IS_ACTIVE
    //         };
    //         for (let key in product) {
    //           if (freeProductKeys.includes(key)) {
    //             if (productNameFields.includes(key)) {
    //               freeProduct[key.replace("FREE_PRODUCT_", "VIEWPRODUCT_")] =
    //                 product[key];
    //             } else {
    //               freeProduct[key.replace("FREE_PRODUCT_", "")] = product[key];
    //             }
    //           }
    //         }
    //         this.products.push(product);
    //         this.products.push(freeProduct);
    //       }
    //     } else {
    //       this.products.push(product);
    //     }
    //   });
    //   return products;
    // },


    summaryItems() {
      let totalAmountExcelVat = 0;
      let totalVatAmount = 0;
      let couponDiscount = 0;
      this.cartProducts.forEach((product) => {
        let { TOTAL_PRICE_AFTER_DISCOUNT = 0, STOCK_VAT_AMOUNT = 0 } = product;
        totalAmountExcelVat = totalAmountExcelVat + TOTAL_PRICE_AFTER_DISCOUNT - +STOCK_VAT_AMOUNT;
        totalVatAmount += STOCK_VAT_AMOUNT;
      });
      this.paymentSummary.subTotalExcelVat.amount = totalAmountExcelVat;
      this.paymentSummary.subTotalInclVat.amount =
        totalVatAmount + totalAmountExcelVat;
      this.paymentSummary.totalVat.amount = totalVatAmount;
      if (this.isCouponApplied()) {
        if (this.order.couponDetail.TYPE === "percentage") {
          const unofferedProdsPrice = this.getUnofferedProductsAmount();
          couponDiscount = (unofferedProdsPrice * this.voucherCashback) / 100;
        } else {
          couponDiscount = this.voucherCashback;
        }
      } else {
        couponDiscount = 0;
      }
      this.paymentSummary.totalAmount.amount =
        totalVatAmount + totalAmountExcelVat - couponDiscount;
      this.paymentSummary.couponDiscount.amount = couponDiscount;

      let array = [];

      array = Object.entries(this.paymentSummary).map(([key, value]) => ({
        title: key,
        amount: value.amount,
      }));
      array.pop();
      return array;
    },
    isPrescriptionRequired() {
      return this.cartProducts.some((i) =>
        this.isProductPrescriptionRequired(i)
      );
    },
    voucherCashback() {
      let cashback = 0;
      const {
        couponDetail: { DISCOUNT },
      } = this.order;
      cashback = DISCOUNT;
      return cashback;
    },
  },
  watch: {
    $route() {
      this.getCmsSettings();
      this.productId = this.$route.query.productId;
      if (this.productId) {
        this.getProductById();
      } else {
        this.getCart();
        if (this.orderData) {
          const { prescriptions = [] } = this.orderData || {};
          this.order = { ...this.orderData };
          this.prescriptions = prescriptions.map((f) => URL.createObjectURL(f));
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.add-to-cart-main {
  width: var(--standard-width) !important;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2em;

  .payment-method-section {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.5em;

    .heading {
      color: #1e445c;
      font-size: 20px;
      font-weight: 400;
    }

    .methods-wrapper {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 1em;

      .particular-method {
        width: 100%;
        display: flex;
        gap: 1.5em;
        align-items: center;
        padding: 0.5em 1.5em;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        cursor: pointer;

        &.active {
          border: 1px solid var(--theme-default);
        }

        .radio-field {
          input[type="radio"] {
            width: 20px;
            height: 20px;
            accent-color: var(--theme-default-accent-color);
            border: none;
            outline: none;
          }
        }

        .method-logo {
          width: 59px;
          height: 59px;
          background: #f8f8f8;
          border-radius: 5px;
          display: flex;
          align-items: center;
          justify-content: center;

          img {
            width: 42px;
            height: 15px;
            object-fit: cover;
          }
        }

        .method-title {
          font-size: 20px;
          font-weight: 400;
          color: #1c1c27;
        }
      }
    }
  }

  .injected-html /deep/ p {
    margin-block-start: 0 !important;
    margin-block-end: 0 !important;
    margin: 0 !important;
    font-size: inherit !important;
    line-height: inherit !important;
    letter-spacing: inherit !important;
  }

  .back-navigation-section {
    width: 100%;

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
        padding-top: 0.4em;

        :dir(rtl) {
          rotate: 180deg;
        }
      }
    }
  }

  .cart-section {
    width: 100%;
    display: flex;
    gap: 2em;

    @media screen and (max-width: 730px) {
      flex-direction: column;
    }

    .cart-left {
      width: 50%;
      display: flex;
      flex-direction: column;
      gap: 1em;

      @media screen and (max-width: 730px) {
        width: 100%;
      }

      .shipping-detail {
        display: flex;
        flex-direction: column;
        gap: 0.5em;

        .shipping-status {
          font-size: 20px;
          font-weight: 400;
          color: #1e445c;
        }

        .free-shipping-offer {
          display: flex;
          gap: 1em;
          align-items: center;
          padding-block: 0.5em;
          padding-inline: 1em;
          background: rgba(106, 182, 84, 0.2);
          border: 1px solid var(--theme-default);
          border-radius: 10px;

          .offer-description {
            font-size: 16px;
            font-weight: 400;
            color: #1c1c27;

            .amount {
              padding-inline: 0.2em;
              color: var(--theme-default);
            }
          }
        }
      }

      .products-listing {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;

        .particular-product {
          width: 100%;
          border: 1px solid #e2e8f0;
          padding: 1em;
          border-radius: 12px;

          @media screen and (max-width: 535px) {
            gap: 10px;
          }

          .upper-section {
            width: 100%;
            display: flex;
            justify-content: space-between;
          }

          .lower-section {
            width: 100%;

            .offer-message {
              font-size: 14px;
              font-weight: 400;
              color: #DB2D2D;

              span {
                display: flex;
                gap: 7px;

                &.link {
                  text-decoration: underline;
                  cursor: pointer;
                }
              }
            }

            .eligible-product-detail {
              width: 100%;
              display: flex;
              gap: .5em;
              flex-wrap: wrap;

              .add-btn button {
                color: white;
                background: #6AB654;
                border-radius: 7px;
                border: none;
                outline: none;
                font-size: 14px;
                width: 52px;
                height: 26px;
              }
            }

            span {
              img.currency {
                width: 15px;
                height: 16px;
                margin-top: .5em;
                margin-right: -.3em;
              }
            }

            .loader-section {
              width: 29px;
              height: 29px;
              background: #6AB654;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;

              .loader {
                width: 20px;
                aspect-ratio: 1;
                border-radius: 50%;
                border: 2px solid white;
                animation:
                  l20-1 0.8s infinite linear alternate,
                  l20-2 1.6s infinite linear;
              }

              @keyframes l20-1 {
                0% {
                  clip-path: polygon(50% 50%, 0 0, 50% 0%, 50% 0%, 50% 0%, 50% 0%, 50% 0%)
                }

                12.5% {
                  clip-path: polygon(50% 50%, 0 0, 50% 0%, 100% 0%, 100% 0%, 100% 0%, 100% 0%)
                }

                25% {
                  clip-path: polygon(50% 50%, 0 0, 50% 0%, 100% 0%, 100% 100%, 100% 100%, 100% 100%)
                }

                50% {
                  clip-path: polygon(50% 50%, 0 0, 50% 0%, 100% 0%, 100% 100%, 50% 100%, 0% 100%)
                }

                62.5% {
                  clip-path: polygon(50% 50%, 100% 0, 100% 0%, 100% 0%, 100% 100%, 50% 100%, 0% 100%)
                }

                75% {
                  clip-path: polygon(50% 50%, 100% 100%, 100% 100%, 100% 100%, 100% 100%, 50% 100%, 0% 100%)
                }

                100% {
                  clip-path: polygon(50% 50%, 50% 100%, 50% 100%, 50% 100%, 50% 100%, 50% 100%, 0% 100%)
                }
              }

              @keyframes l20-2 {
                0% {
                  transform: scaleY(1) rotate(0deg)
                }

                49.99% {
                  transform: scaleY(1) rotate(135deg)
                }

                50% {
                  transform: scaleY(-1) rotate(0deg)
                }

                100% {
                  transform: scaleY(-1) rotate(-135deg)
                }
              }
            }
          }

          .product-detail {
            display: flex;
            gap: 1em;
            align-items: center;

            .product-image {
              width: 70px;
              height: 65px;
              display: flex;
              align-items: center;
              cursor: pointer;

              img {
                max-width: 100%;
                max-height: 100%;
              }
            }

            .product-desc {
              display: flex;
              flex-direction: column;

              .presc-req {
                color: #ff6b6b;
              }

              .no-stock {
                color: crimson;
              }

              /* gap: .5em; */

              .product-title {
                font-size: 14px;
                font-weight: 400;
                color: #1e445c;
              }

              .offer-detail {
                font-size: 12px;
                font-weight: 400;
                color: #DB2D2D;
                display: flex;
                gap: 7px;

                .img {
                  width: 15px;
                  height: 16px;

                  img {
                    width: 100%;
                    height: 100%;
                  }
                }
              }

              .product-price {
                font-size: 16px;
                font-weight: 400;
                color: #DB2D2D;
                display: flex;
                align-items: center;
                gap: 0.5em;

                &.black {
                  color: black;
                }

                span {
                  display: flex;
                  gap: 5px;
                  direction: ltr !important;

                  .img {
                    width: 15px;
                    height: 16px;

                    img {
                      width: 100%;
                      height: 100%;
                    }
                  }
                }


                span.strike {
                  text-decoration: line-through;
                  color: rgb(196, 189, 189);
                }
              }
            }
          }

          .action-section {
            display: flex;
            flex-direction: column;
            gap: 1em;

            .add-remove-section {
              display: flex;
              gap: 0.5em;
              align-items: center;
              justify-content: flex-end;

              button {
                width: 25px;
                height: 25px;
                display: flex;
                justify-content: center;
                align-items: center;
                background: #6ab654;
                color: white;
                border-radius: 2px;
                border: none;
                outline: none;
              }
            }

            .delete-icon {
              display: flex;
              justify-content: flex-end;
              cursor: pointer;
              /* width: 25px;
              height: 24px;

              img {
                width: 100%;
                height: 100%;
              } */
            }

            .quantity-section {
              display: flex;
              gap: 1em;
              align-items: center;

              &.margin {
                margin-top: 2em;
              }

              @media screen and (max-width: 535px) {
                flex-direction: column;
                gap: 3px;
              }

              .free-quantity {
                color: #6ab654;
                font-size: 16px;
                font-weight: 400;
              }

              .operator {
                width: 26px;
                height: 26px;
                border-radius: 6px;
                display: flex;
                justify-content: center;
                align-items: center;
                border: 1px solid var(--theme-default);
                font-size: 16px;
                color: var(--theme-default);
                cursor: pointer;

                &.disabled {
                  opacity: 0.5;
                  cursor: not-allowed;
                }
              }

              .quantity {
                width: 15px;
                font-size: 16px;
                font-weight: 400;
                color: #090909;
                padding-bottom: 0.5em;
              }
            }
          }
        }

        .add-more-btn {
          width: 100%;

          button {
            width: 100%;
            height: 56px;
            font-size: 16px;
            font-weight: 400;
            color: var(--theme-default);
            border: 2px solid var(--theme-default);
            border-radius: 9px;
            background: transparent;
            outline: none;
          }
        }
      }
    }

    .cart-right {
      width: 50%;
      display: flex;
      flex-direction: column;
      gap: 1em;

      @media screen and (max-width: 730px) {
        width: 100%;
      }

      .prescription-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;

        .presc-header {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;

          .left {
            display: flex;
            flex-direction: column;
            gap: 0.5em;

            .heading {
              font-size: 20px;
              font-weight: 400;
              color: #1e445c;
            }

            .description {
              font-size: 14px;
              font-weight: 400;
              color: #808d9e;
            }
          }

          .right {
            .add-images-btn {
              cursor: pointer;

              label {
                background: var(--theme-default);
                width: 126px;
                height: 36px;
                color: white;
                border-radius: 10px;
                border: none;
                outline: none;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 400;
              }
            }
          }
        }

        .presc-side-info {
          display: flex;
          gap: 1em;
          align-items: center;
          padding: 0.5em 1em;
          background: rgba(106, 182, 84, 0.2);
          border: 1px solid var(--theme-default);
          border-radius: 10px;

          .description {
            font-size: 16px;
            font-weight: 400;
            color: #1c1c27;
            display: flex;
            gap: 0.5em;
          }
        }

        .prescription-images {
          width: 100%;
          background: #f9f9f9;
          padding: 1.3em;

          .images-wrapper {
            width: 100%;
            display: flex;
            gap: 1em;

            @media screen and (max-width: 390px) {
              flex-wrap: wrap;
            }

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

      .coupon-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;

        .coupon-code-field {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1em;

          label {
            font-size: 20px;
            font-weight: 400;
            color: #1e445c;
          }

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

            .add-btn {
              button {
                text-transform: uppercase;
                background: #1e445c;
                font-size: 14px;
                font-weight: 400;
                border-start-end-radius: 6px;
                border-end-end-radius: 6px;
                width: 110px;
                height: 45px;
                border: none;
                outline: none;
                color: white;
                cursor: pointer;

                &:disabled {
                  background: lightgray;
                }
              }
            }
          }
        }

        .coupon-reward-section {
          width: 100%;
          border: 1px solid #f2f2f7;
          padding: 1em;
          display: flex;
          flex-direction: column;
          gap: 1em;
          border-radius: 6px;

          .reward-detail {
            width: 100%;
            display: flex;
            gap: 1em;
            align-items: center;

            .reward-text {
              font-size: 14px;
              font-weight: 400;
              color: var(--theme-default);
            }

            .reward-icon {
              width: 24px;
              height: 24px;

              img {
                width: 100%;
                height: 100%;
              }
            }
          }

          .divider {
            border-top: 1px dashed #e5e5ea;
          }

          .voucher-implication {
            width: 100%;
            display: flex;
            justify-content: space-between;

            .left-part {
              display: flex;
              gap: 1em;
              align-items: center;

              .verify-text {
                font-size: 14px;
                color: #1e445c;
                font-weight: 400;
              }
            }

            .right-part {
              .remove-coupon {
                font-size: 14px;
                font-weight: 400;
                color: #ff6b6b;
                cursor: pointer;
              }
            }
          }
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
              }
            }

            .payment-type {
              width: 100%;
              display: flex;
              justify-content: space-between;
              flex-wrap: wrap;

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

              .add-btn {
                button {
                  text-transform: uppercase;
                  background: #1e445c;
                  font-size: 14px;
                  font-weight: 400;
                  border-start-end-radius: 6px;
                  border-end-end-radius: 6px;
                  width: 110px;
                  height: 45px;
                  border: none;
                  outline: none;
                  color: white;
                }
              }
            }
          }
        }
      }

      .presc-side-info {
        display: flex;
        gap: 1em;
        align-items: center;
        padding: 0.5em 1em;
        background: rgba(106, 182, 84, 0.2);
        border: 1px solid var(--theme-default);
        border-radius: 10px;

        .description {
          font-size: 16px;
          font-weight: 400;
          color: #1c1c27;
          display: flex;
          gap: 0.5em;
        }
      }

      .payment-summary {
        border: 1px solid #6ab654;
        border-radius: 9px;
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1.5em;

        .heading {
          font-size: 20px;
          font-weight: 400;
          color: white;
          background-color: #1e445c;
          border-radius: 9px 9px 0px 0px;
          padding: 10px 15px 10px 25px;
        }

        .summary-items {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1em;

          .particular-summary-item {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 16px;
            font-weight: 400;
            // color: #1C1C27;
            padding: 10px;
            padding: 5px 15px 5px 25px;
            color: #1e445c;

            .item-name {
              font-size: 14px;
              font-weight: 400;
              color: #1e445c;
            }

            .item-amount {
              font-size: 15px;
              font-weight: 600;
            }
          }

          .total-amount {
            width: 100%;
            display: flex;
            justify-content: space-between;
            color: white;
            background-color: #6ab654;
            font-size: 16px;
            font-weight: bold;
            border-radius: 0px 0px 9px 9px;
            padding: 10px 15px 10px 25px;

            @media screen and (max-width: 490px) {
              font-size: 18px;
            }

            span {
              direction: ltr !important;
            }
          }
        }
      }

      .delivery-method-btn {
        width: 100%;

        button {
          width: 100%;
          height: 56px;
          border-radius: 9px;
          font-size: 16px;
          font-weight: 400;
          background: #1e445c;
          outline: none;
          border: none;
          color: white;
        }
      }
    }
  }
}
</style>