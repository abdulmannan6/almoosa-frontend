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
            <div class="product-detail">
              <div class="product-image" @click="goToProductDetail(product.PRODUCT_ID)">
                <template v-if="product.IMAGE || product.IMAGES">
                  <img :src="getPharmacyImageUrl(product.IMAGE ? product.IMAGE : product.IMAGES ? product.IMAGES[0] : '')
                    " alt="" />
                </template>
                <template v-else>
                  <img :src="require('../../assets/images/pharmacy/product-placeholder.png')" alt="" />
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
                <span class="presc-req" v-if="product.PRODUCT_PRESCRIPTION_REQUIRED">
                  {{ $t('prescriptionReq') }}
                </span>
                <div class="product-price" v-if="isFreeProduct(product)">
                  <span>{{ $t('SAR') }} 0</span>
                </div>
                <div class="product-price" v-else>
                  <span :class="{ strike: product.STOCK_PRICE_AFTER_DISCOUNT }">{{ $t("SAR") }} {{
                    getProductPrice(product) }}</span>
                  <span v-if="product.STOCK_PRICE_AFTER_DISCOUNT">{{ $t("SAR") }} {{ product.STOCK_PRICE_AFTER_DISCOUNT
                  }}</span>
                  <span v-if="product.STOCK_VAT_PERCENTAGE">({{ product.STOCK_VAT_PERCENTAGE }}% {{ $t('VAT') }})</span>
                </div>
              </div>
            </div>
            <div class="action-section">
              <div class="delete-icon" @click="removeFromCart(product.CART_ID, index)">
                <img src="../../assets/images/pharmacy/delete-icon.svg" alt="" />
              </div>
              <div class="quantity-section w200" v-if="!productId && showQuantityOptions(product)">
                <div class="operator" @click="decreaseProductQuantity(index)"
                  :class="{ disabled: product.CART_QUANTITY <= 1 }">
                  -
                </div>
                <div class="quantity">
                  <span>{{ product.CART_QUANTITY }}</span>
                </div>
                <div class="operator" @click="increaseProductQuantity(index)">
                  +
                </div>
              </div>
              <div class="quantity-section w200" v-else>
                <span class="free-quantity">{{ $t('quantity') }}: {{ product.CART_QUANTITY }}</span>
              </div>
            </div>
          </div>
          <div class="add-more-btn" @click="goToHome()" v-if="!productId">
            <button>{{ products.length ? $t("add-more-products") : $t('addProducts') }}</button>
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
              <div class="description w200"
                v-html="getLangSpecifiedString(prescriptionReqText.VALUE_EN, prescriptionReqText.VALUE_AR)">
              </div>
            </div>
            <div class="right">
              <div class="add-images-btn cp" v-if="prescriptions.length <= 4">
                <label for="add-img">{{ $t("add-images") }}</label>
                <input type="file" @change="handleUploadPrescription($event)" style="display: none" id="add-img"
                  accept="image/*" />
              </div>
            </div>
          </div>
          <div class="prescription-images" v-if="prescriptions.length">
            <div class="images-wrapper">
              <div class="particular-prescription" v-for="image of prescriptions" @click="toggleImagePreview(image)">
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
          <template v-if="!productId">
            <div class="coupon-code-field" v-if="!order.couponDetail">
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
                    order.couponDetail.TYPE === 'percentage' ?
                      $t("cashback-rewarded-to-you", {
                        cashback: `${voucherCashback}%`,
                      }) : $t('sar') + ' ' + $t("cashback-rewarded-to-you", {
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

          <div class="wallet-section">
            <div class="heading">
              <span>{{ $t("wallet") }}</span>
            </div>
            <div class="wallet-usage-part w200">
              <div class="radio-field">
                <div class="radio">
                  <input type="radio" disabled :checked="false" id="use-wallet" />
                </div>
                <label for="use-wallet">{{ $t("use-wallet") }}</label>
              </div>
              <div class="payment-type">
                <div class="left-part">
                  <div class="radio-field">
                    <div class="radio">
                      <input type="radio" :disabled="true" id="use-full-amount" />
                    </div>
                    <label for="use-full-amount" class="w300" :class="{ disabled: paymentType !== 'wallet' }">{{
                      $t("use-full-amount") }}</label>
                  </div>
                </div>
                <div class="right-part">
                  <div class="total-amount w500">
                    <span>{{ $t("SAR") }}
                      {{ paymentSummary.totalAmount.amount }}</span>
                  </div>
                  <!-- <div class="radio-field" @click="onChangePaymentSubType('use-partial')">
                                        <div class="radio"><input type="radio" :disabled="paymentType !== 'wallet'"
                                                id="use-partial" :checked="paymentSubType === 'use-partial'" />
                                        </div>
                                        <label for="use-partial" class="w300"
                                            :class="{ disabled: paymentType !== 'wallet' }">{{
                                                $t('use-partial') }}</label>
                                    </div> -->
                </div>
              </div>
              <!-- <div class="wallet-field">
                                <div class="field-container">
                                    <div class="field-part">
                                        <input type="text">
                                    </div>
                                    <div class="add-btn w500">
                                        <button>{{ $t('add') }}</button>
                                    </div>
                                </div>
                            </div> -->
            </div>
          </div>

          <div class="presc-side-info">
            <div class="info-icon">
              <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
            </div>
            <div class="description w200">
              <span>{{ $t("add-items-worth") }}
                <span style="color: #6ab654" class="amount w500">{{ $t("SAR") }} {{ freeDeliveryAmount }}</span>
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
                <div class="item-name">
                  <span>{{ $t(summary.title) }}</span>
                </div>
                <div class="item-amount">
                  <span>{{ summary.amount }}</span>
                </div>
              </div>
              <div class="total-amount w500">
                <div class="title">
                  <span>{{ $t("total") }}</span>
                </div>
                <div class="amount">
                  <span>{{ $t("SAR") }}
                    {{ this.paymentSummary.totalAmount.amount }}</span>
                </div>
              </div>
            </div>
          </div>
          <div class="only-text injected-html"
            v-html="getLangSpecifiedString(presRequiredText.VALUE_EN, presRequiredText.VALUE_AR)">
          </div>
          <template v-if="products.length">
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
  </div>
</template>

<script>
import freeShipping from "../../components/pharmacy/dialogs/free-shopping.vue";
import imagePreview from "../../components/pharmacy/image-preview.vue";
import { EPharmacyService, userService } from "../../services";
import { mapActions, mapGetters } from "vuex";
export default {
  name: "add-to-cart",
  components: {
    freeShipping,
    imagePreview,
  },
  data() {
    return {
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
      productId: null,
      freeProductsBuffer: [],
      freeDeliveryAmount: 0,
      prescriptionReqText: {},
      order: {
        prescriptions: [],
        coupon: null,
        wallet_amount: 0,
      },
      paymentMethods: [
        {
          icon: require("../../assets/images/pharmacy/tamara-logo.png"),
          name: "tamara",
          value: "tamara",
        },
        {
          icon: require("../../assets/images/pharmacy/hyper-pay.png"),
          name: "hyperpay",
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
      paymentType: "wallet",
      paymentSubType: "use-full-amount",
      productStatus: "",
      currentPaymentMethod: 'hyperpay'
    };
  },
  mounted() {
    this.getCmsSettings();
    this.productId = this.$route.query.productId;
    if (this.productId) {
      this.getProductById();
    } else {
      this.getCart();
      if (this.orderData) {
        const { prescriptions = [] } = this.orderData || {};
        this.order = { ...this.orderData };
        this.prescriptions = prescriptions.map(f => URL.createObjectURL(f));
      }
    }
  },
  methods: {
    ...mapActions("pharmacy", ["removeOrderData", "setOrderData", 'setCart', 'clearCart']),
    toggleCoupon() {
      this.couponAdded = !this.couponAdded;
    },
    handleRemoveCoupon() {
      this.order.couponDetail = null;
      this.setOrderData(this.order);
    },
    onChangePaymentMethod(paymentMethod) {
      this.currentPaymentMethod = paymentMethod;
    },
    getProductById() {
      EPharmacyService.getProductById(this.productId).then((resp) => {
        const { status } = resp.data;
        if (status) {
          const product = { ...resp.data.data, CART_QUANTITY: 1 };
          this.products = [product];
        }
      });
    },
    getProductPrice(product) {
      let price = 0;
      const prodPrice = product.STOCK_SELLING_PRICE;
      if (prodPrice) {
        if (product.CART_QUANTITY) {
          price = product.CART_QUANTITY * prodPrice;
        } else {
          price = prodPrice;
        }
      }

      return price;
    },
    createOrder() {
      const body = { ...this.order, productId: this.productId, quantity: 1, payment_method: this.currentPaymentMethod };
      if (body.couponDetail) {
        body['coupon_code'] = body.couponDetail.COUPON_CODE;
        delete body.couponDetail;
      }
      const formData = new FormData();
      for (let key in body) {
        if (body[key]) {
          if (Array.isArray(body[key])) {
            body[key].map(i => formData.append(key, i));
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
      })
    },
    handleCheckout() {
      if (userService.isAuthenticatedUser()) {
        if (this.isPrescriptionRequired && !this.order.prescriptions.length) {
          this.warningToast(this.$t("prescriptionRequired"));
        } else {
          this.createOrder();
        }
      } else {
        this.toggleAuthDialog();
      }
    },
    goToProductDetail(id) {
      this.$router.push({ name: "Product Detail", query: { id } });
    },
    goToHome() {
      this.$router.push({ name: "Pharmacy Dashboard" });
    },
    handleUploadPrescription(event) {
      // if (userService.isAuthenticatedUser()) {
      const { target: { files } } = event;
      const file = files[0];
      const isImage = file.type.startsWith('image/');
      if (isImage) {
        this.order.prescriptions = [...this.order.prescriptions, file];
        this.prescriptions = [...this.prescriptions, URL.createObjectURL(file)];
        this.setOrderData(this.order);
        event.target.value = "";
      } else {
        this.warningToast(this.$t('fileTypeMustBeImage'));
      }
      // } else {
      //   this.toggleAuthDialog();
      // }
    },
    handleDeletePrescription(index) {
      console.log(index, 'index');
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
    decreaseProductQuantity(index) {
      if (this.products[index].CART_QUANTITY > 1) {
        const product = this.products[index];
        product.CART_QUANTITY--;
        if (product.OFFER_ID) {
          const freeProductIndex = this.products.findIndex(p => p.CART_LINKED_ITEM_ID == product.CART_ID);
          const freeProduct = this.products[freeProductIndex];
          if (freeProduct) {
            // if (product.CART_QUANTITY / product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY < 1) {
            //   this.freeProductsBuffer.push({ ...freeProductIndex });
            //   this.products.splice(freeProductIndex, 1);
            // } else {
            if (product.CART_QUANTITY % product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY === 1) {
              freeProduct.CART_QUANTITY -= product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
            }
            // }
          }
        }
        const {
          PRODUCT_ID,
          CART_QUANTITY: QUANTITY,
          CART_ID,
        } = product;
        EPharmacyService.updateCart(CART_ID, { PRODUCT_ID, QUANTITY, IS_OFFERED: !!product.OFFER_ID }).then(
          (resp) => {
            const status = resp.data.status;
            if (!status) {
              product.CART_QUANTITY++;
            }
          }
        );
      }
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
          const prescriptionReqText = items.find(i => i.SETTING_KEY === 'Prescription');
          const presRequiredText = items.find(i => i.SETTING_KEY === 'Prescription Required');
          this.prescriptionReqText = prescriptionReqText;
          this.presRequiredText = presRequiredText;
          if (vat) {
            this.vatTax = vat.VALUE_NUMERIC ? vat.VALUE_NUMERIC : 0;
            this.freeDeliveryAmount = freeDelivery.VALUE_NUMERIC;
          }
        }
      });
    },
    increaseProductQuantity(index) {
      if (
        this.products[index].CART_QUANTITY < this.products[index].STOCK_QUANTITY
      ) {
        const product = this.products[index];
        const freeProductIndex = this.products.find(p => p.CART_LINKED_ITEM_ID == product.CART_ID);
        let freeProduct = null;
        if (freeProductIndex >= 0) {
          freeProduct = this.products[freeProductIndex];
        }
        product.CART_QUANTITY++;
        if (freeProduct) {
          if (product.CART_QUANTITY % product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY === 0) {
            freeProduct.CART_QUANTITY += product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
          }
        }
        const { PRODUCT_ID } = product;
        EPharmacyService.addToCart({ PRODUCT_ID, QUANTITY: 1, IS_OFFERED: !!product.OFFER_ID }).then((resp) => {
          const status = resp.data.status;
          if (!status) {
            product.CART_QUANTITY--;
            product.STOCK_QUANTITY++;
          } else {
            const GUEST_ID = resp.data.data.GUEST_ID;
            if (GUEST_ID) userService.setGuestId(GUEST_ID);
          }
        });
      } else {
        this.warningToast(this.$t("productStockFull"));
      }
    },
    goBack() {
      this.$router.back();
    },
    onChangePaymentType(paymentType) {
      this.paymentType = paymentType;
    },
    onChangePaymentSubType(paymentSubType) {
      this.paymentSubType = paymentSubType;
    },
    deleteProduct(index) {
      if (this.productId) {
        this.navigateTo("Add To Cart");
        console.log(this.productId, 'product id')
      } else {
        const product = this.products[index];
        if (product.OFFER_ID) {
          const findIndex = this.products.find(p => p.CART_LINKED_ITEM_ID == product.CART_ID);
          if (findIndex >= 0) {
            this.products.splice(index, 1);
          }
        }
        this.products.splice(index, 1);
      }
    },
    toggleImagePreview(imageToPreview) {
      this.openImagePreview = !this.openImagePreview;
      this.imageToPreview = imageToPreview;
    },
    getCart() {
      EPharmacyService.getCart().then((resp) => {
        const status = resp.data.status;
        if (status && resp.data.data) {
          const products = resp.data.data.items;
          this.products = products;
          if (!this.products.length) {
            this.showModal();
            this.clearCart();
          }
        } else {
          this.showModal();
        }
      });
    },
    isFreeProduct(product) {
      return product.CART_IS_FREE && product.OFFER_TYPE !== 'BUNDLE_DISCOUNT'
    },
    showQuantityOptions(product) {
      return !product.CART_IS_FREE || product.OFFER_TYPE !== 'BUNDLE_DISCOUNT';
    },
    removeFromCart(id, index) {
      if (this.productId) {
        this.$router.replace({ path: this.$route.path });
      } else {
        EPharmacyService.removeFromCart(id).then((resp) => {
          const status = resp.data.status;
          if (status) {
            this.products.splice(index, 1);
            this.setCart(this.products.length);
            if (!this.products.length) {
              this.removeOrderData();
              // this.navigateTo('Pharmacy Dashboard');
              this.showModal();
            }
          }
        });
      }
    },
    goToDeliveryMethod() {
      if (userService.isAuthenticatedUser()) {
        if (this.isPrescriptionRequired && !this.prescriptions.length) {
          this.warningToast(this.$t("prescriptionRequired"));
        } else {
          this.openFreeShippingDialog = true;
        }
      } else {
        this.toggleAuthDialog();
      }
    },

    showModal() {
      if (!this.productId) {
        this.successIconModal(
          this.$t("yourCartIsEmpty"),
          this.$t("pleaseAddItemsToCartToProceed"),
          "m-payment-failure"
        ).then(() => {
          this.navigateTo('Pharmacy Dashboard');
        });
      }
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
  },
  computed: {
    ...mapGetters("pharmacy", ["orderData"]),
    boughtProducts() {
      return this.productStatus === "pre-order"
        ? [this.products[0]]
        : this.products;
    },
    cartProducts() {
      return this.products.filter((product) => {
        let shouldBeIncluded = true;
        if (product.CART_LINKED_ITEM_ID) {
          const offerProduct = this.products.find(p => p.CART_ID == CART_LINKED_ITEM_ID);
          if (offerProduct && offerProduct.CART_QUANTITY / offerProduct.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY < 1) {
            shouldBeIncluded = false;
          }
        }

        return shouldBeIncluded
      })
    },
    summaryItems() {
      let totalAmountExcelVat = 0;
      let totalVatAmount = 0;
      let couponDiscount = 0;
      this.products.forEach((product) => {
        let { STOCK_SELLING_PRICE, CART_QUANTITY = 1 } = product;
        if (this.isFreeProduct(product)) {
          STOCK_SELLING_PRICE = 0;
        } else {
          STOCK_SELLING_PRICE = +STOCK_SELLING_PRICE;
        }
        // product['STOCK_PRICE_AFTER_DISCOUNT'] = STOCK_SELLING_PRICE;
        // this.vatTax = parseFloat(this.vatTax);
        CART_QUANTITY = +CART_QUANTITY
        if (product.OFFER_DISCOUNT_VALUE && (product.OFFER_TYPE === 'FLAT_DISCOUNT' || (product.OFFER_TYPE === 'BUNDLE_DISCOUNT' && product.CART_LINKED_ITEM_ID))) {
          const stockPriceXQuantity = STOCK_SELLING_PRICE * CART_QUANTITY;
          if (product.OFFER_DISCOUNT_TYPE === 'percentage') {
            product['STOCK_PRICE_AFTER_DISCOUNT'] = stockPriceXQuantity - (stockPriceXQuantity * (product.OFFER_DISCOUNT_VALUE / 100));
          } else {
            product['STOCK_PRICE_AFTER_DISCOUNT'] = stockPriceXQuantity - product.OFFER_DISCOUNT_VALUE;
          }
        }
        let productPriceXQuantity = (product['STOCK_PRICE_AFTER_DISCOUNT'] ? product['STOCK_PRICE_AFTER_DISCOUNT'] : STOCK_SELLING_PRICE * product.CART_QUANTITY);
        totalAmountExcelVat += productPriceXQuantity;
        totalVatAmount += (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100 : 0) * productPriceXQuantity
      });
      this.paymentSummary.subTotalExcelVat.amount =
        totalAmountExcelVat;
      // totalVatAmount +=
      //   (this.vatTax ? this.vatTax / 100 : 0) * totalAmountExcelVat;

      this.paymentSummary.subTotalInclVat.amount = (
        totalVatAmount + totalAmountExcelVat
      );
      this.paymentSummary.totalVat.amount = totalVatAmount;
      if (this.order.couponDetail) {
        if (this.order.couponDetail.TYPE === 'percentage') {
          couponDiscount = this.paymentSummary.subTotalInclVat.amount * this.voucherCashback / 100
        } else {
          couponDiscount = this.voucherCashback;
        }
      } else {
        couponDiscount = 0;
      }
      // couponDiscount =
      //   this.paymentSummary.subTotalInclVat.amount *
      //   (this.order.couponDetail ? this.voucherCashback / 100 : 0);
      this.paymentSummary.totalAmount.amount = (
        totalVatAmount +
        totalAmountExcelVat -
        couponDiscount
      );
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
      return this.products.some((i) => i.PRODUCT_PRESCRIPTION_REQUIRED);
    },
    voucherCashback() {
      let cashback = 0;
      const {
        couponDetail: { DISCOUNT },
      } = this.order;
      // if (TYPE === "percentage") {
      cashback = DISCOUNT;
      // }else{
      //   cashback = 
      // }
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
          display: flex;
          justify-content: space-between;
          padding: 1em;
          border-radius: 12px;

          @media screen and (max-width: 535px) {
            gap: 10px;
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
                color: #FF6B6B;
              }

              /* gap: .5em; */

              .product-title {
                font-size: 14px;
                font-weight: 400;
                color: #1e445c;
              }

              .product-price {
                font-size: 16px;
                font-weight: 400;
                color: var(--theme-default);
                display: flex;
                align-items: center;
                gap: .5em;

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

            .delete-icon {
              display: flex;
              justify-content: flex-end;
              cursor: pointer;
            }

            .quantity-section {
              display: flex;
              gap: 1em;
              align-items: center;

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
