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
        <!-- <div class="description w200" v-if="productId">{{ }}</div> -->
        <div class="presc-side-info" v-if="productId && isPreOrderItem(cartProducts[0])">
          <div class="info-icon">
            <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
          </div>
          <div class="description w200">{{ $t('preorderNote') }}</div>
        </div>
        <div class="products-listing">
          <template v-if="products.length">
            <div class="particular-product" v-for="(product, index) of cartProducts">
              <div class="upper-section">
                <div class="product-detail">
                  <div class="product-image" @click="goToProductDetail(product)">
                    <template
                      v-if="product.IMAGE || product.OFFER_PRODUCT_IMAGE || (product.IMAGES && product.IMAGES.length)">
                      <img :src="getProductImage(product)" alt="" />
                    </template>
                    <template v-else>
                      <img :src="require('../../assets/images/pharmacy/product-placeholder.png')
                        " @error="onProductImageNotFound($event)" />
                    </template>
                  </div>
                  <div class="product-desc">
                    <div class="product-title w200">
                      <span>{{ isBundleOffer(product) ? getLangSpecifiedString(product.OFFER_PRODUCT_TITLE,
                        product.OFFER_PRODUCT_TITLE_AR) :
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
                      <div class="detail-section" dir="ltr">
                        <div class="img"
                          v-if="product.OFFER_TYPE === 'FLAT_DISCOUNT' && product.OFFER_DISCOUNT_TYPE === 'flat'">
                          <img src="../../assets/images/pharmacy/Riyal_red.svg" />
                        </div>
                        <template v-if="!isBundleOffer(product)">
                          {{ offerTitle(product) }}
                        </template>
                        <div v-else-if="isBundleOffer(product)" v-html="offerTitle(product)"></div>
                      </div>
                    </div>
                    <span class="presc-req no-stock" v-if="isProductOutOfStock(product)">
                      {{ $t("outOfStock") }}
                    </span>
                    <span class="presc-req no-stock" v-else-if="isOfferNotAvailable(product)">
                      {{ $t("offerNotAvailableOnBranch") }}
                    </span>
                    <span class="presc-req" v-else-if="isProductPrescriptionRequired(product)">
                      {{ $t("prescriptionReq") }}
                    </span>
                    <span class="presc-req no-stock"
                      v-else-if="isProductOfferExpired(product) && !isProductInactive(product)">
                      {{ $t("offerExpired") }}
                    </span>
                    <span class="presc-req no-stock" v-else-if="isProductInactive(product)">
                      {{ $t("productDiscontinued") }}
                    </span>
                    <template
                      v-if="!isProductOutOfStock(product) && !product.FREE_PRODUCT_IS_NO_STOCK && !isProductOfferExpired(product) && !isOfferNotAvailable(product)">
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
                        <span v-if="product.STOCK_VAT_PERCENTAGE && !isBundleOffer(product)">({{
                          formatProductPrice(product.STOCK_VAT_PERCENTAGE) }}%
                          {{ $t("VAT") }})</span>
                        <span v-else-if="isBundleOffer(product)">{{ $t("VAT") }} ({{
                          product.STOCK_VAT_PERCENTAGE }}% + {{
                            product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE }}%
                          )</span>
                        <span class="strike" v-if="product.OBSELETE_PRE_OFFER_PRICE">
                          {{ formatProductPrice(product.OBSELETE_PRE_OFFER_PRICE) }}
                        </span>
                      </div>
                      <div class="product-coupon-field" v-if="hasProductCoupon(product)">
                        <div class="field-container">
                          <div class="field-part readonly">
                            <input type="text" :value="getProductCouponCode(product)"
                              readonly disabled />
                          </div>
                          <div class="apply-btn" v-if="!isCouponAppliedOnProduct(product)">
                            <button 
                              @click="applyProductCoupon(product)"
                              :disabled="!canShowApplyProductCoupon(product)"
                              :class="{ disabled: !canShowApplyProductCoupon(product) }"
                              >
                              {{ $t("apply") }}
                            </button>
                          </div>
                          <div class="remove-btn" v-if="isCouponAppliedOnProduct(product)">
                            <button @click="removeProductCoupon(product)">
                              {{ $t("remove") }}
                            </button>
                          </div>
                        </div>
                        <div class="after-coupon-price">
                          <!-- Show expired message without badge when coupon is expired -->
                          <div v-if="(product.COUPON_ID === null || product.COUPON_ID === undefined) && product.CART_COUPON_ID !== null && product.CART_COUPON_ID !== undefined" class="price-wrapper after-coupon-badge">
                            <div class="expire-text">
                            {{ $t("couponExpired") }}
                          </div>
                          </div>
                          <!-- Show normal badge with price when coupon is valid -->
                          <div class="price-wrapper after-coupon-badge" v-else-if="hasProductCoupon(product) && product.PRICE_AFTER_COUPON !== null && product.PRICE_AFTER_COUPON !== undefined">
                            <div class="price">
                              <img src="../../assets/images/pharmacy/Riyal_red.svg" alt="" />
                              {{ formatProductPrice(product.PRICE_AFTER_COUPON) }}
                            </div>
                            <div class="after-coupon-text">
                              {{ $t("after-coupon") }}
                            </div>
                          </div>
                          <div class="coupon-limit-note" v-else-if="isProductCouponQuantityExceeded(product)">
                            {{ $t("couponMaxQtyExceeded", { max: translateNumber(getProductCouponMaxQuantity(product)) }) }}
                          </div>
                        </div>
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
                    !isProductOfferExpired(product) &&
                    !isOfferNotAvailable(product)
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
                        <img class="currency" src="../../assets/images/pharmacy/Riyal_red.svg"
                          v-if="product.OFFER_DISCOUNT_TYPE !== 'percentage'" /> {{
                            product.OFFER_DISCOUNT_VALUE + (product.OFFER_DISCOUNT_TYPE === 'percentage' ? '%' : '') }}
                      </span> {{
                        $t('of') }}
                      <span class="link" @click="goToFreeProductDetail(product.FREE_PRODUCT_ID)">{{
                        getLangSpecifiedString(product.FREE_PRODUCT_MEDICINE_NAME,
                          product.FREE_PRODUCT_ARABIC_NAME).split(' ')[0] }}</span>
                    </span>
                    <div class="eligible-product-detail" v-else-if="!isDiscountProductAlreadyInTheCart(product)">
                      <span>
                        {{ $t('youAreEligibleFor') }} <span class="price" dir="ltr">
                          <img class="currency" src="../../assets/images/pharmacy/Riyal_red.svg"
                            v-if="product.OFFER_DISCOUNT_TYPE !== 'percentage'" /> {{
                              product.OFFER_DISCOUNT_VALUE + (product.OFFER_DISCOUNT_TYPE === 'percentage' ? '%' : '')
                            }}</span> {{ $t('on') }} <span class="link"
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
          </template>
          <div class="medium-loader" v-else-if="isLoading && !products.length">
            <div class="loader"></div>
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
                " v-if="isDescriptionAvailable(prescriptionReqText)"></div>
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
        <div class="payment-method-section" v-if="productId && !showSelectBranchBtn()">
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
          <template v-if="!productId">
            <div class="coupon-code-field" v-if="!isCouponApplied()">
              <label for="">{{ $t("coupon-code") }}</label>
              <div class="field-container">
                <div class="field-part">
                  <input 
                    type="text" 
                    v-model="order.coupon"
                     />
                </div>
                <div class="add-btn">
                  <button 
               
                    type="button" 
                    @click="validateCoupon()">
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

          <div class="presc-side-info" v-if="showFreeDeliveryBanner">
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
            " v-if="isDescriptionAvailable(presRequiredText)"></div>
          <template v-if="this.products.length">
            <div class="delivery-method-btn" v-if="!productId">
              <button v-if="!showSelectBranchBtn()" @click="goToDeliveryMethod()" class="w500">
                {{ deliveryMethodBtnText }}
              </button>
              <button class="delivery-method-btn" style="margin-top:10px;" v-if="showSelectBranchBtn()"
                @click="goToSeeOrderLocation">{{ $t('selectBranch') }}</button>
            </div>
            <div class="delivery-method-btn" v-else>
              <button v-if="!showSelectBranchBtn()" @click="handleCheckout()" class="w500">
                {{ $t("payNow") }}
              </button>
              <button class="delivery-method-btn" style="margin-top:10px;" v-if="showSelectBranchBtn()"
                @click="goToSeeOrderLocation">{{ $t('selectBranch') }}</button>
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
import { OFFER_TYPES, DELIVERY_TYPES, ROUTE_NAMES } from "../../constants/epharmacy";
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
      totalAmountWithoutCoupon: 0,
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
          icon: require("../../assets/images/pharmacy/tabby.png"),
          name: "tabby",
          value: "tabby",
        },
        {
          icon: require("../../assets/images/pharmacy/credit-debit.svg"),
          name: "credit/debitCard",
          value: "hyperpay",
        },
      ],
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
      cmsSettingsKey: null,
      pendingCmsKey: null,
      isLoading: false,
      cartTimeout: null,
      recentlyAppliedCoupons: new Set(), // Track products with recently applied coupons (first time)
      enableDualCoupon: 0 // Default to 0 (disabled), will be set from CMS settings
    };
  },
  mounted() {
    if (userService.isAuthenticatedUser()) this.getUserWalletAmount();
    this.productId = this.$route.query.productId;
    this.onPageLoad();
    // if (this.productId) {
    //   this.getProductById();
    // } else {
    //   this.getCart();
    //   if (this.orderData) {
    //     const { prescriptions = [] } = this.orderData || {};
    //     this.order = { ...this.orderData, paymentType: this.orderData.paymentSubType ? 'wallet' : '' };
    //     this.prescriptions = prescriptions.map((f) => URL.createObjectURL(f));
    //   }
    // }
  },
  methods: {
    goToSeeOrderLocation() {
      const query = {};
      if (this.productId) {
        query.productId = this.productId;
      }
      this.$router.push({ name: ROUTE_NAMES.MAP_ORDER, query });
    },
    isOfferNotAvailable(product) {
      return this.isBundleOffer(product) && !product.IS_OFFER_AVAILABLE_ON_BRANCH;
    },
    isAnyOfferNotAvailable() {
      return this.cartProducts.some(p => this.isOfferNotAvailable(p));
    },
    clearCartTimeout() {
      if (this.cartTimeout) {
        clearTimeout(this.cartTimeout);
      }
    },
    onPageLoad() {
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

      const branch = userService.getDeliveryBranch();
      if (branch) {
        this.getCmsSettings(branch.ID);
      }
    },
    showSelectBranchBtn() {
      const branch = userService.getDeliveryBranch();
      return !branch;
    },

    ...mapActions("pharmacy", [
      "removeOrderData",
      "setOrderData",
      "setCart",
      "clearCart",
      "addCartProduct",
      "removeCartProduct",
      'setMyCart'
    ]),
    fireBeginCartEvent() {
      setTimeout(() => {
        if (userService.isAuthenticatedUser() && this.products.length) {
          let totalAmount = 0;
          const items = this.cartProducts.map((item) => {
            const quantity = item.CART_COUNT;
            const productPrice = this.isBundleOffer(item) ? ((item.STOCK_SELLING_PRICE * item.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) + (item.FREE_PRODUCT_STOCK_SELLING_PRICE * item.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY)) : (item.STOCK_SELLING_PRICE || item.VIEWPRODUCT_CHARGE || item.PRODUCT_PRICE);
            const price = +this.formatProductPrice(productPrice * quantity);
            totalAmount += price;
            return {
              item_id: item.PRODUCT_ID.toString() || "",
              name: item.OFFER_PRODUCT_TITLE || item.VIEWPRODUCT_MEDICINE_NAME || "",
              item_category: item.VIEWPRODUCT_ERP_CATEGORY_NAME || '',
              quantity,
              price: productPrice
            }
          });

          const body = {
            currency: "SAR",
            value: +this.formatProductPrice(totalAmount),
            items,
          };

          EPharmacyService.fireBeginCartEvent(body)
            .then((resp) => {
              const { status } = resp.data || {};
            })
        }
      }, 1000);
    },
    fireViewCartEvent() {
      setTimeout(() => {
        if (userService.isAuthenticatedUser() && this.products.length) {
          let totalAmount = 0;
          const items = this.cartProducts.map((item) => {
            const quantity = item.CART_COUNT;
            const productPrice = this.isBundleOffer(item) ? ((item.STOCK_SELLING_PRICE * item.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) + (item.FREE_PRODUCT_STOCK_SELLING_PRICE * item.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY)) : (item.STOCK_SELLING_PRICE || item.VIEWPRODUCT_CHARGE || item.PRODUCT_PRICE);
            const price = +this.formatProductPrice(productPrice * quantity);
            totalAmount += price;
            return {
              item_id: item.PRODUCT_ID.toString() || "",
              name: item.OFFER_PRODUCT_TITLE || item.VIEWPRODUCT_MEDICINE_NAME || "",
              item_category: item.VIEWPRODUCT_ERP_CATEGORY_NAME || '',
              quantity,
              price: productPrice
            }
          });

          const body = {
            currency: "SAR",
            value: +this.formatProductPrice(totalAmount),
            items,
          };

          EPharmacyService.fireViewCartEvent(body)
            .then((resp) => {
              const { status } = resp.data || {};
            })
        }
      }, 1000);
    },

    getProductImage(product) {
      if (this.isPreOrderItem(product) && product.IMAGES && product.IMAGES.length > 0) {
        return this.getPharmacyImageUrl(product.IMAGES[0]);
      }
      if (this.isBundleOffer(product)) {
        return product.OFFER_PRODUCT_IMAGE
          ? this.getPharmacyImageUrl(product.OFFER_PRODUCT_IMAGE)
          : require('../../assets/images/pharmacy/product-placeholder.png')
      } else {
        return product.IMAGE
          ? this.getPharmacyImageUrl(product.IMAGE)
          : require('../../assets/images/pharmacy/product-placeholder.png')
      }

    },
    openSpecialOfferPopup() {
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

    isDescriptionAvailable(description) {
      return Object.keys(description || {}).length && description.STATUS;
    },

    doesSpecialProductsExistAgainstFreeProduct(product) {
      return this.products.some(p => p.FREE_PRODUCT_ID === product.PRODUCT_ID);
    },

    offerTitle(product) {
      if (product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
        if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
          return `${product.OFFER_DISCOUNT_VALUE}% ${this.$t('off')}`;
        } else {
          return `${this.formatProductPrice(product.OFFER_DISCOUNT_VALUE)} ${this.$t('off')}`;

        }
      } else if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
        let tag = `<img src="${require('../../assets/images/pharmacy/Riyal_red.svg')}" alt="SAR" class="currency-icon" /> ${product.OFFER_DISCOUNT_VALUE}`;
        if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
          tag = `${product.OFFER_DISCOUNT_VALUE}%`;
        }
        tag += ` ${this.$t('offOnSecondPc')}`;
        return tag;
        // return this.$t('bundleOffer')
      } else if (product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT || product.IS_SPECIAL_DISCOUNTED_PRODUCT) {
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
      return this.isFreeProductOfValueBasedDiscount(product) || (product.OFFER_ID && ((product.CURRENT_FREE_PRODUCTS) || (product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) || (product.TOTAL_PRICE_WITHOUT_DISCOUNT != product.TOTAL_PRICE_AFTER_DISCOUNT)));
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
      // Get order type and location from user service
      const orderMode = userService.getOrderMode();
      const deliveryAddress = userService.getDeliveryAddress();
      const userLocation = userService.getUserLocation();

      // Build query parameters
      const queryParams = [];

      // Add order type if available
      if (orderMode) {
        queryParams.push(`orderType=${orderMode}`);
      }

      // Add delivery address location if available
      if (deliveryAddress && deliveryAddress.LATITUDE && deliveryAddress.LONGITUDE) {
        queryParams.push(`lat=${deliveryAddress.LATITUDE}`);
        queryParams.push(`long=${deliveryAddress.LONGITUDE}`);
      }

      // Add user location if available
      if (userLocation && userLocation.lat && userLocation.long) {
        queryParams.push(`userLat=${userLocation.lat}`);
        queryParams.push(`userLong=${userLocation.long}`);
      }

      // Add offerId if available
      if (this.offerId) {
        queryParams.push(`offerId=${this.offerId}`);
      }

      const query = queryParams.length > 0 ? `?${queryParams.join('&')}` : "";
      EPharmacyService.getProductById(this.productId, query).then((resp) => {
        const { status } = resp.data;
        if (status) {
          const product = { ...resp.data.data, CART_COUNT: 1 };
          product.STOCK_SELLING_PRICE = product.STOCK_SELLING_PRICE ? product.STOCK_SELLING_PRICE : (product.PRODUCT_PRICE || 0);
          product.PRODUCT_IS_NO_STOCK = 0;
          product.PRODUCT_IS_LIMITED_STOCK = 0;
          this.products = [product];
        }
      });
    },
    isPreOrderItem(product) {
      return product.PRODUCT_IS_PRE_ORDER_ITEM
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
      const branch = userService.getDeliveryBranch();
      const body = {
        ...this.order,
        branchId: branch.ID,
        productId: this.productId,
        quantity: 1,
        payment_method: this.currentPaymentMethod,
      };
      
      // Add payment_brand logic (same as delivery-method.vue)
      if (this.currentPaymentMethod === "applepay" || this.currentPaymentMethod === "googlepay") {
        body.payment_method = "hyperpay";
        body.payment_brand = this.currentPaymentMethod.toUpperCase();
      } else if (this.currentPaymentMethod === "hyperpay") {
        body.payment_brand = "CARD";
      }
      
      if (body.couponDetail) {
        body["coupon_code"] = body.couponDetail.COUPON_CODE;
        delete body.couponDetail;
      }
      
      // Add product_coupon_code for pre-order items with applied coupons
      if (this.productId && this.products.length > 0) {
        const product = this.products[0];
        if (this.isPreOrderItem(product) && this.isCouponAppliedOnProduct(product)) {
          const couponCode = product.CART_COUPON_CODE || product.COUPON_CODE;
          if (couponCode) {
            body["product_coupon_code"] = couponCode;
          }
        }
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
          // Handle Tabby payment
          if (this.currentPaymentMethod === "tabby" && resp.data.data.configuration) {
            console.log(resp.data.data, "Tabby payment");
            const configuration = resp.data.data.configuration;
            const availableProducts = configuration.available_products;
            const installments = availableProducts && availableProducts.installments;
            if (installments && installments.length > 0 && installments[0].web_url) {
              const tabbyWebUrl = installments[0].web_url;
              // Open Tabby payment URL
              window.location.href = tabbyWebUrl;
              return;
            }
          }
          
          const { checkout_url } = resp.data.data;
          if (checkout_url) {
            window.location.href = checkout_url;
          }
        }
      });
    },
    handleCheckout() {
      if (userService.isAuthenticatedUser()) {
        const branch = userService.getDeliveryBranch();
        if (!branch) {
          this.goToSeeOrderLocation();
          return;
        }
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
    goToProductDetail({ PRODUCT_ID: id }) {
      this.$router.push({
        name: "Product Detail",
        query: { id },
      });
    },
    goToFreeProductDetail(id) {
      this.$router.push({
        name: 'Product Detail',
        query: { id }
      })
    },
    goToHome() {
      // this.openSpecialOfferPopup()
      this.$router.push({ name: "Pharmacy Dashboard" });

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
    hasInvalidCouponCombination() {
      const isCartCouponApplied = this.isCouponApplied();
      const isProductCouponApplied = this.cartProducts.some(product => 
        this.isCouponAppliedOnProduct(product)
      );
      const isDualCouponEnabled = this.enableDualCoupon === 1;
      
      // If dual coupon is disabled and both types are applied, it's invalid
      if (!isDualCouponEnabled && isCartCouponApplied && isProductCouponApplied) {
        return true; // Error: Invalid combination
      }
      
      return false;
    },
    validateCoupon() {
      if (userService.isAuthenticatedUser()) {
        if (this.order.coupon) {
          // Check if applying cart coupon would create invalid combination
          const hasProductCouponApplied = this.cartProducts.some(product => 
            this.isCouponAppliedOnProduct(product)
          );
          const isDualCouponEnabled = this.enableDualCoupon === 1;
          
          if (!isDualCouponEnabled && hasProductCouponApplied) {
            this.warningToast(this.$t("cannotApplyBothCoupons") || "Cannot apply both cart-level and product-level coupons. Please remove product coupon first.");
            return;
          }
          
          EPharmacyService.validateCoupon(encodeURIComponent(this.order.coupon)).then((resp) => {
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
    doBuyAndSellHaveVat(product) {
      return product.STOCK_VAT_PERCENTAGE && product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE
    },
    isBundleOffer(product) {
      return product.OFFER_ID && product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT
    },
    onProductImageNotFound(event) {
      event.target.src = require('../../assets/images/pharmacy/product-placeholder.png')
    },
    decreaseQuantity(product) {
      product.CART_COUNT--;
      if (this.isBundleOffer(product)) {
        let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
        let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
        if (this.areBuyAndFreeProductsSame(product)) {
          const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
          buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
        }
        product.STOCK_QUANTITY += buyQuantityToDecrease;
        product.FREE_PRODUCT_STOCK_QUANTITY += freeQuantityToDecrease;
      } else {
        product.STOCK_QUANTITY++;
      }
    },
    increaseQuantity(product) {
      product.CART_COUNT++;
      if (this.isBundleOffer(product)) {
        let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
        let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
        if (this.areBuyAndFreeProductsSame(product)) {
          const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
          buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
        }
        product.STOCK_QUANTITY -= buyQuantityToDecrease;
        product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
      } else {
        product.STOCK_QUANTITY--;
      }
    },
    decreaseProductQuantity(product) {
      if (this.canDecreaseProductQuantity(product)) {
        this.decreaseQuantity(product);
        this.clearCartTimeout();
        this.cartTimeout = setTimeout(() => {
          const { PRODUCT_ID } = product;
          const body = { PRODUCT_ID, QUANTITY: product.CART_COUNT };
          EPharmacyService.addToCart(body).then((resp) => {
            const { status = false, data = {} } = resp.data;
            const { GUEST_ID, CART, count = 0 } = data;
            if (!status) {
              this.increaseQuantity(product);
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
              this.fireBeginCartEvent();
            }
          }).catch(() => {
            this.increaseQuantity(product);
          })
        }, 1000);
      }
    },
    isDiscountedProduct(product) {
      return (
        product.TOTAL_PRICE_WITHOUT_DISCOUNT !=
        product.TOTAL_PRICE_AFTER_DISCOUNT
      );
    },
    getCmsSettings(branchId) {
      const query = `?branchId=${branchId}`;
      EPharmacyService.getCmsSettings(query).then((resp) => {
        const { status } = resp.data;
        if (status) {
          const { items } = resp.data.data;
          const freeDelivery = items.find(
            (i) => i.SETTING_KEY === "Minimum Range for free Delivery"
          );
          const prescriptionReqText = items.find(
            (i) => i.SETTING_KEY === "Prescription"
          );
          const presRequiredText = items.find(
            (i) => i.SETTING_KEY === "Prescription Required"
          );
          const enableDualCouponSetting = items.find(
            (i) => i.SETTING_KEY === "ENABLE_DUAL_COUPON_APPLICATION"
          );
          this.prescriptionReqText = prescriptionReqText;
          this.presRequiredText = presRequiredText;
          this.freeDeliveryAmount = freeDelivery.VALUE_NUMERIC;
          this.enableDualCoupon = (enableDualCouponSetting && enableDualCouponSetting.VALUE_NUMERIC !== null && enableDualCouponSetting.VALUE_NUMERIC !== undefined) ? enableDualCouponSetting.VALUE_NUMERIC : 0;
        }
      });
    },
    computeCmsSettingsKey() {
      const orderMode = userService.getOrderMode();
      if (!orderMode) return null;
      if (orderMode === DELIVERY_TYPES.PICKUP) {
        const selectedBranch = userService.getDeliveryBranch();
        if (!selectedBranch || !selectedBranch.ID) {
          return null;
        }
        return `${orderMode}-${selectedBranch.ID}`;
      }
      return orderMode;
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
    areBuyAndFreeProductsSame(product) {
      return product.BUY_PRODUCT_ID === product.FREE_PRODUCT_ID
    },
    canIncreaseProductQuantity(product) {
      if (this.isBundleOffer(product)) {
        if (this.areBuyAndFreeProductsSame(product)) {
          return product.STOCK_QUANTITY >= (product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY + product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY)
        } else {
          return (product.STOCK_QUANTITY >= product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) && (product.FREE_PRODUCT_STOCK_QUANTITY >= product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY);
        }
      } else {
        return (product.STOCK_QUANTITY || 0) > 0;
      }
    },
    increaseProductQuantity(product) {
      if (this.canIncreaseProductQuantity(product)) {
        this.increaseQuantity(product);
        this.clearCartTimeout();
        this.cartTimeout = setTimeout(() => {
          const { PRODUCT_ID } = product;
          const personalizeBody = this.getPersonalizeBody();
          const body = { PRODUCT_ID, QUANTITY: product.CART_COUNT, ...personalizeBody };
          EPharmacyService.addToCart(body).then((resp) => {
            const { status = false, data = {} } = resp.data;
            const { GUEST_ID, CART, count = 0 } = data;
            if (!status) {
              this.decreaseQuantity(product);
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
              this.fireBeginCartEvent();
            }
          }).catch(() => {
            this.decreaseQuantity(product);
          })
        }, 1000);
      } else {
        this.warningToast(this.$t("productStockFull"));
      }
    },
    goBack() {
      this.$router.back();
    },
    fireAddPaymentInfoEvent() {
      setTimeout(() => {
        if (userService.isAuthenticatedUser() && this.products.length) {
          let totalAmount = 0;
          const items = this.cartProducts.map((item) => {
            const quantity = item.CART_COUNT;
            const productPrice = this.isBundleOffer(item) ? ((item.STOCK_SELLING_PRICE * item.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) + (item.FREE_PRODUCT_STOCK_SELLING_PRICE * item.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY)) : (item.STOCK_SELLING_PRICE || item.VIEWPRODUCT_CHARGE || item.PRODUCT_PRICE);
            const price = +this.formatProductPrice(productPrice * quantity);
            totalAmount += price;
            return {
              item_id: item.PRODUCT_ID.toString() || "",
              name: item.OFFER_PRODUCT_TITLE || item.VIEWPRODUCT_MEDICINE_NAME || "",
              item_category: item.VIEWPRODUCT_ERP_CATEGORY_NAME || '',
              quantity,
              price: productPrice
            }
          });

          const body = {
            value: +this.formatProductPrice(totalAmount),
            items,
            payment_type: 'wallet'
          };

          EPharmacyService.fireAddPaymentInfoEvent(body)
            .then((resp) => {
              const { status } = resp.data || {};
            })
        }
      }, 1000);
    },
    onChangePaymentType(paymentType) {
      this.order.paymentType = paymentType;
      if (paymentType === 'wallet') {
        this.order.paymentSubType = 'full';
        this.fireAddPaymentInfoEvent();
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
      if (paymentSubType === 'full') {
        this.fireAddPaymentInfoEvent();
      }
    },
    isAnyProductOutOfStock() {
      return this.cartProducts.some(
        (p) => p.PRODUCT_IS_NO_STOCK || p.IS_NO_STOCK);
    },
    isProductOfferExpired(product) {
      return (product.OFFER_TYPE && product.OFFER_IS_ACTIVE == -1) || this.isProductInactive(product);
    },
    isProductInactive(product) {
      return product.PRODUCT_STATS === 0;
    },
    toggleImagePreview(imageToPreview) {
      this.openImagePreview = !this.openImagePreview;
      this.imageToPreview = imageToPreview;
    },
    getCart() {
      // const orderMode = userService.getOrderMode();
      // const branch = userService.getDeliveryBranch();
      let query = this.getPersonalizeQuery();
      // if (branch && orderMode === DELIVERY_TYPES.PICKUP) {
      //   query = `?branchIds=${branch.ID}`;
      // }else if(orderMode === DELIVERY){
      //   query = this.getPersonalizeQuery();
      // }
      this.isLoading = true;
      EPharmacyService.getCart(query).then((resp) => {
        this.freeProductLoading = false;
        const { status, data = null } = resp.data;
        if (status && data) {
          let products = data.items;
          this.setMyCart(products);
          products.sort((a, b) => {
            const aId = a.OFFER_ID || -Infinity;
            const bId = b.OFFER_ID || -Infinity;
            return bId - aId;
          })
          this.products = products.map((product) => {
            product.CART_COUNT = product.CART_QUANTITY;
            if (this.isBundleOffer(product)) {
              product.PRODUCT_IS_NO_STOCK = product.PRODUCT_IS_NO_STOCK || product.FREE_PRODUCT_IS_NO_STOCK;
              if (!this.canIncreaseProductQuantity(product)) {
                product.PRODUCT_IS_NO_STOCK = 1;
              }
              for (let i = 0; i < product.CART_COUNT; i++) {
                let buyQuantityToDecrease = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
                let freeQuantityToDecrease = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
                if (this.areBuyAndFreeProductsSame(product)) {
                  const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
                  buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
                }
                product.STOCK_QUANTITY -= buyQuantityToDecrease;
                product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
              }
            } else {
              product.STOCK_QUANTITY -= product.CART_COUNT;
            }
            return product;
          });
          this.fireViewCartEvent();
          this.fireBeginCartEvent();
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
        this.navigateBack();
      }).finally(() => this.isLoading = false)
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
    isAnyInactiveProduct() {
      return this.cartProducts.some(i => this.isProductInactive(i))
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
      if (this.productId) {
        this.navigateTo('Pharmacy Dashboard');
      } else {
        const productsBeforeRemoving = [...this.products.map(p => ({ ...p }))];
        this.products.splice(index, 1);
        EPharmacyService.removeFromCart(cartId).then((resp) => {
          const { status = false, data = {} } = resp.data || {};
          if (status) {
            this.removeCartProduct(cartId);
            this.successToast(this.$t("itemRemovedFromCart"));
            this.setCart(data.count);
            if (!this.products.length) this.navigateTo('Pharmacy Dashboard');
            this.fireBeginCartEvent();
          } else {
            this.produts = productsBeforeRemoving
          }
        }).catch(() => this.produts = productsBeforeRemoving);
      }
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
          if (!this.isAnyOfferNotAvailable()) {
            if (!this.isAnyProductOfferExpired()) {
              if (!this.isAnyProductQuantityExceedsStock()) {
                if (this.isWalletAmountEnoughForPayment()) {
                  if (this.isPrescriptionRequired && !this.prescriptions.length) {
                    this.warningToast(this.$t("prescriptionRequired"));
                  } else {
                    const orderMode = userService.getOrderMode();
                    if (orderMode === DELIVERY_TYPES.HOME_DELIVERY) {
                      this.openFreeShippingDialog = true;
                    } else {
                      this.$router.push({ name: ROUTE_NAMES.DELIVERY_METHOD })
                    }
                  }
                }
              }
            } else if (!this.isAnyInactiveProduct()) {
              this.warningToast(this.$t('plsRemoveExpiredOfferToProceed'));
            } else {
              this.warningToast(this.$t('removeDiscontinuedProductsToProceed'));
            }
          } else {
            this.warningToast(this.$t('removeUnavailableOffersToProceed'));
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
        product.PRODUCT_PRESCRIPTION_REQUIRED || product.PRESCRIPTION_REQUIRED || product.FREE_PRODUCT_PRESCRIPTION_REQUIRED
      );
    },
    isFreeProductOfValueBasedDiscount(product) {
      return product.IS_SPECIAL_DISCOUNTED_PRODUCT && this.products.some(p => p.FREE_PRODUCT_ID === product.PRODUCT_ID);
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
        return (
          MIN_PURCHASE_AMOUNT <= this.totalAmountWithoutCoupon
        );
      } else {
        return false;
      }
    },
    canApplyCoupon() {
      return this.products.every(p => !p.OFFER_TYPE);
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
    },
    isOfferNotAvailable(product) {
      return this.isBundleOffer(product) && !product.IS_OFFER_AVAILABLE_ON_BRANCH;
    },
    isAnyOfferNotAvailable() {
      return this.cartProducts.some(p => this.isOfferNotAvailable(p));
    },
    hasProductCoupon(product) {
      // Show product coupon only when:
      // - There is an available COUPON_ID for the product AND it is not already used for this user/product
      //   (COUPON_IS_ALREADY_USED !== 1 AND IS_COUPON_ALREADY_USED !== 1), OR
      // - A cart coupon is already applied (CART_COUPON_ID present)
      const hasAvailableCoupon =
        product.COUPON_ID !== null &&
        product.COUPON_ID !== undefined

      const hasAppliedCartCoupon =
        product.CART_COUPON_ID !== null &&
        product.CART_COUPON_ID !== undefined;

      return hasAvailableCoupon || hasAppliedCartCoupon;
    },
    getProductCouponMaxQuantity(product) {
      if (!product) return null;

      const candidates = [
        product.COUPON_MAX_QUANTITY,
        product.COUPON_MAX_QTY,
        product.COUPON_MAXIMUM_QUANTITY,
        product.COUPON_MAX_PRODUCT_QUANTITY,
        product.MAX_COUPON_QUANTITY,
        product.MAX_PRODUCT_COUPON_QUANTITY,
        product.COUPON_MAX_ALLOWED_QUANTITY,
        product.CART_COUPON_MAX_QUANTITY,
        product.CART_COUPON_MAX_QTY,
        product.CART_COUPON_MAXIMUM_QUANTITY,
      ];

      for (const val of candidates) {
        const n = Number(val);
        if (Number.isFinite(n) && n > 0) return n;
      }
      return null;
    },
    isProductCouponQuantityExceeded(product) {
      const maxQty = this.getProductCouponMaxQuantity(product);
      if (!maxQty) return false;
      return (Number(product && product.CART_COUNT) || 0) > maxQty;
    },
    canShowApplyProductCoupon(product) {
      // Hide/disable "Apply" when coupon isn't usable for the selected quantity
      return this.canApplyProductCoupon(product) && !this.isProductCouponQuantityExceeded(product);
    },
    isCouponAppliedOnProduct(product) {
      return product.CART_COUPON_ID !== null && product.CART_COUPON_ID !== undefined;
    },
    canApplyProductCoupon(product) {
      // If dual coupon is enabled, always allow
      if (this.enableDualCoupon === 1) {
        return true;
      }
      // If dual coupon is disabled, only allow if cart coupon is not applied
      return !this.isCouponApplied();
    },
    canApplyCartCoupon() {
      // If dual coupon is enabled, always allow
      if (this.enableDualCoupon === 1) {
        return true;
      }
      // If dual coupon is disabled, only allow if no product coupons are applied
      const hasProductCouponApplied = this.cartProducts.some(product => 
        this.isCouponAppliedOnProduct(product)
      );
      return !hasProductCouponApplied;
    },
    getProductCouponCode(product) {
      // Get coupon code from product
      // If coupon is expired (COUPON_ID is null but CART_COUPON_ID exists), show cart coupon name
      if ((product.COUPON_ID === null || product.COUPON_ID === undefined) && 
          product.CART_COUPON_ID !== null && product.CART_COUPON_ID !== undefined) {
        return product.CART_COUPON_CODE || '';
      }
      return product.COUPON_CODE || '';
    },
    applyProductCoupon(product) {
      // Check if applying product coupon would create invalid combination
      const isCartCouponApplied = this.isCouponApplied();
      const isDualCouponEnabled = this.enableDualCoupon === 1;
      
      if (!isDualCouponEnabled && isCartCouponApplied) {
        this.warningToast(this.$t("cannotApplyBothCoupons") || "Cannot apply both cart-level and product-level coupons. Please remove cart coupon first.");
        return;
      }
      
      // For pre-order items, handle coupon application only on frontend
      if (this.isPreOrderItem(product)) {
        const productIndex = this.products.findIndex(p => p.PRODUCT_ID === product.PRODUCT_ID);
        if (productIndex !== -1) {
          // Update CART_COUPON_* fields with COUPON_* values to mark as applied
          this.products[productIndex].CART_COUPON_ID = this.products[productIndex].COUPON_ID;
          this.products[productIndex].CART_COUPON_NAME = this.products[productIndex].COUPON_NAME;
          this.products[productIndex].CART_COUPON_CODE = this.products[productIndex].COUPON_CODE;
          this.products[productIndex].CART_COUPON_DISCOUNT = this.products[productIndex].COUPON_DISCOUNT;
          this.products[productIndex].CART_COUPON_TYPE = this.products[productIndex].COUPON_TYPE;
          this.products[productIndex].CART_COUPON_START_DATE = this.products[productIndex].COUPON_START_DATE;
          this.products[productIndex].CART_COUPON_END_DATE = this.products[productIndex].COUPON_END_DATE;
          this.products[productIndex].CART_COUPON_MAX_USERS = this.products[productIndex].COUPON_MAX_USERS;
          this.products[productIndex].CART_COUPON_USED_COUNT = this.products[productIndex].COUPON_USED_COUNT;
          
          // Mark as recently applied (first time) to show "Applied" badge
          this.recentlyAppliedCoupons.add(product.PRODUCT_ID);
          
          // Trigger reactivity
          this.$set(this.products, productIndex, { ...this.products[productIndex] });
          
          this.successToast(this.$t('couponApplied'));
        }
        return;
      }
      
      // Check authentication before API call for non-pre-order items
      if (!userService.isAuthenticatedUser()) {
        this.toggleAuthDialog();
        return;
      }
      
      // For non-pre-order items, call API
      const body = {
        COUPON_CODE: product.COUPON_CODE || product.CART_COUPON_CODE,
        PRODUCT_ID: product.PRODUCT_ID
      }
      EPharmacyService.applyCoupon(body).then((resp) => {
        const { status, data } = resp.data;
        if (status) {
          console.log(data);
          this.successToast(this.$t('couponApplied'));
          
          // Update product directly in local state without refreshing cart
          const productIndex = this.products.findIndex(p => p.PRODUCT_ID === product.PRODUCT_ID);
          if (productIndex !== -1) {
            // Update CART_COUPON_* fields with COUPON_* values to mark as applied
            this.products[productIndex].CART_COUPON_ID = this.products[productIndex].COUPON_ID;
            this.products[productIndex].CART_COUPON_NAME = this.products[productIndex].COUPON_NAME;
            this.products[productIndex].CART_COUPON_CODE = this.products[productIndex].COUPON_CODE;
            this.products[productIndex].CART_COUPON_DISCOUNT = this.products[productIndex].COUPON_DISCOUNT;
            this.products[productIndex].CART_COUPON_TYPE = this.products[productIndex].COUPON_TYPE;
            this.products[productIndex].CART_COUPON_START_DATE = this.products[productIndex].COUPON_START_DATE;
            this.products[productIndex].CART_COUPON_END_DATE = this.products[productIndex].COUPON_END_DATE;
            this.products[productIndex].CART_COUPON_MAX_USERS = this.products[productIndex].COUPON_MAX_USERS;
            this.products[productIndex].CART_COUPON_USED_COUNT = this.products[productIndex].COUPON_USED_COUNT;
            
            // Mark as recently applied (first time) to show "Applied" badge
            this.recentlyAppliedCoupons.add(product.PRODUCT_ID);
            
            // Trigger reactivity
            this.$set(this.products, productIndex, { ...this.products[productIndex] });
          }
        }
      })
    },
    removeProductCoupon(product) {
      // For pre-order items, handle coupon removal only on frontend
      if (this.isPreOrderItem(product)) {
        const productIndex = this.products.findIndex(p => p.PRODUCT_ID === product.PRODUCT_ID);
        if (productIndex !== -1) {
          // Remove CART_COUPON_* fields to mark as not applied
          this.products[productIndex].CART_COUPON_ID = null;
          this.products[productIndex].CART_COUPON_NAME = null;
          this.products[productIndex].CART_COUPON_CODE = null;
          this.products[productIndex].CART_COUPON_DISCOUNT = null;
          this.products[productIndex].CART_COUPON_TYPE = null;
          this.products[productIndex].CART_COUPON_START_DATE = null;
          this.products[productIndex].CART_COUPON_END_DATE = null;
          this.products[productIndex].CART_COUPON_MAX_USERS = null;
          this.products[productIndex].CART_COUPON_USED_COUNT = null;
          
          // Remove from recently applied set
          this.recentlyAppliedCoupons.delete(product.PRODUCT_ID);
          
          // Trigger reactivity
          this.$set(this.products, productIndex, { ...this.products[productIndex] });
          
          this.successToast(this.$t('couponRemoved'));
        }
        return;
      }
      
      // Check authentication before API call for non-pre-order items
      if (!userService.isAuthenticatedUser()) {
        this.toggleAuthDialog();
        return;
      }
      
      // For non-pre-order items, call API
      const body = {
        PRODUCT_ID: product.PRODUCT_ID
      }
      EPharmacyService.removeCoupon(body).then((resp) => {
        const { status, data } = resp.data;
        if (status) {
          this.successToast(this.$t('couponRemoved'));
          // Update product directly in local state without refreshing cart
          const productIndex = this.products.findIndex(p => p.PRODUCT_ID === product.PRODUCT_ID);
          if (productIndex !== -1) {
            // Remove CART_COUPON_* fields to mark as not applied
            this.products[productIndex].CART_COUPON_ID = null;
            this.products[productIndex].CART_COUPON_NAME = null;
            this.products[productIndex].CART_COUPON_CODE = null;
            this.products[productIndex].CART_COUPON_DISCOUNT = null;
            this.products[productIndex].CART_COUPON_TYPE = null;
            this.products[productIndex].CART_COUPON_START_DATE = null;
            this.products[productIndex].CART_COUPON_END_DATE = null;
            this.products[productIndex].CART_COUPON_MAX_USERS = null;
            this.products[productIndex].CART_COUPON_USED_COUNT = null;
            
            // Remove from recently applied set
            this.recentlyAppliedCoupons.delete(product.PRODUCT_ID);
            
            // Trigger reactivity
            this.$set(this.products, productIndex, { ...this.products[productIndex] });
          }
        }
      }).catch((error) => {
        console.error('Error removing coupon:', error);
        this.failureToast(this.$t('errorRemovingCoupon') || 'Error removing coupon');
      });
    }
  },
  computed: {
    ...mapGetters("pharmacy", ["orderData", 'orderMode', 'userLocation', 'deliveryBranch', 'deliveryAddress']),

    showFreeDeliveryBanner() {
      const orderMode = userService.getOrderMode();
      if (orderMode === DELIVERY_TYPES.PICKUP) {
        const branch = this.deliveryBranch || userService.getDeliveryBranch();
        return !!(branch && (branch.ID || branch.id));
      }
      return true;
    },
    deliveryMethodBtnText() {
      const orderMode = userService.getOrderMode();
      return orderMode === DELIVERY_TYPES.HOME_DELIVERY ? this.$t('selectDeliveryMethod') : this.$t('selectPickupMethod');
    },

    cartProducts() {
      return this.products.map((product) => {


        // ✅ Pre-order price priority fix
        if (product.PRODUCT_IS_PRE_ORDER_ITEM) {
          const viewCharge = Number(product.VIEWPRODUCT_CHARGE) || 0;
          const prodPrice = Number(product.PRODUCT_PRICE) || 0;
          const stockPrice = Number(product.STOCK_SELLING_PRICE) || 0;

          product.STOCK_SELLING_PRICE = viewCharge > 0
            ? viewCharge
            : (prodPrice > 0 ? prodPrice : stockPrice);
        }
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
                if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
                  discountedProduct.SPECIAL_DISCOUNT = (discountedProduct.STOCK_SELLING_PRICE) *
                    (product.OFFER_DISCOUNT_VALUE / 100);
                } else {
                  discountedProduct.SPECIAL_DISCOUNT = product.OFFER_DISCOUNT_VALUE;
                }
                discountedProduct.IS_SPECIAL_DISCOUNTED_PRODUCT = true;
                if ('TOTAL_PRICE_AFTER_DISCOUNT' in discountedProduct) {
                  discountedProduct.TOTAL_PRICE_AFTER_DISCOUNT -= discountedProduct.SPECIAL_DISCOUNT;
                }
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
            let totalAmount = 0;
            let buyProductVatAmount = 0;
            let freeProductVatAmount = 0;
            let buyProductAmount = 0;
            let freeProductAmount = 0;
            let freeProductOriginalAmount = 0;
            const buyQuantity = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY * product.CART_COUNT;
            const freeQuantity = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY * product.CART_COUNT;
            buyProductAmount = buyQuantity * product.STOCK_SELLING_PRICE;
            if (product.STOCK_VAT_PERCENTAGE) {
              buyProductVatAmount = (buyProductAmount * (product.STOCK_VAT_PERCENTAGE / 100));
              buyProductAmount += buyProductVatAmount
            }
            freeProductAmount = freeQuantity * product.FREE_PRODUCT_STOCK_SELLING_PRICE;
            freeProductOriginalAmount = freeProductAmount;
            if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
              freeProductAmount -= freeProductAmount * (product.OFFER_DISCOUNT_VALUE / 100);
            } else {
              freeProductAmount -= (product.OFFER_DISCOUNT_VALUE * freeQuantity);
            }

            freeProductAmount = freeProductAmount >= 0 ? freeProductAmount : 0;
            if (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE) {
              freeProductVatAmount = (freeProductAmount * (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE / 100));
              freeProductOriginalAmount += (freeProductOriginalAmount * (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE / 100))
              freeProductAmount += freeProductVatAmount
            }
            totalAmount = freeProductAmount + buyProductAmount;
            product.TOTAL_PRICE_WITHOUT_DISCOUNT = freeProductOriginalAmount + buyProductAmount;
            product.TOTAL_PRICE_AFTER_DISCOUNT = totalAmount;
            product.STOCK_VAT_AMOUNT += (buyProductVatAmount + freeProductVatAmount);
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

        if (!product["STOCK_VAT_AMOUNT"]) {
          product["STOCK_VAT_AMOUNT"] = 0;
        }

        // Calculate coupon price if coupon exists
        if (this.hasProductCoupon(product)) {
          // Check if coupon is applied - if both COUPON_ID and CART_COUPON_ID are present, coupon is not applied yet
          const hasCouponId = product.COUPON_ID !== null && product.COUPON_ID !== undefined;
          const hasCartCouponId = product.CART_COUPON_ID !== null && product.CART_COUPON_ID !== undefined;
          const isCouponApplied = !(hasCouponId && hasCartCouponId) ||
                                  product.IS_COUPON_ALREADY_USED === 1 ||
                                  (product.CART_PRICE && product.CART_ORIGINAL_PRICE && product.CART_PRICE < product.CART_ORIGINAL_PRICE);
          
          // Calculate price after coupon even if not applied yet (to show preview)
          // Use COUPON_TYPE and COUPON_DISCOUNT if available, otherwise use CART_COUPON_TYPE and CART_COUPON_DISCOUNT
          const couponType = product.COUPON_TYPE || product.CART_COUPON_TYPE;
          const couponDiscount = product.COUPON_DISCOUNT || product.CART_COUPON_DISCOUNT || 0;
          
          if (couponType && couponDiscount) {
            let couponPrice = product.TOTAL_PRICE_AFTER_DISCOUNT;
            let discountAmount = 0;
            if (couponType === 'percentage') {
              discountAmount = (couponDiscount / 100) * product.TOTAL_PRICE_AFTER_DISCOUNT;
            } else {
              discountAmount = couponDiscount;
            }
            // Ensure discount doesn't exceed product price
            discountAmount = Math.min(discountAmount, product.TOTAL_PRICE_AFTER_DISCOUNT);
            couponPrice -= discountAmount;
            product['PRICE_AFTER_COUPON'] = couponPrice >= 0 ? couponPrice : 0;
          } else {
            // If coupon is applied but type/discount not available, set to null
            product['PRICE_AFTER_COUPON'] = isCouponApplied ? product.TOTAL_PRICE_AFTER_DISCOUNT : null;
          }
        } else {
          product['PRICE_AFTER_COUPON'] = null;
        }

        return product;
      })
    },


    // cartProducts() {
    //   return this.products.map((product) => {
    //     const {
    //       OFFER_DISCOUNT_VALUE = 0,
    //       OFFER_DISCOUNT_TYPE = "flat",
    //       CART_COUNT,
    //       OFFER_TYPE = null,
    //     } = product;
    //     if (product.OFFER_ID && this.isBuyXGetXOffer(product)) {
    //       const match = product.OFFER_TYPE.match(/BUY_(\d+)_GET_(\d+)/);
    //       product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY = match[1] ? parseInt(match[1]) : 0;
    //       product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY = match[2] ? parseInt(match[2]) : 0;
    //       const offerPair = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY + product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
    //       const currentBoughtOffers = Math.floor(product.CART_COUNT / offerPair);
    //       const moreProductsToBuyForNextOffer = (currentBoughtOffers + 1) * offerPair - product.CART_COUNT
    //       product.REQUIRED_MORE_FOR_OFFER = moreProductsToBuyForNextOffer !== offerPair ? moreProductsToBuyForNextOffer : 0;
    //       product.CURRENT_FREE_PRODUCTS = currentBoughtOffers * product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
    //     }

    //     if (product.OFFER_TYPE !== OFFER_TYPES.BUNDLE_DISCOUNT) {
    //       product["STOCK_PRICE_X_QUANTITY"] = +product.STOCK_SELLING_PRICE * (+CART_COUNT - (product.CURRENT_FREE_PRODUCTS || 0));
    //       const obseleteStockXPriceX = +product.STOCK_SELLING_PRICE * +CART_COUNT;
    //       product["TOTAL_PRICE_AFTER_DISCOUNT"] = product.STOCK_PRICE_X_QUANTITY;
    //       product["TOTAL_PRICE_WITHOUT_DISCOUNT"] = product["STOCK_PRICE_X_QUANTITY"] +
    //         ((product.STOCK_VAT_PERCENTAGE
    //           ? product.STOCK_VAT_PERCENTAGE / 100
    //           : 0) *
    //           product["STOCK_PRICE_X_QUANTITY"]);

    //       if (product.CURRENT_FREE_PRODUCTS) {
    //         product.OBSELETE_PRE_OFFER_PRICE = obseleteStockXPriceX + (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100 : 0) * obseleteStockXPriceX;
    //       } else if ('OBSELETE_PRE_OFFER_PRICE' in product) {
    //         delete product.OBSELETE_PRE_OFFER_PRICE;
    //       }
    //     }


    //     if (product.OFFER_ID) {
    //       if (OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
    //         if (OFFER_DISCOUNT_TYPE === "percentage") {
    //           product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
    //             (+OFFER_DISCOUNT_VALUE / 100) *
    //             product["TOTAL_PRICE_AFTER_DISCOUNT"];
    //         } else {
    //           product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
    //             +OFFER_DISCOUNT_VALUE * CART_COUNT;
    //         }
    //         if (product["TOTAL_PRICE_AFTER_DISCOUNT"] < 0) {
    //           product["TOTAL_PRICE_AFTER_DISCOUNT"] = 0;
    //         }
    //       } else if (product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT) {
    //         let purchaseAmount = 0;
    //         let minSpendAmount = 0;
    //         this.products.forEach((p) => {
    //           if (p.OFFER_ID === product.OFFER_ID) {
    //             purchaseAmount += p.TOTAL_PRICE_WITHOUT_DISCOUNT;
    //             minSpendAmount = p.OFFER_MIN_SPEND_AMOUNT;
    //           }
    //         });

    //         if (purchaseAmount >= minSpendAmount) {
    //           delete product.REQUIRED_MORE_FOR_OFFER;
    //           const discountedProduct = this.isDiscountProductAlreadyInTheCart(product);
    //           if (discountedProduct) {
    //             if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
    //               discountedProduct.SPECIAL_DISCOUNT = (discountedProduct.STOCK_SELLING_PRICE) *
    //                 (product.OFFER_DISCOUNT_VALUE / 100);
    //             } else {
    //               discountedProduct.SPECIAL_DISCOUNT = product.OFFER_DISCOUNT_VALUE;
    //             }
    //             discountedProduct.IS_SPECIAL_DISCOUNTED_PRODUCT = true;
    //             if ('TOTAL_PRICE_AFTER_DISCOUNT' in discountedProduct) {
    //               discountedProduct.TOTAL_PRICE_AFTER_DISCOUNT -= discountedProduct.SPECIAL_DISCOUNT;
    //             }
    //           }
    //         } else {
    //           const discountedProduct = this.isDiscountProductAlreadyInTheCart(product);
    //           if (discountedProduct && 'IS_SPECIAL_DISCOUNTED_PRODUCT' in discountedProduct) {
    //             delete discountedProduct.IS_SPECIAL_DISCOUNTED_PRODUCT;
    //             delete discountedProduct.SPECIAL_DISCOUNT;
    //           }
    //           product.REQUIRED_MORE_FOR_OFFER = minSpendAmount - product.TOTAL_PRICE_WITHOUT_DISCOUNT;
    //         }
    //       } else if (product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
    //         product.TOTAL_PRICE_WITHOUT_DISCOUNT = 0;
    //         product.TOTAL_PRICE_AFTER_DISCOUNT = 0;
    //         product.STOCK_VAT_AMOUNT = 0;
    //         let totalAmount = 0;
    //         let buyProductVatAmount = 0;
    //         let freeProductVatAmount = 0;
    //         let buyProductAmount = 0;
    //         let freeProductAmount = 0;
    //         let freeProductOriginalAmount = 0;
    //         const buyQuantity = product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY * product.CART_COUNT;
    //         const freeQuantity = product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY * product.CART_COUNT;
    //         buyProductAmount = buyQuantity * product.STOCK_SELLING_PRICE;
    //         if (product.STOCK_VAT_PERCENTAGE) {
    //           buyProductVatAmount = (buyProductAmount * (product.STOCK_VAT_PERCENTAGE / 100));
    //           buyProductAmount += buyProductVatAmount
    //         }
    //         freeProductAmount = freeQuantity * product.FREE_PRODUCT_STOCK_SELLING_PRICE;
    //         freeProductOriginalAmount = freeProductAmount;
    //         if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
    //           freeProductAmount -= freeProductAmount * (product.OFFER_DISCOUNT_VALUE / 100);
    //         } else {
    //           freeProductAmount -= (product.OFFER_DISCOUNT_VALUE * freeQuantity);
    //         }

    //         freeProductAmount = freeProductAmount >= 0 ? freeProductAmount : 0;
    //         if (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE) {
    //           freeProductVatAmount = (freeProductAmount * (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE / 100));
    //           freeProductOriginalAmount += (freeProductOriginalAmount * (product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE / 100))
    //           freeProductAmount += freeProductVatAmount
    //         }
    //         totalAmount = freeProductAmount + buyProductAmount;
    //         product.TOTAL_PRICE_WITHOUT_DISCOUNT = freeProductOriginalAmount + buyProductAmount;
    //         product.TOTAL_PRICE_AFTER_DISCOUNT = totalAmount;
    //         product.STOCK_VAT_AMOUNT += (buyProductVatAmount + freeProductVatAmount);
    //       }
    //     } else if (product.IS_SPECIAL_DISCOUNTED_PRODUCT && this.doesSpecialProductsExistAgainstFreeProduct(product)) {
    //       product["TOTAL_PRICE_AFTER_DISCOUNT"] -= product.SPECIAL_DISCOUNT;
    //     }

    //     if (product.OFFER_TYPE !== OFFER_TYPES.BUNDLE_DISCOUNT) {
    //       product["STOCK_VAT_AMOUNT"] =
    //         (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100
    //           : 0) * product["TOTAL_PRICE_AFTER_DISCOUNT"];
    //       product["TOTAL_PRICE_AFTER_DISCOUNT"] += product.STOCK_VAT_AMOUNT;
    //     }

    //     if (product.TOTAL_PRICE_AFTER_DISCOUNT < 0) {
    //       product.TOTAL_PRICE_AFTER_DISCOUNT = 0;
    //     }

    //     if (product.TOTAL_PRICE_WITHOUT_DISCOUNT < 0) {
    //       product.TOTAL_PRICE_WITHOUT_DISCOUNT = 0;
    //     }

    //     if (!product["STOCK_VAT_AMOUNT"]) {
    //       product["STOCK_VAT_AMOUNT"] = 0;
    //     }

    //     return product;
    //   })
    // },

    summaryItems() {
      let totalAmountExcelVat = 0;
      let totalVatAmount = 0;
      let couponDiscount = 0;
      let productCouponDiscount = 0;
      let totalAmountAfterProductCoupons = 0;
      
      this.cartProducts.forEach((product) => {
        // ager product ki field product_out_of_stock tru hai to un product ko summary me add na kare
        if (!this.isProductOutOfStock(product)) {
          let { TOTAL_PRICE_AFTER_DISCOUNT = 0, STOCK_VAT_AMOUNT = 0 } = product;
          let productPriceAfterCoupon = TOTAL_PRICE_AFTER_DISCOUNT;
          
          // Calculate product-level coupon discount (only if coupon is actually applied)
          if (this.isCouponAppliedOnProduct(product)) {
            // Only calculate discount if coupon is applied (CART_COUPON_ID exists)
            const couponType = product.CART_COUPON_TYPE || product.COUPON_TYPE;
            const couponDiscountValue = product.CART_COUPON_DISCOUNT || product.COUPON_DISCOUNT || 0;
            
            if (couponType && couponDiscountValue) {
              // Calculate discount on product's TOTAL_PRICE_AFTER_DISCOUNT (after offers, before coupon)
              let productDiscount = 0;
              if (couponType === 'percentage') {
                productDiscount = (product.TOTAL_PRICE_AFTER_DISCOUNT * couponDiscountValue) / 100;
              } else {
                // For flat discount, use the actual coupon discount value (don't cap it for display)
                productDiscount = couponDiscountValue;
              }
              
              // Add the actual discount amount (not capped) to show in coupon discount field
              productCouponDiscount += productDiscount;
              
              // Apply discount to this product's price only (cap at product price to prevent negative)
              const actualDiscountApplied = Math.min(productDiscount, product.TOTAL_PRICE_AFTER_DISCOUNT);
              productPriceAfterCoupon = Math.max(0, product.TOTAL_PRICE_AFTER_DISCOUNT - actualDiscountApplied);
            }
          }
          
          // Add product price after coupon discount to totals
          totalAmountExcelVat = totalAmountExcelVat + productPriceAfterCoupon - +STOCK_VAT_AMOUNT;
          totalVatAmount += STOCK_VAT_AMOUNT;
        }
      });
      
      this.paymentSummary.subTotalExcelVat.amount = totalAmountExcelVat;
      this.paymentSummary.subTotalInclVat.amount =
        totalVatAmount + totalAmountExcelVat;
      this.paymentSummary.totalVat.amount = totalVatAmount;
      totalAmountAfterProductCoupons = totalVatAmount + totalAmountExcelVat;
      this.totalAmountWithoutCoupon = totalAmountAfterProductCoupons;
      
      // Calculate order-level coupon discount (on amount after product coupons)
      if (this.isCouponApplied()) {
        if (this.order.couponDetail.TYPE === "percentage") {
          couponDiscount = (totalAmountAfterProductCoupons * this.voucherCashback) / 100;
        } else {
          couponDiscount = this.voucherCashback;
        }
      } else {
        couponDiscount = 0;
      }
      
      // Add product-level coupon discount to total coupon discount
      const totalCouponDiscount = couponDiscount + productCouponDiscount;

      // Apply order-level coupon discount to total amount (product-level already applied above)
      // Ensure amount doesn't go below 0
      this.paymentSummary.totalAmount.amount = Math.max(0, totalAmountAfterProductCoupons - couponDiscount);
      
      // Show total coupon discount (sum of cart + product coupons) in summary
      // Show actual discount amount, not capped
      this.paymentSummary.couponDiscount.amount = totalCouponDiscount;

      let array = [];

      array = Object.entries(this.paymentSummary).map(([key, value]) => ({
        title: key,
        amount: value.amount,
      }));
      array.pop();
            
      // Show coupon discount if either cart coupon or product coupon is applied (or both)
      const hasCartCoupon = this.isCouponApplied();
      const hasProductCoupon = this.cartProducts.some(product => 
        this.isCouponAppliedOnProduct(product)
      );
      
      array = array.filter(item => {
        if (item.title === 'couponDiscount') {
          // Show coupon discount if amount > 0 and either cart or product coupon is applied
          if (item.amount <= 0 || (!hasCartCoupon && !hasProductCoupon)) {
            return false;
          }
        }
        return true;
      });
      
      return array;
    },
    // summaryItems() {
    //   let totalAmountExcelVat = 0;
    //   let totalVatAmount = 0;
    //   let couponDiscount = 0;
    //   this.cartProducts.forEach((product) => {

    //     let { TOTAL_PRICE_AFTER_DISCOUNT = 0, STOCK_VAT_AMOUNT = 0 } = product;
    //     totalAmountExcelVat = totalAmountExcelVat + TOTAL_PRICE_AFTER_DISCOUNT - +STOCK_VAT_AMOUNT;
    //     totalVatAmount += STOCK_VAT_AMOUNT;
    //   });
    //   this.paymentSummary.subTotalExcelVat.amount = totalAmountExcelVat;
    //   this.paymentSummary.subTotalInclVat.amount =
    //     totalVatAmount + totalAmountExcelVat;
    //   this.paymentSummary.totalVat.amount = totalVatAmount;
    //   this.paymentSummary.totalAmount.amount =
    //     totalVatAmount + totalAmountExcelVat;
    //   this.totalAmountWithoutCoupon = this.paymentSummary.totalAmount.amount;
    //   if (this.isCouponApplied()) {
    //     if (this.order.couponDetail.TYPE === "percentage") {
    //       couponDiscount = (this.paymentSummary.totalAmount.amount * this.voucherCashback) / 100;
    //     } else {
    //       couponDiscount = this.voucherCashback;
    //     }
    //   } else {
    //     couponDiscount = 0;
    //   }

    //   this.paymentSummary.totalAmount.amount -= couponDiscount;
    //   this.paymentSummary.couponDiscount.amount = couponDiscount;

    //   let array = [];

    //   array = Object.entries(this.paymentSummary).map(([key, value]) => ({
    //     title: key,
    //     amount: value.amount,
    //   }));
    //   array.pop();
    //   return array;
    // },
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
    refreshGroup() {
      return [this.orderMode, this.userLocation, this.deliveryBranch, this.deliveryAddress];
    }
  },
  watch: {
    $route() {
      this.productId = this.$route.query.productId;
      this.onPageLoad();
      // if (this.productId) {
      //   this.getProductById();
      // } else {
      //   this.getCart();
      //   if (this.orderData) {
      //     const { prescriptions = [] } = this.orderData || {};
      //     this.order = { ...this.orderData };
      //     this.prescriptions = prescriptions.map((f) => URL.createObjectURL(f));
      //   }
      // }
    },
    refreshGroup() {
      this.$forceUpdate();
      this.onPageLoad();
    }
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

  .medium-loader {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding-top: 1em;

    .loader {
      width: 40px;
      height: 40px;
      border: 5px solid #6ab654;
      border-bottom-color: transparent;
      border-radius: 50%;
      display: inline-block;
      box-sizing: border-box;
      animation: rotation 1s linear infinite;
    }

    @keyframes rotation {
      0% {
        transform: rotate(0deg);
      }

      100% {
        transform: rotate(360deg);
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

  .detail-section {
    display: flex;
    gap: .5em;
  }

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
      width: 80px;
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

              .product-coupon-field {
                margin-top: 0.5em;
                width: 100%;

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
                    button {
                      text-transform: uppercase;
                      background: #6AB654;
                      font-size: 14px;
                      font-weight: 400;
                      border-radius: 10px;
                      width: 110px;
                      height: 45px;
                      border: none;
                      outline: none;
                      color: white;
                      cursor: pointer;
                    }
                  }

                  .remove-btn {
                    button {
                      text-transform: uppercase;
                      background: #B900001A;
                      font-size: 14px;
                      font-weight: 400;
                      border-radius: 10px;
                      width: 110px;
                      height: 45px;
                      border: 1px solid #B90000;
                      outline: none;
                      color: #B90000;
                      cursor: pointer;
                    }
                  }

                  .applied-badge {
                    background: rgba(106, 182, 84, 0.2);
                    color: var(--theme-default);
                    padding: 0 1em;
                    height: 45px;
                    width: 110px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 10px;
                    font-size: 14px;
                    font-weight: 400;
                    white-space: nowrap;
                    border: 1px solid var(--theme-default);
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
                    .expire-text{
                      color: #DB2D2D;
                      font-size: 12px;
                      font-weight: 400;
                      white-space: nowrap;
                      padding-left: 0.5em;
                      display: flex;
                      align-items: center;
                    }
                  }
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