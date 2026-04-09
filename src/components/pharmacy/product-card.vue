<template>
  <div class="product-card">
    <div class="product-card-header">
      <div class="offer-label-wrapper">
        <div class="offer-label" v-if="isOutOfStock()">
          {{ $t("sold-out") }}
        </div>
        <div class="offer-label limited-stock" v-else-if="
          product.PRODUCT_IS_LIMITED_STOCK && !product.PRODUCT_IS_NO_STOCK
        ">
          {{ $t("limited-stock") }}
        </div>
        <div class="offer-label" v-if="product.PRODUCT_IS_PRE_ORDER_ITEM"
          :class="{ 'pre-order': product.PRODUCT_IS_PRE_ORDER_ITEM }">
          {{ $t("pre-order") }}
        </div>
      </div>
      <div class="fav-icon" @click="toggleFavorite">
        <img src="../../assets/images/pharmacy/empty-gray-heart.svg" v-if="!isFavoriteProduct()" />
        <img src="../../assets/images/pharmacy/green-filled-heart.svg" v-else />
      </div>
    </div>
    <div class="product-image-wrapper" @click="goToProductDetail()">
      <div class="product-image">
        <img :src="getProductImage()" @error="onProductImageNotFound($event)" />
      </div>
    </div>


    <!-- <div class="rating">
      <div class="stars">
        <span  :key="star" class="star" >★</span>
      </div>
      <span class="rating-value">{{ product.PRODUCT_AVG_RATING }}</span>
    </div> -->



    <div class="offer-section" :class="{ flex: !product.OFFER_TYPE || !product.OFFER_ID }">
      <template v-if="product.OFFER_TYPE && product.OFFER_ID">
        <div class="offer">
          <div class="offer-icon">
            <img src="../../assets/images/pharmacy/offer-icon.svg">
          </div>
          <div class="offer-detail" v-html="offerTitle" :class="{ link: canGoToOffer() }" @click="goToOfferDetail">
          </div>
        </div>

        <!-- <div class="offer-detail">
          {{ offerTitle }}
        </div> -->
      </template>

      <div class="rating" v-if="product.PRODUCT_AVG_RATING > 0">
        <div class="stars">
          <span class="star">★</span>
        </div>
        <span class="rating-value">{{ formatProductPriceToOne(product.PRODUCT_AVG_RATING) }}</span>
      </div>

    </div>
    <div class="product-detail">
      <div class="remaining-quantity">
        <span v-if="
          product.PRODUCT_IS_LIMITED_STOCK && !product.PRODUCT_IS_NO_STOCK && !isBundleOffer()
        ">{{ $t("remaining-quantity") }} {{ parseInt(product.STOCK_QUANTITY) }}</span>

        <div class="remaining-bundles"
          v-if="product.PRODUCT_IS_LIMITED_STOCK && !product.PRODUCT_IS_NO_STOCK && isBundleOffer()">
          {{ $t("remaining-quantity") }} {{ getRemainingBundles }}
        </div>
      </div>
      <div class="product-title w300">
        <span>{{
          getTitle(
            isBundleOffer() ? getLangSpecifiedString(product.OFFER_PRODUCT_TITLE, product.OFFER_PRODUCT_TITLE_AR) :
              getLangSpecifiedString(
                product.VIEWPRODUCT_MEDICINE_NAME,
                product.VIEWPRODUCT_ARABIC_NAME
              )
          )
        }}</span>
      </div>
      <div class="prescription-req">
        <span v-if="isProductPrescriptionRequired()">{{
          $t("prescription-needed")
        }}</span>
      </div>
      <div class="coupon-min-quantity" v-if="couponMinQtyDisplay !== null">
        {{ $t("couponMinQuantityCard", { min: couponMinQtyDisplay }) }}
      </div>
      <div class="bottom-section" :class="{ 'out-of-stock': product.PRODUCT_IS_NO_STOCK }">
        <div class="notify-availability-btn" v-if="product.PRODUCT_IS_NO_STOCK">
          <button @click="toggleNotifyAvailability()" :class="{ notify: product.NOTIFY_WHEN_AVAILABLE }">
            {{ $t("notify-when-available") }}
          </button>
        </div>
        <div class="price-section" v-else>
          <div class="price-wrapper">
            <div class="price" v-if="shouldShowOfferPrice()">
              <img src="../../assets/images/pharmacy/Riyal_red.svg" alt="" v-if="isOfferProduct() || hasCouponPrice()">
              {{ formatProductPrice(product.PRICE_WITH_DISCOUNT) }}
            </div>
            <div class="price obselete" v-if="shouldShowOriginalPrice() && !hasCouponPrice()">
              {{ formatProductPrice(product.PRICE_WITHOUT_DISCOUNT) }}
            </div>
            <div class="price" v-else-if="shouldShowOriginalPrice() && hasCouponPrice() && !isOfferProduct()">
              <img src="../../assets/images/pharmacy/Riyal_black.svg" alt=""
                v-if="isOfferProduct() || hasCouponPrice()">
              <span style="color: black;">
                {{ formatProductPrice(product.PRICE_WITHOUT_DISCOUNT) }}
              </span>
            </div>
          </div>
          <div class="price-wrapper" :class="{ 'after-coupon-badge': hasCouponPrice() }">
            <div class="price" :class="{ black: !isOfferProduct() && !hasCouponPrice() }">
              <img src="../../assets/images/pharmacy/Riyal_red.svg" alt="" v-if="isOfferProduct() || hasCouponPrice()">
              <img src="../../assets/images/pharmacy/Riyal_black.svg" alt=""
                v-if="!isOfferProduct() && !hasCouponPrice()">
              {{ formatProductPrice(getFinalPrice()) }}
            </div>
            <div class="after-coupon-text" v-if="hasCouponPrice()">
              {{ $t("after-coupon") }}
            </div>
          </div>
        </div>
        <div class="cart-section" v-if="!product.PRODUCT_IS_NO_STOCK && !product.PRODUCT_IS_PRE_ORDER_ITEM">
          <div class="loader-section" v-if="isLoading">
            <div class="loader"></div>
          </div>
          <template v-else>
            <div class="add-button" @click="handleInitialAddToCart" v-if="!product.CART_COUNT">
              <button class="add green">
                <img src="../../assets/images/pharmacy/cart.svg" alt="">
              </button>
            </div>
            <div class="quantity-section" v-if="product.CART_COUNT">
              <div class="operator" v-if="product.CART_COUNT > 1" @click="handleDecreaseQuantity">
                <img src="../../assets/images/pharmacy/minus-icon-white.svg">
              </div>
              <div class="operator" v-else @click="removeFromCart">
                <img src="../../assets/images/pharmacy/delete-icon-white.svg" alt="">
              </div>
              <div class="quantity w200">
                {{ product.CART_COUNT || 0 }}
              </div>
              <div class="operator" @click="handleIncreaseQuantity">
                <img src="../../assets/images/pharmacy/plus-icon-white.svg">
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { EPharmacyService, userService } from "../../services";
import {
  OFFER_TYPES,
  getCouponMinProductQuantityForDisplay,
  isProductCouponApplicableForListing,
} from "../../constants/epharmacy";
export default {
  name: "productCard",
  data() {
    return {
      hasCartBeenUpdatedBySubscriber: false,
      isLoading: false,
      prevSavedQuantity: 0,
    };
  },
  props: {
    product: {
      type: Object,
      required: true,
    },
  },
  methods: {
    ...mapActions("pharmacy", ["setCart", "addCartProduct", 'removeCartProduct']),
    getTitle(title) {
      if (typeof title === "string") {
        return title.length > 40 ? title.slice(0, 35) + "..." : title;
      } else {
        return "-";
      }
    },
    isProductPrescriptionRequired() {
      return (
        this.product.PRODUCT_PRESCRIPTION_REQUIRED || this.product.PRESCRIPTION_REQUIRED || this.product.FREE_PRODUCT_PRESCRIPTION_REQUIRED
      );
    },
    isOutOfStock() {
      return (this.product.PRODUCT_IS_NO_STOCK || this.product.IS_NO_STOCK || this.product.FREE_PRODUCT_IS_NO_STOCK) && !this.product.PRODUCT_IS_PRE_ORDER_ITEM;
    },
    onComponentMounted() {
      if (this.isBundleOffer()) {
        this.product.CART_ID = this.product.CART_ID || this.product.COMBO_CART_ID;
      }

      // THIS IS PREVIOUS LOGIC OF PRE ORDER ITEM 
      // if (this.isPreOrderItem()) {
      //   this.product.STOCK_SELLING_PRICE = this.product.STOCK_SELLING_PRICE ? this.product.STOCK_SELLING_PRICE : (this.product.PRODUCT_PRICE || 0)
      //   this.product.PRODUCT_IS_NO_STOCK = 0;
      //   this.product.PRODUCT_IS_LIMITED_STOCK = 0;
      // }

      // UPDATED LOGIC AS PER DISCUSSION ON 20-06-2024
      if (this.isPreOrderItem()) {
        let price = 0;
        if ((this.product.STOCK_SELLING_PRICE || 0) > 0) {
          price = this.product.STOCK_SELLING_PRICE;
        } else if ((this.product.VIEWPRODUCT_CHARGE || 0) > 0) {
          price = this.product.VIEWPRODUCT_CHARGE;
        } else {
          price = this.product.PRODUCT_PRICE || 0;
        }

        this.product.STOCK_SELLING_PRICE = price;
        this.product.PRODUCT_IS_NO_STOCK = 0;
        this.product.PRODUCT_IS_LIMITED_STOCK = 0;
      }
      this.product.ORIGINAL_PRODUCT_STOCK_QUANTITY = this.product.STOCK_QUANTITY;
      this.product.ORIGINAL_FREE_PRODUCT_STOCK_QUANTITY = this.product.FREE_PRODUCT_STOCK_QUANTITY;
      if (!this.isBundleOffer()) this.product.STOCK_QUANTITY -= this.product.CART_COUNT || 0
      const price = this.product.STOCK_SELLING_PRICE || 0;
      this.product['PRICE_WITHOUT_DISCOUNT'] = price;
      this.product['PRICE_WITH_DISCOUNT'] = price;
      if (this.isOfferProduct()) {
        if (this.product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
          if (this.product.OFFER_DISCOUNT_TYPE === 'percentage') {
            this.product['PRICE_WITH_DISCOUNT'] -= (this.product.OFFER_DISCOUNT_VALUE / 100) * price;
          } else {
            this.product['PRICE_WITH_DISCOUNT'] -= this.product.OFFER_DISCOUNT_VALUE || 0;
          }
        }
      }

      if (this.isBundleOffer()) {
        if (!this.canIncreaseProductQuantity()) {
          this.product.PRODUCT_IS_NO_STOCK = 1;
        }
        this.product.CART_COUNT = this.product.COMBO_CART_COUNT || this.product.CART_COUNT || 0;
        const { OFFER_PRODUCT_BUY_PRODUCT_QUANTITY, OFFER_PRODUCT_FREE_PRODUCT_QUANTITY, STOCK_SELLING_PRICE, FREE_PRODUCT_STOCK_SELLING_PRICE } = this.product;
        let buyProductAmount = OFFER_PRODUCT_BUY_PRODUCT_QUANTITY * STOCK_SELLING_PRICE;
        let freeProductDiscountedAmount = OFFER_PRODUCT_FREE_PRODUCT_QUANTITY * FREE_PRODUCT_STOCK_SELLING_PRICE;
        let freeProductWithoutDiscountAmount = freeProductDiscountedAmount;
        if (this.product.OFFER_DISCOUNT_TYPE === 'percentage') {
          freeProductDiscountedAmount -= ((this.product.OFFER_DISCOUNT_VALUE / 100) * freeProductDiscountedAmount);
        } else {
          freeProductDiscountedAmount -= ((this.product.OFFER_DISCOUNT_VALUE || 0) * OFFER_PRODUCT_FREE_PRODUCT_QUANTITY);
        }

        freeProductDiscountedAmount = freeProductDiscountedAmount >= 0 ? freeProductDiscountedAmount : 0

        this.product.PRICE_WITHOUT_DISCOUNT = buyProductAmount + freeProductWithoutDiscountAmount;
        this.product.PRICE_WITH_DISCOUNT = buyProductAmount + freeProductDiscountedAmount;

        for (let i = 0; i < this.product.CART_COUNT; i++) {
          let buyQuantityToDecrease = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
          let freeQuantityToDecrease = this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
          if (this.product.FREE_PRODUCT_MEDICINE_NAME === this.product.VIEWPRODUCT_MEDICINE_NAME) {
            const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
            buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
          }
          this.product.STOCK_QUANTITY -= buyQuantityToDecrease;
          this.product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
        }
      }
      if (this.product.PRICE_WITHOUT_DISCOUNT < 0) this.product.PRICE_WITHOUT_DISCOUNT = 0

      if (this.product.PRICE_WITH_DISCOUNT < 0) this.product.PRICE_WITH_DISCOUNT = 0

      // Calculate coupon price if coupon exists
      if (this.hasCoupon()) {
        let couponPrice = this.product.PRICE_WITH_DISCOUNT;
        if (this.product.COUPON_TYPES === 'percentage') {
          couponPrice -= (this.product.COUPON_DISCOUNT / 100) * this.product.PRICE_WITH_DISCOUNT;
        } else {
          couponPrice -= this.product.COUPON_DISCOUNT || 0;
        }
        this.product['PRICE_AFTER_COUPON'] = couponPrice >= 0 ? couponPrice : 0;
      } else {
        this.product['PRICE_AFTER_COUPON'] = null;
      }

      this.prevSavedQuantity = this.product.CART_COUNT || 0;

      if (this.isBundleOffer()) {
        this.product.PRODUCT_IS_NO_STOCK = this.product.PRODUCT_IS_NO_STOCK || this.product.FREE_PRODUCT_IS_NO_STOCK;
      }
    },


    // onComponentMounted() {
    //   if (this.isBundleOffer()) {
    //     this.product.CART_ID = this.product.CART_ID || this.product.COMBO_CART_ID;
    //   }
    //   if (this.isPreOrderItem()) {
    //     this.product.STOCK_SELLING_PRICE = this.product.STOCK_SELLING_PRICE ? this.product.STOCK_SELLING_PRICE : (this.product.PRODUCT_PRICE || 0)
    //     this.product.PRODUCT_IS_NO_STOCK = 0;
    //     this.product.PRODUCT_IS_LIMITED_STOCK = 0;
    //   }
    //   this.product.ORIGINAL_PRODUCT_STOCK_QUANTITY = this.product.STOCK_QUANTITY;
    //   this.product.ORIGINAL_FREE_PRODUCT_STOCK_QUANTITY = this.product.FREE_PRODUCT_STOCK_QUANTITY;
    //   if (!this.isBundleOffer()) this.product.STOCK_QUANTITY -= this.product.CART_COUNT || 0
    //   const price = this.product.STOCK_SELLING_PRICE || 0;
    //   this.product['PRICE_WITHOUT_DISCOUNT'] = price;
    //   this.product['PRICE_WITH_DISCOUNT'] = price;
    //   if (this.isOfferProduct()) {
    //     if (this.product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
    //       if (this.product.OFFER_DISCOUNT_TYPE === 'percentage') {
    //         this.product['PRICE_WITH_DISCOUNT'] -= (this.product.OFFER_DISCOUNT_VALUE / 100) * price;
    //       } else {
    //         this.product['PRICE_WITH_DISCOUNT'] -= this.product.OFFER_DISCOUNT_VALUE || 0;
    //       }
    //     }
    //   }

    //   if (this.isBundleOffer()) {
    //     if (!this.canIncreaseProductQuantity()) {
    //       this.product.PRODUCT_IS_NO_STOCK = 1;
    //     }
    //     this.product.CART_COUNT = this.product.COMBO_CART_COUNT || this.product.CART_COUNT || 0;
    //     const { OFFER_PRODUCT_BUY_PRODUCT_QUANTITY, OFFER_PRODUCT_FREE_PRODUCT_QUANTITY, STOCK_SELLING_PRICE, FREE_PRODUCT_STOCK_SELLING_PRICE } = this.product;
    //     let buyProductAmount = OFFER_PRODUCT_BUY_PRODUCT_QUANTITY * STOCK_SELLING_PRICE;
    //     let freeProductDiscountedAmount = OFFER_PRODUCT_FREE_PRODUCT_QUANTITY * FREE_PRODUCT_STOCK_SELLING_PRICE;
    //     let freeProductWithoutDiscountAmount = freeProductDiscountedAmount;
    //     if (this.product.OFFER_DISCOUNT_TYPE === 'percentage') {
    //       freeProductDiscountedAmount -= ((this.product.OFFER_DISCOUNT_VALUE / 100) * freeProductDiscountedAmount);
    //     } else {
    //       freeProductDiscountedAmount -= ((this.product.OFFER_DISCOUNT_VALUE || 0) * OFFER_PRODUCT_FREE_PRODUCT_QUANTITY);
    //     }

    //     freeProductDiscountedAmount = freeProductDiscountedAmount >= 0 ? freeProductDiscountedAmount : 0

    //     this.product.PRICE_WITHOUT_DISCOUNT = buyProductAmount + freeProductWithoutDiscountAmount;
    //     this.product.PRICE_WITH_DISCOUNT = buyProductAmount + freeProductDiscountedAmount;

    //     for (let i = 0; i < this.product.CART_COUNT; i++) {
    //       let buyQuantityToDecrease = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
    //       let freeQuantityToDecrease = this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
    //       if (this.product.FREE_PRODUCT_MEDICINE_NAME === this.product.VIEWPRODUCT_MEDICINE_NAME) {
    //         const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
    //         buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
    //       }
    //       this.product.STOCK_QUANTITY -= buyQuantityToDecrease;
    //       this.product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
    //     }
    //   }
    //   if (this.product.PRICE_WITHOUT_DISCOUNT < 0) this.product.PRICE_WITHOUT_DISCOUNT = 0

    //   if (this.product.PRICE_WITH_DISCOUNT < 0) this.product.PRICE_WITH_DISCOUNT = 0
    //   this.prevSavedQuantity = this.product.CART_COUNT || 0;

    //   if (this.isBundleOffer()) {
    //     this.product.PRODUCT_IS_NO_STOCK = this.product.PRODUCT_IS_NO_STOCK || this.product.FREE_PRODUCT_IS_NO_STOCK;
    //   }
    // },
    isFavoriteProduct() {
      return this.isComboProduct() ? this.product.IS_COMBO_FAVORITE : this.product.IS_FAVORITE;
    },
    isPreOrderItem() {
      return this.product.PRODUCT_IS_PRE_ORDER_ITEM
    },
    isOfferProduct() {
      return this.product.OFFER_TYPE && this.product.OFFER_ID && (this.product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT || this.product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT);
    },
    goToAddToCart() {
      this.navigateTo("Add To Cart");
    },
    handleIncreaseQuantity() {
      if (this.canIncreaseProductQuantity()) {
        this.increaseQuantity();
        if (this.product.CART_ID) {
          this.handleAddToCart();
        }
      } else {
        this.warningToast(this.$t("productStockFull"));
      }
    },
    handleInitialAddToCart() {
      if (this.canIncreaseProductQuantity()) {
        this.product.CART_COUNT = 1;
        if (this.isBundleOffer()) {
          let buyQuantityToDecrease = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
          let freeQuantityToDecrease = this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
          if (this.areBuyAndFreeProductsSame()) {
            const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
            buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
          }
          this.product.STOCK_QUANTITY -= buyQuantityToDecrease;
          this.product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
        } else {
          this.product.STOCK_QUANTITY--;
        }
        this.handleAddToCart();
      } else {
        this.warningToast(this.$t("productStockFull"));
      }
    },
    getProductImage() {
      if (this.isBundleOffer()) {
        return this.product.OFFER_PRODUCT_IMAGE
          ? this.getPharmacyImageUrl(this.product.OFFER_PRODUCT_IMAGE)
          : require('../../assets/images/pharmacy/product-placeholder.png')
      } else {
        return this.product.IMAGE
          ? this.getPharmacyImageUrl(this.product.IMAGE)
          : require('../../assets/images/pharmacy/product-placeholder.png')
      }
    },
    onProductImageNotFound(event) {
      event.target.src = require('../../assets/images/pharmacy/product-placeholder.png')
    },
    handleDecreaseQuantity() {
      this.decreaseQuantity();
      if (this.product.CART_ID) {
        this.handleAddToCart();
      }
    },
    showAddToCartIcon() {
      return this.prevSavedQuantity !== this.product.CART_COUNT || 0;
    },
    areBuyAndFreeProductsSame() {
      return this.product.BUY_PRODUCT_ID === this.product.FREE_PRODUCT_ID
    },
    canIncreaseProductQuantity() {
      if (this.isBundleOffer()) {
        if (this.areBuyAndFreeProductsSame()) {
          return this.product.STOCK_QUANTITY >= (this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY + this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY)
        } else {
          return (this.product.STOCK_QUANTITY >= this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) && (this.product.FREE_PRODUCT_STOCK_QUANTITY >= this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY);
        }
      } else {
        return (this.product.STOCK_QUANTITY || 0) > 0;
      }
    },
    handleAddToCart() {
      let { PRODUCT_ID } = this.product;
      if (this.isOfferDetailPage && this.isBundleOffer()) PRODUCT_ID = this.product.COMBO_PRODUCT_ID;
      const personalizeBody = this.getPersonalizeBody();
      console.log(personalizeBody, 'personalize body');
      const body = { PRODUCT_ID, QUANTITY: this.product.CART_COUNT, ...personalizeBody };
      this.isLoading = true;
      const prevProduct = { ...this.product };
      EPharmacyService.addToCart(body).then((resp) => {
        this.isLoading = false;
        const { status } = resp.data;
        if (status) {
          const { count = 0, GUEST_ID = null, CART } = resp.data.data;
          this.setCart(count);
          this.product.CART_ID = CART.ID;
          this.prevSavedQuantity = this.product.CART_COUNT || 0;
          const product = {
            CART_ID: CART.ID,
            CART_QUANTITY: CART.QUANTITY,
            STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
            OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
            PRODUCT_ID: this.product.PRODUCT_ID
          }
          this.addCartProduct(product);
          if (GUEST_ID) {
            userService.setGuestId(GUEST_ID);
          }

          this.successToast(this.$t('itemAddedToCart'));
        } else {
          this.product = prevProduct;
        }
      }).catch(() => {
        this.isLoading = false;
        this.product = prevProduct
      })
    },
    goToProductDetail() {
      const query = { id: this.product.PRODUCT_ID };
      if (this.isOfferDetailPage) {
        query["offerId"] = this.product.OFFER_ID;
        query["OFFER_PRODUCT_BUY_PRODUCT_QUANTITY"] =
          this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
        query['FREE_PRODUCT_IS_NO_STOCK'] = this.product.FREE_PRODUCT_IS_NO_STOCK;
        if (this.product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) query['id'] = this.product.COMBO_PRODUCT_ID;
      }
      this.$router.push({ name: "Product Detail", query });
    },
    removeFromCart() {
      if (!this.product.CART_ID) {
        this.resetProductQuantity();
      } else {
        const prevProduct = { ...this.product };
        const cartId = this.product.CART_ID;
        this.resetProductQuantity();
        EPharmacyService.removeFromCart(cartId).then((resp) => {
          const { status = false, data = {} } = resp.data || {};
          if (status) {
            this.removeCartProduct(this.product.CART_ID);
            this.successToast(this.$t("itemRemovedFromCart"));
            this.setCart(data.count)
          } else {
            this.product = prevProduct;
          }
        }).catch(() => {
          this.product = prevProduct;
        });
      }
    },
    resetProductQuantity() {
      this.product.STOCK_QUANTITY = this.product.ORIGINAL_PRODUCT_STOCK_QUANTITY;
      this.product.FREE_PRODUCT_STOCK_QUANTITY = this.product.ORIGINAL_FREE_PRODUCT_STOCK_QUANTITY;
      this.product.CART_COUNT = 0;
      this.product.CART_ID = null;
      this.prevSavedQuantity = 0;
    },
    toggleNotifyAvailability() {
      if (this.isUserAuthenticated) {
        this.product.NOTIFY_WHEN_AVAILABLE =
          this.product.NOTIFY_WHEN_AVAILABLE == 1 ? 0 : 1;
        this.notifyWhenAvailable();
      } else {
        this.toggleAuthDialog();
      }
    },
    onChangeFavorite(isFavorite) {
      this.$emit("onChangeFavorite", isFavorite);
    },
    isComboProduct() {
      return this.product.COMBO_PRODUCT_ID
    },
    toggleFavorite() {
      if (this.isUserAuthenticated) {
        this.product.IS_FAVORITE = !this.product.IS_FAVORITE;
        this.product.IS_COMBO_FAVORITE = !this.product.IS_COMBO_FAVORITE;
        const productId = this.isComboProduct() ? this.product.COMBO_PRODUCT_ID : this.product.PRODUCT_ID
        EPharmacyService.toggleFavoriteProduct(productId).then(
          (resp) => {
            const { status = false, message = '' } = resp.data || {};
            if (status) {
              this.successToast(this.$t(message));
              this.onChangeFavorite(!!this.product.IS_FAVORITE);
            } else {
              this.product.IS_FAVORITE = !this.product.IS_FAVORITE;
            }
          }
        ).catch(() => this.product.IS_FAVORITE = !this.product.IS_FAVORITE)
      } else {
        this.toggleAuthDialog();
      }
    },
    goToOfferDetail() {
      if (this.canGoToOffer()) {
        const offer = {};
        for (let key in this.product) {
          if (key.startsWith('OFFER_')) {
            offer[key.replace('OFFER_', '')] = this.product[key];
          }
        }
        this.$router.push({ name: 'Offer Detail', query: { offer: JSON.stringify(offer) } });
      }
    },
    isBundleOffer() {
      return this.product.OFFER_ID && this.product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT
    },
    decreaseQuantity() {
      this.product.CART_COUNT--;
      if (this.isBundleOffer()) {
        let buyQuantityToDecrease = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
        let freeQuantityToDecrease = this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
        if (this.areBuyAndFreeProductsSame()) {
          const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
          buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
        }
        this.product.STOCK_QUANTITY += buyQuantityToDecrease;
        this.product.FREE_PRODUCT_STOCK_QUANTITY += freeQuantityToDecrease;
      } else {
        this.product.STOCK_QUANTITY++;
      }
    },
    increaseQuantity() {
      this.product.CART_COUNT++;
      if (this.isBundleOffer()) {
        let buyQuantityToDecrease = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
        let freeQuantityToDecrease = this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
        if (this.areBuyAndFreeProductsSame()) {
          const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
          buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
        }
        this.product.STOCK_QUANTITY -= buyQuantityToDecrease;
        this.product.FREE_PRODUCT_STOCK_QUANTITY -= freeQuantityToDecrease;
      } else {
        this.product.STOCK_QUANTITY--;
      }
    },
    notifyWhenAvailable() {
      if (this.isUserAuthenticated) {
        EPharmacyService.notifyWhenAvailable(this.product.PRODUCT_ID).then(
          (resp) => {
            const { status = false, message = "" } = resp.data;
            if (status) {
              this.successToast(message);
            }
          }
        );
      } else {
        this.toggleAuthDialog();
      }
    },
    canGoToOffer() {
      return this.product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT
    },
    handleStockChange() {
      const find = this.cartProducts.find(
        (p) => p.PRODUCT_ID == this.product.PRODUCT_ID
      );
      if (find) {
        this.product.CART_COUNT = find.CART_QUANTITY;
        this.product.STOCK_QUANTITY -= this.product.CART_COUNT;
      }
    },
    hasCoupon() {
      // Check if product has coupon information
      return this.product.COUPON_ID !== undefined &&
        this.product.COUPON_ID !== null &&
        this.product.COUPON_DISCOUNT !== undefined &&
        this.product.COUPON_DISCOUNT !== null;
    },
    hasCouponPrice() {
      // Check if product has a coupon price property and it's different from discounted price
      return this.product.PRICE_AFTER_COUPON !== undefined &&
        this.product.PRICE_AFTER_COUPON !== null &&
        this.product.PRICE_AFTER_COUPON < this.product.PRICE_WITH_DISCOUNT;
    },
    getFinalPrice() {
      // Priority: Coupon price > Offer discounted price > Original price
      if (this.hasCouponPrice()) {
        return this.product.PRICE_AFTER_COUPON;
      }
      if (this.isOfferProduct() && this.product.PRICE_WITH_DISCOUNT !== undefined) {
        return this.product.PRICE_WITH_DISCOUNT;
      }
      return this.product.PRICE_WITHOUT_DISCOUNT || 0;
    },
    shouldShowOriginalPrice() {
      // Show original price as strikethrough when:
      // 1. Coupon exists and original is different from coupon price
      // 2. Only offer exists and original is different from offer price
      // 3. Only coupon exists (no offer) and original is different from coupon price
      if (this.hasCouponPrice()) {
        return this.product.PRICE_WITHOUT_DISCOUNT !== this.product.PRICE_AFTER_COUPON;
      }
      if (this.isOfferProduct()) {
        return this.product.PRICE_WITHOUT_DISCOUNT !== this.product.PRICE_WITH_DISCOUNT;
      }
      return false;
    },
    shouldShowOfferPrice() {
      // Show offer discounted price as strikethrough ONLY when:
      // - Both offer AND coupon exist
      // - Offer price is different from coupon price
      // This creates: Original (cut) -> Offer Price (cut) -> Coupon Price (final)
      if (this.hasCouponPrice() && this.isOfferProduct()) {
        return this.product.PRICE_WITH_DISCOUNT !== this.product.PRICE_AFTER_COUPON &&
          this.product.PRICE_WITH_DISCOUNT !== undefined;
      }
      return false;
    },
  },
  computed: {
    ...mapGetters("pharmacy", ["cartProducts"]),
    isOfferDetailPage() {
      return window.location.pathname === "/pharmacy/offer-detail";
    },
    couponMinQtyDisplay() {
      if (!isProductCouponApplicableForListing(this.product)) return null;
      return getCouponMinProductQuantityForDisplay(this.product);
    },
    getRemainingBundles() {
      let buyProductQuantity = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
      let freeProductQuantity = this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
      let buyStockQuantity = this.product.STOCK_QUANTITY;
      let freeStockQuantity = this.product.FREE_PRODUCT_STOCK_QUANTITY;
      let count = 0;
      if (this.areBuyAndFreeProductsSame()) {
        while (true) {
          if (buyStockQuantity >= (buyProductQuantity + freeProductQuantity)) {
            const collectiveQuantity = buyProductQuantity + freeProductQuantity;
            buyProductQuantity -= collectiveQuantity;
            freeStockQuantity -= collectiveQuantity;
            count++;
          } else {
            break;
          }
        }
      } else {
        while (true) {
          if ((buyStockQuantity >= buyProductQuantity) && (freeStockQuantity >= freeProductQuantity)) {
            buyStockQuantity -= buyProductQuantity;
            freeStockQuantity -= freeProductQuantity;
            count++;
          } else {
            break;
          }
        }
      }
      return count;
    },
    offerTitle() {
      if (this.product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
        if (this.product.OFFER_DISCOUNT_TYPE === 'percentage') {
          return `${this.product.OFFER_DISCOUNT_VALUE}% ${this.$t('off')}`;
        } else {
          return `<img src="${require('../../assets/images/pharmacy/Riyal_red.svg')}" alt="SAR" class="currency-icon" /> 
          ${this.formatProductPrice(this.product.OFFER_DISCOUNT_VALUE)} ${this.$t('off')}`;
        }
      } else if (this.product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT) {
        let tag = `<img src="${require('../../assets/images/pharmacy/Riyal_red.svg')}" alt="SAR" class="currency-icon" /> ${this.product.OFFER_DISCOUNT_VALUE}`;
        if (this.product.OFFER_DISCOUNT_TYPE === 'percentage') {
          tag = `${this.product.OFFER_DISCOUNT_VALUE}%`;
        }
        tag += ` ${this.$t('offOnSecondPc')}`;
        return tag;
      } else if (this.product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT) {
        return this.$t('specialOffer')
      } else {
        const result = (this.product.OFFER_TYPE || '').replace(/BUY_(\d+)_GET_(\d+)/, (_, x, y) => `${x} + ${y} ${this.$t('free')}`);
        return result;
      }
    },
  },
  watch: {
    product(newValue) {
      this.product = newValue;
      this.onComponentMounted();
    }
  },
  beforeMount() {
    this.onComponentMounted();
  }
};
</script>

<style lang="scss" scoped>
.product-card {
  border-radius: 15px;
  padding-bottom: 0.8em;
  border: 1px solid #e2e8f0;
  height: 367px;
  width: 193px;
  display: flex;
  flex-direction: column;

  @media screen and(max-width:407px) {
    width: 200px;
  }

  /* HTML: <div class="loader"></div> */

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

  .fav-icon {
    padding-block-start: 0.5em;
    cursor: pointer;
  }

  .rating {
    display: flex;
    justify-content: end;
    align-items: center;
    gap: 0.2em;
    margin-right: -15px;

    // padding-right: 10px;

    .stars {
      display: flex;
      gap: 2px;

      .star {
        font-size: 15px;
        transition: color 0.2s ease;
        color: #ffc107;


        &.filled {
          color: #ffc107;
        }
      }
    }

    .rating-value {
      font-size: 12px;
      color: #1e445c;
      font-weight: 400;
      min-width: 25px;
    }
  }

  .offer-section {
    height: 25px;
    display: flex;
    gap: .5em;
    align-items: center;
    justify-content: space-between;
    padding: 0 1em;

    &.flex {
      display: flex;
      align-items: end;
      justify-content: end;
    }

    .offer {
      display: flex;
      align-items: center;
      gap: 4px;

      img {
        width: 18px;
        height: 18px;

        img {
          width: 100%;
          height: 100%;
        }
      }

      .offer-detail {
        font-size: 12px;
        font-weight: 400;
        color: #DB2D2D;
        cursor: pointer;

        &.link {
          text-transform: uppercase;
          text-decoration: underline;
        }
      }
    }

  }

  .product-card-header {
    width: 100%;
    display: flex;
    justify-content: space-between;
    padding-inline-end: 0.8em;

    .offer-label-wrapper {
      .offer-label {
        background: #b90000;
        border-start-start-radius: 15px;
        border-end-end-radius: 15px;
        color: white;
        text-transform: uppercase;
        font-size: 12px;
        font-weight: 400;
        padding-block: 0.5em;
        padding-inline: 1em;

        &.pre-order {
          background: var(--theme-default);
        }

        &.limited-stock {
          background: #ff6b02;
        }
      }
    }
  }

  .product-image-wrapper {
    width: 100%;
    height: 110px;
    display: flex;
    justify-content: center;

    .product-image {
      width: 70%;
      height: 100%;
      padding-block-start: 1em;
      cursor: pointer;

      img {
        width: 100%;
        max-height: 100%;
        object-fit: contain;
      }
    }
  }

  .product-detail {
    width: 100%;
    padding: 0 1em;
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    flex: 1;

    .remaining-quantity,
    .prescription-req {
      text-transform: uppercase;
      font-size: 12px;
      font-weight: 400;
      height: 8px;
    }

    .remaining-quantity {
      color: #ff6b02;
    }

    .prescription-req {
      color: var(--theme-default);
    }

    .coupon-min-quantity {
      font-size: 11px;
      font-weight: 500;
      color: #1e445c;
      line-height: 1.3;
      margin-top: 2px;
    }

    .product-title {
      height: 48px;
      font-size: 14px;
      text-transform: uppercase;
      color: #1e445c;
    }

    .bottom-section {
      // padding-top: 1em;
      display: flex;
      flex-direction: column;
      gap: 0.5em;
      margin-top: auto;

      &.out-of-stock {
        width: 100%;
        height: 75px;
        display: flex;
        justify-content: flex-end;
      }

      .notify-availability-btn {
        button {
          width: 100%;
          height: 25px;
          border-radius: 200px;
          color: var(--theme-default);
          font-size: 10px;
          font-weight: 400;
          border: 1px solid var(--theme-default);
          background: transparent;

          &.notify {
            background: var(--theme-default);
            color: white;
          }
        }
      }

      .price-section {
        width: 100%;
        display: flex;
        align-items: start;
        flex-direction: column;
        direction: ltr !important;
        gap: 0.5em;

        .price-wrapper {
          display: flex;
          align-items: center;
          gap: 0.5em;
          padding: 0px 8px;

          &.after-coupon-badge {
            background: #DB2D2D1A;
            padding: 2px 8px;
            border-radius: 4px;
            align-items: center;
          }
        }

        .price {
          font-size: 14px;
          font-weight: 400;
          color: #DB2D2D;
          display: flex;
          gap: 6px;
          align-items: baseline;

          &.black {
            color: black;
          }

          .img {
            width: 15px;
            height: 16px;

            img {
              width: 100%;
              height: 100%;
            }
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

        .price.obselete {
          text-decoration: line-through;
          color: #6B7280;
          font-size: 14px;
        }
      }

      .cart-section {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: end;

        .add {
          color: white;
          background: #C4C4C4;
          border-radius: 17px;
          border: none;
          outline: none;
          font-size: 14px;
          width: 35px;
          height: 34px;
          img{
            width: 15px;
            height: 15px  ;
          }

          &.green {
            background: #6AB654;
                img{
            width: 15px;
            height: 15px  ;
          }
          }

        }

        .add-button {
          img {
            cursor: pointer;
          }
        }

        .cart-icon img {
          width: 15px;
          // height: 29px;
          cursor: pointer;
        }

        .quantity-section {
          height: 26px;
          display: flex;
          align-items: center;
          gap: 1em;
          background: #6AB654;
          border-radius: 200px;
          padding: 0 1em;

          &>* {
            color: white;
          }

          .quantity {
            font-size: 18px;
          }

          .operator {
            cursor: pointer;
          }
        }
      }
    }
  }
}
</style>
