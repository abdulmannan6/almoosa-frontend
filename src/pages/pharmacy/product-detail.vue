<template>
  <div class="product-detail-main" v-if="product">
    <div class="product-info-section">
      <div class="product-detail">
        <div class="product-image-section">
          <div class="product-image">
            <img :src="currentProdImage
              ? getPharmacyImageUrl(currentProdImage)
              : require('../../assets/images/pharmacy/product-placeholder.png')
              " alt="" />
          </div>
        </div>
        <div class="product-information">
          <div class="info-wrapper">
            <div class="product-title">
              <span>{{
                getLangSpecifiedString(
                  product.VIEWPRODUCT_MEDICINE_NAME,
                  product.VIEWPRODUCT_ARABIC_NAME
                )
              }}</span>
            </div>

            <div class="rating" v-if="product.PRODUCT_AVG_RATING > 0">
              <div class="stars">
                <span :key="star" class="star">★</span>
              </div>
              <span class="rating-value">{{ formatProductPriceToOne(product.PRODUCT_AVG_RATING) }}</span>
            </div>

            <div class="limited-stock-section" v-if="isLimitedStock()">
              <div class="button-part">
                <button>{{ $t("limited-stock") }}</button>
              </div>
              <div class="rem-quantity" v-if="isLimitedStock() && !isBundleOffer()">
                {{ $t("remaining-quantity") }}: {{ product.STOCK_QUANTITY }}
              </div>
              <div class="rem-quantity" v-if="isLimitedStock() && isBundleOffer()">
                {{ $t("remaining-quantity") }} {{ getRemainingBundles }}
              </div>


            </div>
            <div class="pre-order-btn action-btn" v-if="product.PRODUCT_IS_PRE_ORDER_ITEM">
              <button class="blue">{{ $t("pre-order") }}</button>
            </div>
            <div class="notify-availability" v-if="isOutOfStock()">
              <div class="btn-wrapper">
                <button :class="{ notify: product.NOTIFY_WHEN_AVAILABLE }" @click="toggleNotifyAvailability()">
                  {{ $t("notify-when-available") }}
                </button>
              </div>
            </div>
            <div class="btn-group w200">
              <div class="iconed-button generic-button" v-if="product.VIEWPRODUCT_GENERIC_NAME !== 'Consumable'">
                <div class="icon">
                  <img src="../../assets/images/pharmacy/paracetamol.svg" alt="" />
                </div>
                <div class="btn-title">
                  {{ product.VIEWPRODUCT_GENERIC_NAME }}
                </div>
              </div>
            </div>
            <div class="offer-section">
              <template v-if="product.OFFER_TYPE && product.OFFER_ID">
                <div class="offer-icon">
                  <img src="../../assets/images/pharmacy/offer-icon.svg">
                </div>
                <div class="offer-detail" v-html="offerTitle()" :class="{ link: canGoToOffer() }"
                  @click="goToOfferDetail"></div>
              </template>
              <div class="branches-button" v-if="showBranchesBtn()">
                <button @click="toggleBranchesDialog">
                  {{ $t('branchWithOffer') }}
                </button>
              </div>
            </div>
            <div class="coupon-min-quantity" v-if="couponMinQtyDisplay !== null">
              {{ $t("couponMinQuantity", { min: couponMinQtyDisplay }) }}
            </div>
            <div class="brand-info" v-if="showBrand()">
              <span class="brand-title"> {{ $t("brand") }}: </span>
              <span class="brand-name">
                {{
                  getLangSpecifiedString(
                    product.PRODUCT_BRAND_NAME_EN,
                    product.PRODUCT_BRAND_NAME_AR
                  )
                }}
              </span>
            </div>

            <div class="price-info" v-if="!isOutOfStock()">
              <div class="vat-label" v-if="hasProductVat()">
                {{ $t("inclVat") }}
              </div>
              <div class="price-wrapper">
                <div class="price " v-if="shouldShowOfferPrice()">
                  <span dir="ltr"><img src="../../assets/images/pharmacy/riyal-green.svg" /> {{
                    formatProductPrice(priceWithDiscount) }}</span>
                </div>
                <div class="price obselete"
                  v-if="shouldShowOriginalPrice() && (!shouldShowOfferPrice() || formatProductPrice(priceWithoutDiscount) !== formatProductPrice(priceWithDiscount))">
                  {{ formatProductPrice(priceWithoutDiscount) }}
                </div>
              </div>
              <div class="price-wrapper" :class="{ 'after-coupon-badge': hasCouponPrice() }">
                <div class="price" :class="{ black: !isOfferProduct() && !hasCouponPrice() }">
                  <span dir="ltr">
                    <img src="../../assets/images/pharmacy/riyal-green.svg" />
                    {{ formatProductPrice(getFinalPrice() * (product.CART_COUNT || 1)) }}
                  </span>
                </div>
                <div class="after-coupon-text" v-if="hasCouponPrice()">
                  {{ $t("after-coupon") }}
                </div>
              </div>
            </div>
            <div class="btn-group w200" v-if="!isOutOfStock()">
              <div class="quantify-box" v-if="!product.PRODUCT_IS_PRE_ORDER_ITEM && product.CART_COUNT">
                <div class="operator-icon" @click="increaseProductQuantity()">
                  <img src="../../assets/images/pharmacy/plus-operator.svg" alt="" />
                </div>
                <div class="quantity">
                  <span>{{ product.CART_COUNT }}</span>
                </div>
                <div class="operator-icon" @click="decreaseProductQuantity()"
                  :class="{ disabled: !canDecreaseProductQuantity() }">
                  <img src="../../assets/images/pharmacy/minus-operator.svg" alt="" />
                </div>
              </div>
              <div class="action-btn" v-if="!product.PRODUCT_IS_PRE_ORDER_ITEM">
                <button @click="increaseProductQuantity()">
                  {{ $t("add-to-cart") }}
                </button>
              </div>
              <div class="action-btn">
                <button @click="handleBuyNow">{{ $t("buy-now") }}</button>
              </div>
            </div>
            <template v-if="finalPrice">
              <TabbyCard :price="finalPrice" :currency="'SAR'" :lang="this.$i18n.locale" />
            </template>
          </div>
        </div>
      </div>
      <div class="relevant-images">
        <div class="particular-image" v-for="(image, index) of product.IMAGES ? product.IMAGES : []" :key="index"
          :class="{ active: image === currentProdImage }" @click="setCurrentProdImage(image)">
          <div class="image-container">
            <img :src="getPharmacyImageUrl(image)" />
          </div>
        </div>
      </div>

      <div class="description-section" v-if="displayableDescriptions && displayableDescriptions.length">
        <div class="description-header">
          <div class="heading">
            <span>{{ $t("description") }}</span>
          </div>
        </div>
        <div class="description-wrapper">
          <template v-for="(description, index) of descriptions">
            <div class="particular-description" v-if="showDescription(description)">
              <div class="question-part" @click="toggleAnswerDescription(index)">
                <div class="q-left">
                  <div class="question-text w500">
                    <span>{{ $t(description.question) }}</span>
                  </div>
                </div>
                <div class="q-right">
                  <div class="arrow-icon" :class="{ opened: description.isOpened }">
                    <img src="../../assets/images/pharmacy/down-arrow.svg" alt="" />
                  </div>
                </div>
              </div>
              <div class="answer-part" :ref="`description_${index}`" :class="{ opened: description.isOpened }">
                <div class="w200">
                  <span v-if="!description.isExpanded"
                    v-html="getTruncatedText(getDescriptionText(description))"></span>
                  <span v-else v-html="getLangSpecifiedString(
                    description.answer_en || $t('noContentFound'),
                    description.answer_ar || $t('noContentFound')
                  )"></span>

                  <!-- Debug: Show actual text length -->
                  <!-- {{ getLangSpecifiedString(description.answer_en, description.answer_ar).length }} -->

                  <span v-if="getDescriptionLength(description) > 200" class="read-more-toggle"
                    @click="toggleDescriptionExpanded(index)">
                    {{ description.isExpanded ? $t('readLess') : $t('readMore') }}
                  </span>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
      <div class="customer-reviews" v-if="reviews.length">
        <div class="reviews-header">
          <!-- <h2 class="reviews-title">
            {{ $t("customerReview") }}
          </h2> -->

          <div class="reviews-rating">
            <star-rating :rating="product.PRODUCT_AVG_RATING" :read-only="true" :increment="0.1" :star-size="20"
              :show-rating="false" active-color="#55b047" />

            <span class="rating-number">{{ formatProductPriceToOne(product.PRODUCT_AVG_RATING) }}</span>
            <!-- <span class="rating-count">({{ product.PRODUCT_TOTAL_RATINGS }})</span> -->
          </div>

          <span class="reviews-heading">
            {{ $t('reviewsVCount', { count: product.PRODUCT_TOTAL_RATINGS }) }}
          </span>
        </div>


        <div class="reviews-list">
          <div v-for="review in reviews" :key="review.id" class="review-item">
            <div class="review-avatar">
              {{ getLangSpecifiedString(review.user.avatar.en, review.user.avatar.ar) }}
            </div>
            <div class="review-content">
              <div class="review-header">
                <h3 class="review-author">{{ getLangSpecifiedString(review.user.name_en, review.user.name_ar) }}</h3>
                <span class="review-date">{{ review.TIME_AGO }}</span>
              </div>
              <div class="review-stars">
                <star-rating :rating="review.RATING" :read-only="true" :increment="0.5" :star-size="20"
                  :show-rating="false" active-color="#55b047" />
              </div>
              <p class="review-text">{{ review.REVIEW }}</p>
            </div>
          </div>
        </div>

        <button class="view-all-btn" @click="handleOpenReviewDialog" v-if="showViewAllReviews">{{ $t('viewAll')
        }}</button>
      </div>

      <div class="product-section"
        v-if="(relatedProducts && relatedProducts.length) || (similarProducts && similarProducts.length) || (frequentlyBoughtTogetherProducts && frequentlyBoughtTogetherProducts.length) || isLoading">
        <div class="section-header">
          <!-- <div class="header-left">
            <span v-if="!isOfMedicationsCategory()">
              {{ $t('related-products') }}
            </span>
          </div> -->
        </div>

        <div>
          <div class="header-left" v-if="similarProducts.length">
            <span>{{ $t('similar-products') }}</span>
          </div>
          <div class="products-wrapper" :class="{ short: similarProducts && similarProducts.length < 5 }"
            v-if="similarProducts && similarProducts.length">
            <div class="particular-product" v-for="(product, index) in similarProducts"
              :key="product.PRODUCT_ID || index">
              <ProductCard :product="product" />
            </div>
          </div>
          <div class="header-left" v-if="relatedProducts && relatedProducts.length">
            <span>
              {{ $t('related-products') }}
            </span>
          </div>
          <div class="products-wrapper" :class="{ short: relatedProducts && relatedProducts.length < 5 }"
            v-if="relatedProducts && relatedProducts.length">
            <div class="particular-product" v-for="(product, index) of relatedProducts"
              :key="product.PRODUCT_ID || index">
              <ProductCard :product="product" />
            </div>
          </div>
          <div class="header-left" v-if="frequentlyBoughtTogetherProducts && frequentlyBoughtTogetherProducts.length">
            <span>{{ $t('frequently-bought-together') }}</span>
          </div>
          <div class="products-wrapper"
            :class="{ short: frequentlyBoughtTogetherProducts && frequentlyBoughtTogetherProducts.length < 5 }"
            v-if="frequentlyBoughtTogetherProducts && frequentlyBoughtTogetherProducts.length">
            <div class="particular-product" v-for="(product, index) of frequentlyBoughtTogetherProducts"
              :key="product.PRODUCT_ID || index">
              <ProductCard :product="product" />
            </div>
          </div>
          <button class="view-all-btn" v-if="showFbtSeeAllButton" @click="seeAllFrequentlyBoughtTogetherProducts">
            {{ $t('viewAll') }}
          </button>
          <button class="view-all-btn" v-if="showFbtLoadMoreButton" @click="loadMoreFrequentlyBoughtTogetherProducts">
            {{ $t('loadMore') }}
          </button>
          <div class="products-wrapper" v-if="isLoading && !(similarProducts && similarProducts.length)">
            <div class="particular-product" v-for="product of shimmerProducts" :key="product">
              <ShimmerProductCard />
            </div>
          </div>
        </div>

        <template v-if="showBranchesPopup">
          <OfferBranches :branches="product.OFFER_BRANCHES" @onClose="toggleBranchesDialog" />
        </template>
      </div>

      <template v-if="openReviewDialog">
        <Reviews @onClose="handleCloseReviewDialog($event)" :product="product" />
      </template>

    </div>
    <template v-if="showBranchesPopup">
      <OfferBranches :branches="product.OFFER_BRANCHES" @onClose="toggleBranchesDialog" />
    </template>
  </div>
</template>

<script>
import ProductCard from "../../components/pharmacy/product-card.vue";
import { mapActions, mapGetters } from "vuex";
import { EPharmacyService, userService } from "../../services";
import {
  APP_LANGUAGES,
  DELIVERY_TYPES,
  OFFER_TYPES,
  ROUTE_NAMES,
  getCouponMinProductQuantityForDisplay,
  isProductCouponApplicableForListing,
  ORDER_FLOWS
} from "../../constants/epharmacy";
import ShimmerProductCard from "../../components/pharmacy/shimmer-product-card.vue";
import OfferBranches from "../../components/pharmacy/dialogs/offer-branches.vue";
import StarRating from 'vue-star-rating'
import Reviews from "../../components/pharmacy/dialogs/reviews.vue";
import TabbyCard from "../../components/pharmacy/tabby-card.vue";

export default {
  components: {
    ProductCard,
    ShimmerProductCard,
    OfferBranches,
    StarRating,
    Reviews,
    TabbyCard
  },
  data() {
    return {
      reviews: [],
      descriptions: [
        {
          question: "productDescription",
          isOpened: false,
          isExpanded: false,
          answer_ar: "",
          answer_en: "",
        },
        {
          question: "productBenefits",
          isOpened: false,
          isExpanded: false,
          answer_ar: "",
          answer_en: "",
        },
        {
          question: "howToUse",
          isOpened: false,
          isExpanded: false,
          answer_ar: "",
          answer_en: "",
        },
        {
          question: "cautionAndWarnings",
          isOpened: false,
          isExpanded: false,
          answer_ar: "",
          answer_en: "",
        },
      ],
      offerId: false,
      relatedProducts: [],
      currentProdImage: "",
      productId: null,
      product: {},
      isLoading: false,
      similarProducts: [],
      frequentlyBoughtTogetherProducts: [],
      fbtPagination: {
        page: 1,
        totalPages: 1,
        totalRecords: 0,
        perPage: 6,
      },
      isFbtSeeAllMode: false,
      shimmerProducts: [1, 2, 3, 4, 5, 6],
      showBranchesPopup: false,
      cartTimeout: null,
      openReviewDialog: false,
      showViewAllReviews: false
    };
  },
  methods: {
    ...mapActions("pharmacy", ["setCart", "clearCart", 'addCartProduct']),
    showDescription(description) {
      return !((this.getAppLanguage() === APP_LANGUAGES.ENGLISH && !description.answer_en) || (this.getAppLanguage() === APP_LANGUAGES.ARABIC && !description.answer_ar))
    },

    toggleDescriptionExpanded(index) {
      this.descriptions[index].isExpanded = !this.descriptions[index].isExpanded;
    },

    getDescriptionText(description) {
      const value = this.getLangSpecifiedString(
        description.answer_en || '',
        description.answer_ar || ''
      );
      if (!value || typeof value !== 'string') return '';
      return value.replace(/<[^>]*>/g, '').trim();
    },
    getDescriptionLength(description) {
      return this.getDescriptionText(description).length;
    },
    getTruncatedText(text, limit = 100) {
      if (!text) return '';
      const stripped = text.replace(/<[^>]*>/g, '');
      return stripped.length > limit ? stripped.substring(0, limit) + '...' : stripped;
    },

    handleOpenReviewDialog() {
      this.openReviewDialog = true;
    },
    handleCloseReviewDialog() {
      this.openReviewDialog = false;
    },
    clearCartTimeout() {
      if (this.cartTimeout) {
        clearTimeout(this.cartTimeout);
      }
    },
    goToFreeProductDetail() {
      const id = this.product.FREE_PRODUCT_ID;
      this.$router.push({
        name: 'Product Detail',
        query: { id }
      })
    },
    toggleBranchesDialog() {
      this.showBranchesPopup = !this.showBranchesPopup;
    },
    isCriteriaMetForSpecialOffer() {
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
    showOfferMessage() {
      return this.product.REQUIRED_MORE_FOR_OFFER
    },
    showBranchesBtn() {
      const orderMode = userService.getOrderMode();
      return orderMode == DELIVERY_TYPES.PICKUP && (this.product.OFFER_BRANCHES || []).length;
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
        // return this.$t('bundleOffer')
      } else if (this.product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT) {
        return this.$t('specialOffer')
      } else {
        const result = (this.product.OFFER_TYPE || '').replace(/BUY_(\d+)_GET_(\d+)/, (_, x, y) => `${x} + ${y} ${this.$t('free')}`);
        return result;
      }
    },
    canGoToOffer() {
      return this.product.OFFER_TYPE === OFFER_TYPES.VALUE_BASED_DISCOUNT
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
    toggleAnswerDescription(index) {
      if (!this.descriptions[index].isOpened) {
        const height = this.$refs[`description_${index}`][0].scrollHeight;
        this.$refs[`description_${index}`][0].style.maxHeight = `${height + 50
          }px`;
        this.$refs[`description_${index}`][0].style.overflowY = 'auto';
      } else {
        this.$refs[`description_${index}`][0].style.overflowY = 'hidden';
        this.$refs[`description_${index}`][0].style.maxHeight = 0;
      }

      this.descriptions[index].isOpened = !this.descriptions[index].isOpened;
    },
    showBrand() {
      return this.product.PRODUCT_BRAND_NAME_EN || this.product.PRODUCT_BRAND_NAME_AR
    },
    handleBuyNow() {
      if (this.product.PRODUCT_IS_PRE_ORDER_ITEM) {
        this.goToCartPage(this.product.PRODUCT_ID);
      } else {
        // If no quantity added yet, add 1 to cart first
        if (!this.product.CART_COUNT || this.product.CART_COUNT === 0) {
          this.increaseProductQuantity(true, true);
        } else {
          this.$router.push({ name: ROUTE_NAMES.ADD_TO_CART });
          // Already has quantity, just go to cart
          // this.goToCartPage(this.product.PRODUCT_ID);
        }

      }
    },
    isLimitedStock() {
      return this.product.PRODUCT_IS_LIMITED_STOCK && !+this.product.PRODUCT_IS_NO_STOCK;
    },
    isOutOfStock() {
      return (+this.product.PRODUCT_IS_NO_STOCK || +this.product.FREE_PRODUCT_IS_NO_STOCK) && !this.product.PRODUCT_IS_PRE_ORDER_ITEM;
    },
    goToCartPage(productId) {
      const query = {};
      if (productId) {
        query["productId"] = productId;
      }
      this.$router.push({ name: "Add To Cart", query });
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
    isBundleOffer() {
      return this.product.OFFER_ID && this.product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT
    },
    setCurrentProdImage(image) {
      this.currentProdImage = image;
    },
    decreaseQuantity() {
      this.product.CART_COUNT--;
      if (this.isBundleOffer()) {
        let buyQuantityToDecrease = +this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
        let freeQuantityToDecrease = +this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
        if (this.areBuyAndFreeProductsSame()) {
          const collectiveQuantity = buyQuantityToDecrease + freeQuantityToDecrease;
          buyQuantityToDecrease = freeQuantityToDecrease = collectiveQuantity;
        }
        this.product.STOCK_QUANTITY += buyQuantityToDecrease;
        this.product.FREE_PRODUCT_STOCK_QUANTITY += freeQuantityToDecrease;
      } else {
        this.product.STOCK_QUANTITY++;
      }
      // this.onComponentMounted();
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
      // this.onComponentMounted();
    },
    canIncreaseProductQuantity() {
      if (this.isBundleOffer()) {
        if (this.areBuyAndFreeProductsSame()) {
          return +this.product.STOCK_QUANTITY >= (this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY + this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY)
        } else {
          return (+this.product.STOCK_QUANTITY >= this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) && (this.product.FREE_PRODUCT_STOCK_QUANTITY >= this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY);
        }
      } else {
        return (+this.product.STOCK_QUANTITY || 0) > 0;
      }
    },
    increaseProductQuantity(shouldNavigate = false, shouldLoad = false) {
      if (this.canIncreaseProductQuantity()) {
        this.increaseQuantity();
        this.clearCartTimeout();
        this.cartTimeout = setTimeout(() => {
          if (shouldLoad) this.setLoadingState(true);
          const { PRODUCT_ID } = this.product;
          const personalizeBody = this.getPersonalizeBody();
          const body = { PRODUCT_ID, QUANTITY: this.product.CART_COUNT, ...personalizeBody };
          console.log(this.isSkinCareFlow, 'is skin care flow');
          body['ORDER_FLOW'] = this.isSkinCareFlow ? ORDER_FLOWS.SKIN_CHECKUP : ORDER_FLOWS.NORMAL;
          EPharmacyService.addToCart(body).then((resp) => {
            const { status = false, data = {} } = resp.data;
            const { GUEST_ID, CART, count = 0 } = data;
            if (!status) {
              this.decreaseQuantity();
            } else {
              this.setCart(count);
              this.product.CART_ID = CART.ID;
              const product = {
                CART_ID: CART.ID,
                CART_QUANTITY: CART.QUANTITY,
                STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
                OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
                PRODUCT_ID: CART.PRODUCT.ID
              }
              this.addCartProduct(product);
              if (GUEST_ID) {
                userService.setGuestId(GUEST_ID);
              }
              if (shouldNavigate) {
                this.goToCartPage();
              }
            }
          }).catch(() => {
            this.decreaseQuantity();
          }).finally(() => this.setLoadingState(false))
        }, 1000);
      } else {
        this.warningToast(this.$t("productStockFull"));
      }
    },
    canDecreaseProductQuantity() {
      return this.product.CART_COUNT > 1;
    },
    decreaseProductQuantity(shouldNavigate = false) {
      if (this.canDecreaseProductQuantity(this.product)) {
        this.decreaseQuantity();
        this.clearCartTimeout();
        this.cartTimeout = setTimeout(() => {
          const { PRODUCT_ID } = this.product;
          const personalizeBody = this.getPersonalizeBody();
          const body = { PRODUCT_ID, QUANTITY: this.product.CART_COUNT, ...personalizeBody };
          EPharmacyService.addToCart(body).then((resp) => {
            const { status = false, data = {} } = resp.data;
            const { GUEST_ID, CART, count = 0 } = data;
            if (!status) {
              this.increaseQuantity();
            } else {
              this.setCart(count);
              this.product.CART_ID = CART.ID;
              const product = {
                CART_ID: CART.ID,
                CART_QUANTITY: CART.QUANTITY,
                STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
                OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
                PRODUCT_ID: CART.PRODUCT.ID
              }
              this.addCartProduct(product);
              if (GUEST_ID) {
                userService.setGuestId(GUEST_ID);
              }
              if (shouldNavigate) {
                this.goToCartPage();
              }
            }
          }).catch(() => {
            this.increaseQuantity();
          })
        }, 1000);
      }
    },
    isBuyXGetXOffer() {
      return this.product.OFFER_TYPE.match(/^BUY_(\d+)_GET_(\d+)$/)
    },
    isBundleOffer() {
      return this.product.OFFER_ID && this.product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT
    },
    areBuyAndFreeProductsSame() {
      return this.product.OFFER_PRODUCT_BUY_PRODUCT_ID === this.product.OFFER_PRODUCT_FREE_PRODUCT_ID
    },
    isOfferProduct() {
      return this.product.OFFER_TYPE && this.product.OFFER_ID;
    },
    isOfMedicationsCategory() {
      // return this.product.CATEGORIES && this.product.CATEGORIES.some(c => c.NAME_EN.toLowerCase() === 'medications')
      return this.product.CATEGORIES && this.product.CATEGORIES.some(c => c.NAME_EN.trim() === 'Medicine')
    },
    getProductDetail() {
      const query = this.getPersonalizeQuery();
      EPharmacyService.getProductById(this.productId, query).then((resp) => {
        const status = resp.data.status;
        if (status) {
          this.product = { ...resp.data.data, ...this.product };
          if (this.isBundleOffer()) {
            this.product.IMAGES = [this.product.OFFER_PRODUCT_IMAGE];
            this.product.VIEWPRODUCT_MEDICINE_NAME = this.product.OFFER_PRODUCT_TITLE;
            this.product.VIEWPRODUCT_ARABIC_NAME = this.product.OFFER_PRODUCT_TITLE_AR;
            if (!this.canIncreaseProductQuantity()) {
              this.product.PRODUCT_IS_NO_STOCK = 1;
            }
          }
          this.onComponentMounted();
          this.currentProdImage = this.product.IMAGES[0];
          this.descriptions[0].answer_en = (this.product.PRODUCT_DESCRIPTION_EN || '') + (this.product.FREE_PRODUCT_DESCRIPTION_EN ? `${this.product.PRODUCT_DESCRIPTION_EN ? '<br/>' : ''}${this.product.FREE_PRODUCT_DESCRIPTION_EN}` : "");
          this.descriptions[0].answer_ar = (this.product.PRODUCT_DESCRIPTION_AR || '') + (this.product.FREE_PRODUCT_DESCRIPTION_AR ? `${this.product.PRODUCT_DESCRIPTION_AR ? '<br/>' : ''}${this.product.FREE_PRODUCT_DESCRIPTION_AR}` : "");

          this.descriptions[2].answer_en = (this.product.PRODUCT_USES_EN || '') + (this.product.FREE_PRODUCT_USES_EN ? `${this.product.PRODUCT_USES_EN ? '<br/>' : ''}${this.product.FREE_PRODUCT_USES_EN}` : "");
          this.descriptions[2].answer_ar = (this.product.PRODUCT_USES_AR || '') + (this.product.FREE_PRODUCT_USES_AR ? `${this.product.PRODUCT_USES_AR ? '<br/>' : ''}${this.product.FREE_PRODUCT_USES_AR}` : "");

          this.descriptions[1].answer_en = (this.product.PRODUCT_BENEFITS_EN || '') + (this.product.FREE_PRODUCT_BENEFITS_EN ? `${this.product.PRODUCT_BENEFITS_EN ? '<br/>' : ''}${this.product.FREE_PRODUCT_BENEFITS_EN}` : "");
          this.descriptions[1].answer_ar = (this.product.PRODUCT_BENEFITS_AR || '') + (this.product.FREE_PRODUCT_BENEFITS_AR ? `${this.product.PRODUCT_BENEFITS_AR ? '<br/>' : ''}${this.product.FREE_PRODUCT_BENEFITS_AR}` : "");

          this.descriptions[3].answer_ar = (this.product.PRODUCT_WARNINGS_AR || '') + (this.product.FREE_PRODUCT_WARNINGS_AR ? `${this.product.PRODUCT_WARNINGS_AR ? '<br/>' : ''}${this.product.FREE_PRODUCT_WARNINGS_AR}` : "");
          this.descriptions[3].answer_en = (this.product.PRODUCT_WARNINGS_EN || '') + (this.product.FREE_PRODUCT_WARNINGS_EN ? `${this.product.PRODUCT_WARNINGS_EN ? '<br/>' : ''}${this.product.FREE_PRODUCT_WARNINGS_EN}` : "");
        }
      });
    },
    viewProductDetail() {
      const body = { PRODUCT_ID: +this.productId }
      EPharmacyService.viewProductDetail(body).then((resp) => {
        const { status = false } = resp.data || {};
      })
    },

    getRelatedProducts() {
      this.isLoading = true;
      const query = this.getPersonalizeQuery();
      EPharmacyService.getRelatedProducts(this.productId, query)
        .then((resp) => {
          const payload = resp.data.data || {};
          this.relatedProducts = Array.isArray(payload.related) ? payload.related : [];
          this.similarProducts = Array.isArray(payload.similar) ? payload.similar : [];
        })
        .finally(() => {
          this.isLoading = false;
        });
    },
    getFrequentlyBoughtTogetherProducts() {
      this.fetchFrequentlyBoughtTogetherProducts(false);
    },
    appendPaginationQuery(query, page, perPage) {
      const baseQuery = query || '';
      const separator = baseQuery.indexOf('?') > -1 ? '&' : '?';
      return `${baseQuery}${separator}page=${page}&perPage=${perPage}`;
    },
    fetchFrequentlyBoughtTogetherProducts(append = false) {
      const targetPage = append ? this.fbtPagination.page + 1 : 1;
      const query = this.appendPaginationQuery(
        this.getPersonalizeQuery(),
        targetPage,
        this.fbtPagination.perPage,
      );

      EPharmacyService.getFrequentlyBoughtTogether(this.productId, query)
        .then((resp) => {
          const payload = (resp && resp.data && resp.data.data) ? resp.data.data : {};
          const items = Array.isArray(payload.frequentlyBoughtTogether)
            ? payload.frequentlyBoughtTogether
            : [];

          this.fbtPagination.page = Number(payload.page || targetPage);
          this.fbtPagination.totalPages = Number(payload.totalPages || 1);
          this.fbtPagination.totalRecords = Number(payload.total_records || items.length || 0);

          this.frequentlyBoughtTogetherProducts = append
            ? [...this.frequentlyBoughtTogetherProducts, ...items]
            : items;
        })
        .catch(() => {
          if (!append) {
            this.frequentlyBoughtTogetherProducts = [];
            this.fbtPagination.page = 1;
            this.fbtPagination.totalPages = 1;
            this.fbtPagination.totalRecords = 0;
          }
        });
    },
    seeAllFrequentlyBoughtTogetherProducts() {
      this.isFbtSeeAllMode = true;
      this.fbtPagination.page = 1;
      this.fbtPagination.totalPages = 1;
      this.fbtPagination.totalRecords = 0;
      this.fbtPagination.perPage = 20;
      this.fetchFrequentlyBoughtTogetherProducts(false);
    },
    loadMoreFrequentlyBoughtTogetherProducts() {
      this.fetchFrequentlyBoughtTogetherProducts(true);
    },

    // getRelatedProducts() {
    //   this.isLoading = true;
    //   this.relatedProducts = [];
    //   this.similarProducts = [];
    //   EPharmacyService.getRelatedProducts(this.productId).then((resp) => {
    //     const status = resp && resp.data && resp.data.status;
    //     if (status) {
    //       const payload = (resp.data && resp.data.data) ? resp.data.data : {};
    //          const {related,similar}=payload
    //          console.log('related producst  in araray ',related);  
    //          console.log('similalr products in api calling ',similar);  
    //          this.relatedProducts=Array.isArray(related)?related:[]
    //          this.similarProducts=Array.isArray(similar)?similar:[]

    //       // // Support legacy `items`
    //       // if (Array.isArray(payload.items)) {
    //       //   this.relatedProducts = payload.items;
    //       // }

    //       // // const possibleRelatedKeys = ['related', 'relative', 'related_items', 'relative_items', 'relatedProducts', 'relativeProducts', 'relatedProductsList', 'relativeProductsList'];
    //       // // const possibleSimilarKeys = ['similar', 'similar_items', 'similarProducts', 'similarProductsList'];
    //       //    const possibleRelatedKeys = ['related'];
    //       // const possibleSimilarKeys = ['similar'];

    //       // for (const k of possibleRelatedKeys) {
    //       //   if (Array.isArray(payload[k])) {
    //       //     this.relatedProducts = payload[k];
    //       //     break;
    //       //   }
    //       // }
    //       // for (const k of possibleSimilarKeys) {
    //       //   if (Array.isArray(payload[k])) {
    //       //     this.similarProducts = payload[k];
    //       //     break;
    //       //   }
    //       // }

    //       // if ((Array.isArray(payload.related) || Array.isArray(payload.relative)) && Array.isArray(payload.similar)) {
    //       //   this.relatedProducts = payload.related || payload.relative;
    //       //   this.similarProducts = payload.similar;
    //       // }
    //     }
    //   }).finally(() => {
    //     this.isLoading = false;
    //   })
    // },
    isPreOrderItem() {
      return this.product.PRODUCT_IS_PRE_ORDER_ITEM
    },
    getPositiveAmount(amount) {
      return amount >= 0 ? +amount : 0;
    },
    getVatRate(percentage = this.product.STOCK_VAT_PERCENTAGE || this.product.VAT_PERCENTAGE) {
      return percentage ? +percentage / 100 : 0;
    },
    addVat(amount, percentage = this.product.STOCK_VAT_PERCENTAGE || this.product.VAT_PERCENTAGE) {
      const price = this.getPositiveAmount(amount);
      return price + (price * this.getVatRate(percentage));
    },
    getPriceWithoutVat(amount, percentage = this.product.STOCK_VAT_PERCENTAGE || this.product.VAT_PERCENTAGE) {
      const vatRate = this.getVatRate(percentage);
      return vatRate ? this.getPositiveAmount(amount) / (1 + vatRate) : this.getPositiveAmount(amount);
    },
    onComponentMounted() {
      if (this.isBundleOffer()) {
        this.product.CART_ID = this.product.CART_ID || this.product.COMBO_CART_ID;
      }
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
      const price = this.getPositiveAmount(this.product.STOCK_SELLING_PRICE || 0);
      this.product['PRICE_WITHOUT_DISCOUNT'] = this.addVat(price);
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
      this.product['PRICE_WITH_DISCOUNT'] = this.addVat(this.getPositiveAmount(this.product.PRICE_WITH_DISCOUNT));

      if (this.isBundleOffer()) {
        this.product.CART_COUNT = this.product.CART_COUNT || this.product.COMBO_CART_COUNT || 0;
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

        const buyProductAmountWithVat = this.addVat(buyProductAmount);
        const freeProductWithoutDiscountAmountWithVat = this.addVat(
          freeProductWithoutDiscountAmount,
          this.product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE
        );
        const freeProductDiscountedAmountWithVat = this.addVat(
          freeProductDiscountedAmount,
          this.product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE
        );

        this.product.PRICE_WITHOUT_DISCOUNT = buyProductAmountWithVat + freeProductWithoutDiscountAmountWithVat;
        this.product.PRICE_WITH_DISCOUNT = buyProductAmountWithVat + freeProductDiscountedAmountWithVat;

        for (let i = 0; i < this.product.CART_COUNT; i++) {
          let buyQuantityToDecrease = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
          let freeQuantityToDecrease = this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
          if (this.areBuyAndFreeProductsSame()) {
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
        let couponPrice = this.getPriceWithoutVat(this.product.PRICE_WITH_DISCOUNT);
        if (this.product.COUPON_TYPE === 'percentage') {
          couponPrice -= (this.product.COUPON_DISCOUNT / 100) * couponPrice;
        } else {
          couponPrice -= this.product.COUPON_DISCOUNT || 0;
        }
        this.product['PRICE_AFTER_COUPON'] = this.addVat(this.getPositiveAmount(couponPrice));
      } else {
        this.product['PRICE_AFTER_COUPON'] = null;
      }

      this.prevSavedQuantity = this.product.CART_COUNT || 0;

      if (this.isBundleOffer()) {
        this.product.PRODUCT_IS_NO_STOCK = this.product.PRODUCT_IS_NO_STOCK || this.product.FREE_PRODUCT_IS_NO_STOCK;
      }
    },
    getProductReviews() {
      const query = `?page=1&perPage=2`
      EPharmacyService.getProductReviews(this.productId, query).then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          this.reviews = data.items.map((review) => {
            const userName = this.getUserFullName(review.user);
            review.user.name_en = userName.en;
            review.user.name_ar = userName.ar;
            review.user.avatar = this.getUserAvatar(review.user);
            review.TIME_AGO = this.getTimeAgo(review.CREATED_AT);
            return review;
          })
          this.showViewAllReviews = data.total_records > this.reviews.length;
        }
      })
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
    hasProductVat() {
      return +this.product.STOCK_VAT_PERCENTAGE > 0 ||
        +this.product.FREE_PRODUCT_STOCK_VAT_PERCENTAGE > 0 ||
        +this.product.VAT_PERCENTAGE > 0;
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
    }
  },
  computed: {
    ...mapGetters('pharmacy', ['orderMode', 'userLocation', 'deliveryBranch', 'deliveryAddress']),
    showFbtSeeAllButton() {
      return (
        !this.isFbtSeeAllMode &&
        this.fbtPagination.totalRecords > 6 &&
        this.frequentlyBoughtTogetherProducts.length > 0
      );
    },
    isSkinCareFlow(){
      return this.$route.query.ORDER_FLOW === ORDER_FLOWS.SKIN_CHECKUP
    },
    showFbtLoadMoreButton() {
      return (
        this.isFbtSeeAllMode &&
        this.fbtPagination.page < this.fbtPagination.totalPages
      );
    },
    couponMinQtyDisplay() {
      if (!this.product || !isProductCouponApplicableForListing(this.product)) {
        return null;
      }
      return getCouponMinProductQuantityForDisplay(this.product);
    },
    productsData() {
      return this.product.status === "pre-order"
        ? this.pre_order_products
        : this.products;
    },
    priceWithDiscount() {
      return (this.product.PRICE_WITH_DISCOUNT || 0) * (this.product.CART_COUNT || 1)
    },
    priceWithoutDiscount() {
      return (this.product.PRICE_WITHOUT_DISCOUNT || 0) * (this.product.CART_COUNT || 1)
    },
    // getRemainingBundles() {
    //   let buyProductQuantity = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
    //   let freeProductQuantity = this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
    //   let buyStockQuantity = this.product.STOCK_QUANTITY;
    //   let freeStockQuantity = this.product.FREE_PRODUCT_STOCK_QUANTITY;
    //   let count = 0;
    //   if (this.areBuyAndFreeProductsSame()) {
    //     while (true) {
    //       if (buyStockQuantity >= (buyProductQuantity + freeProductQuantity)) {
    //         const collectiveQuantity = buyProductQuantity + freeProductQuantity;
    //         buyProductQuantity -= collectiveQuantity;
    //         freeStockQuantity -= collectiveQuantity;
    //         count++;
    //       } else {
    //         break;
    //       }
    //     }
    //   } else {
    //     while (true) {
    //       if ((buyStockQuantity >= buyProductQuantity) && (freeStockQuantity >= freeProductQuantity)) {
    //         buyStockQuantity -= buyProductQuantity;
    //         freeStockQuantity -= freeProductQuantity;
    //         count++;
    //       } else {
    //         break;
    //       }
    //     }
    //   }
    //   return count;
    // },
    getRemainingBundles() {
      const buyQty = Number(this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY || 0);
      const freeQty = Number(this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY || 0);

      const buyStock = Number(this.product.STOCK_QUANTITY || 0);
      const freeStock = Number(this.product.FREE_PRODUCT_STOCK_QUANTITY || 0);

      if (this.areBuyAndFreeProductsSame()) {
        return Math.floor(buyStock / (buyQty + freeQty));
      }

      let count = Math.min(
        Math.floor(buyStock / buyQty),
        Math.floor(freeStock / freeQty)
      );

      return count;
    },
    displayableDescriptions() {
      return this.descriptions.filter((description) => {
        if (this.getAppLanguage() === APP_LANGUAGES.ENGLISH && !description.answer_en) {
          return false;
        } else if (this.getAppLanguage() === APP_LANGUAGES.ARABIC && !description.answer_ar) {
          return false;
        } else {
          return true;
        }
      })
    },
    getProductPrice() {
      let price = this.product.STOCK_SELLING_PRICE;
      let priceWithoutDiscount = this.product.STOCK_SELLING_PRICE;
      if (this.product.CART_COUNT) {
        price = this.product.CART_COUNT * this.product.STOCK_SELLING_PRICE;
        priceWithoutDiscount = price;
        if (this.isOfferProduct()) {
          if (this.isBuyXGetXOffer()) {
            const offerPair = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY + this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
            const currentBoughtOffers = Math.floor(this.product.CART_COUNT / offerPair);
            const freeProductsCount = currentBoughtOffers * this.product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
            const price = (this.product.CART_COUNT - freeProductsCount) * this.product.STOCK_SELLING_PRICE;
            // if (this.product.STOCK_VAT_PERCENTAGE) {
            //   price += (this.product.STOCK_VAT_PERCENTAGE / 100) * price;
            // }
          } else if (this.product.OFFER_TYPE === OFFER_TYPES.FLAT_DISCOUNT) {
            if (this.product.OFFER_DISCOUNT_TYPE === "percentage") {
              price -= (+this.product.OFFER_DISCOUNT_VALUE / 100) * price;
            } else {
              price -= +this.product.OFFER_DISCOUNT_VALUE * this.product.CART_COUNT;
            }
            if (price < 0) {
              price = 0;
            }
          }
        }
      }

      return `${this.formatProductPrice(price)}`;
    },
    refreshGroup() {
      return [this.orderMode, this.userLocation, this.deliveryBranch, this.deliveryAddress];
    },
    finalPrice() {
      const price = this.formatProductPrice(this.getFinalPrice() * (this.product.CART_COUNT || 1));
      console.log(price, 'price')
      console.log(typeof +price, 'typeof price');
      return +price;
      // if(this.shouldShowOfferPrice()){
      //   return this.formatProductPrice(this.priceWithDiscount);
      // }else if(this.hasCouponPrice()){
      //   return 
      // }
    }
  },
  watch: {
    "$route.query"(query) {
      this.product = {};
      this.productId = query.id;
      this.isFbtSeeAllMode = false;
      this.fbtPagination = { page: 1, totalPages: 1, totalRecords: 0, perPage: 6 };
      this.getProductDetail();
      this.getRelatedProducts();
      this.getFrequentlyBoughtTogetherProducts();
      if (userService.isAuthenticatedUser()) this.viewProductDetail();
    },
    refreshGroup() {
      this.product = {};
      this.isFbtSeeAllMode = false;
      this.fbtPagination = { page: 1, totalPages: 1, totalRecords: 0, perPage: 6 };
      this.getProductDetail();
      this.getRelatedProducts();
      this.getFrequentlyBoughtTogetherProducts();
    }
  },
  mounted() {
    this.productId = this.$route.query.id;
    this.offerId = this.$route.query.offerId;
    const { OFFER_PRODUCT_BUY_PRODUCT_QUANTITY, FREE_PRODUCT_IS_NO_STOCK } = this.$route.query;
    if (OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) {
      this.product = { OFFER_PRODUCT_BUY_PRODUCT_QUANTITY, FREE_PRODUCT_IS_NO_STOCK };
    }
    this.getProductDetail();
    this.getRelatedProducts();
    this.getFrequentlyBoughtTogetherProducts();
    this.getProductReviews();
  },
};
</script>

<style lang="scss" scoped>
.product-detail-main {
  width: var(--standard-width) !important;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2em;

  .branches-button {
    padding-left: 1.5rem;

    button {
      background: #6ab654;
      color: white;
      width: 100px;
      height: 25px;
      font-size: 10px;
      border: none;
      outline: none;
      border-radius: 200px;
    }
  }

  .header-left {
    margin-bottom: 1rem;

    span {
      font-size: 20px;
      color: var(--theme-secondary);
      font-weight: 600;
    }
  }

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

  .offer-section {
    height: 25px;
    display: flex;
    gap: .5em;
    align-items: center;
    padding: 0 1em;
    margin-top: -1em;

    img {
      width: 25px;
      height: 25px;

      img {
        width: 100%;
        height: 100%;
      }
    }

    .offer-detail {
      font-size: 16px;
      font-weight: 400;
      color: #DB2D2D;
      cursor: pointer;

      &.link {
        text-transform: uppercase;
        text-decoration: underline;
      }
    }
  }


  .offer-detail-main {
    display: flex;
    gap: 0.5em;
    align-items: center;

    .offer-detail {
      font-size: 16px;
      font-weight: 400;
      color: #DB2D2D;
      cursor: pointer;

      &.link {
        text-transform: uppercase;
        text-decoration: underline;
      }
    }
  }



  .product-info-section {
    padding-top: 3em;
    display: flex;
    flex-direction: column;
    gap: 1em;

    .product-detail {
      width: 100%;
      display: flex;
      gap: 3em;

      @media screen and (max-width: 1200px) {
        flex-direction: column;
        gap: 0.5em;
      }

      .product-image-section {
        width: 50%;
        height: 510px;
        border: 1px solid #e2e8f0;
        border-radius: 22px;
        display: flex;
        justify-content: center;
        align-items: center;

        @media screen and (max-width: 1200px) {
          width: 100%;
        }

        @media screen and (max-width: 700px) {
          height: auto;
        }

        .product-image {
          width: 85%;

          @media screen and (max-width: 1200px) {
            width: 100%;
          }

          img {
            width: 100%;
            max-height: 400px;
            object-fit: contain;
          }
        }
      }
    }

    .product-information {
      width: 50%;

      @media screen and (max-width: 1200px) {
        width: 100%;
      }

      .info-wrapper {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1.5em;

        .product-title {
          color: var(--theme-secondary);
          font-size: 40px;
          font-weight: 400;
          word-wrap: break-word;
          text-transform: uppercase;

          @media screen and (max-width: 1200px) {
            font-size: 24px;
          }
        }

        .rating {
          display: flex;
          justify-content: start;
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

        .limited-stock-section {
          display: flex;
          align-items: center;
          gap: 1em;

          @media screen and (max-width:500px) {
            flex-direction: column;
            align-items: center;
          }

          .button-part {
            @media screen and (max-width:500px) {
              width: 100%;
            }

            button {
              width: 180px;
              height: 50px;
              border-radius: 200px;
              background: #ff6b02;
              color: white;
              font-size: 16px;
              font-weight: 400;
              text-transform: uppercase;
              border: none;
              outline: none;

              @media screen and (max-width:500px) {
                width: 100%;
              }
            }
          }

          .rem-quantity {
            font-size: 20px;
            font-weight: 400;
            text-transform: uppercase;
            color: #ff6b02;
          }
        }
      }

      .notify-availability {
        .btn-wrapper {
          @media screen and (max-width: 635px) {
            width: 100%;
          }

          button {
            height: 48px;
            padding: 0 1em;
            border: 1px solid var(--theme-default);
            border-radius: 200px;
            font-size: 14px;
            font-weight: 400;
            color: var(--theme-default);
            background: transparent;
            outline: none;

            &.notify {
              background: var(--theme-default);
              color: white;
            }

            @media screen and (max-width: 635px) {
              width: 100%;
            }
          }
        }
      }

      .btn-group {
        width: 100%;
        display: flex;
        gap: 1em;

        @media screen and (max-width: 635px) {
          flex-direction: column;
          gap: 0.5em;
          width: 100%;
          align-items: center;
          justify-content: center;
        }

        .iconed-button {
          height: 50px;
          display: flex;
          gap: 0.5em;
          align-items: center;
          border-radius: 200px;
          padding: 0 1em;
          background: var(--theme-secondary);

          &.generic-button {
            min-height: 50px !important;
            height: unset !important;
            padding: .5em 1em !important;
          }

          @media screen and (max-width: 635px) {
            width: 100%;
            align-items: center;
            justify-content: center;
          }

          &.green {
            background: var(--theme-default);
          }

          .btn-title {
            font-size: 16px;
            font-weight: 400;
            color: white;
          }
        }
      }

      .coupon-min-quantity {
        font-size: 14px;
        font-weight: 500;
        color: #1e445c;
        padding: 0 1em;
        margin-top: 0.35em;
        line-height: 1.4;
      }

      .brand-info {
        display: flex;
        gap: 2em;
        align-items: center;

        span {
          font-size: 24px;
          font-weight: 400;
          color: #ff6b02;
          text-transform: uppercase;

          @media screen and (max-width: 635px) {
            font-size: 18px;
          }

          &.brand-name {
            color: var(--theme-default);
          }
        }
      }

      .price-info {
        display: flex;
        gap: 1em;
        flex-direction: column;

        .vat-label {
          color: #1e445c;
          font-size: 16px;
          font-weight: 400;
          line-height: 1;
          padding: 0 8px;
        }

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
            width: max-content;
          }
        }

        .price {
          font-size: 40px;
          font-weight: 400;
          color: var(--theme-default);
          margin-top: -0.5em;

          &.black {
            color: black;
          }

          &.obselete {
            text-decoration: line-through;
            color: #6B7280;
            font-size: 24px;
            margin-top: 0;
          }

          span {
            direction: ltr !important;
            display: flex;
            align-items: baseline;
            gap: 6px;

            img {
              width: 24px;
              height: 25px;
            }
          }

          @media screen and (max-width: 635px) {
            font-size: 24px;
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
      }

      .quantify-box {
        padding: 0 1.5em;
        height: 52px;
        border: 1px solid var(--theme-default);
        display: flex;
        gap: 2em;
        align-items: center;
        border-radius: 200px;

        @media screen and (max-width: 635px) {
          width: 100%;
          align-items: center;
          justify-content: space-between;
        }

        .quantity {
          width: 15px;
          font-size: 18px;
          font-weight: 700;
          color: #1c1c27;
        }

        .operator-icon {
          cursor: pointer;

          &.disabled {
            cursor: no-drop;
            opacity: .5;
          }
        }
      }

      .action-btn {
        &.pre-order-btn {
          button {
            text-transform: uppercase;
          }
        }

        @media screen and (max-width: 635px) {
          width: 100%;
          align-items: center;
          justify-content: center;
        }

        button {
          width: 210px;
          height: 52px;
          font-size: 17px;
          font-weight: 400;
          color: white;
          text-transform: capitalize;
          border-radius: 200px;
          background: var(--theme-default);
          border: none;
          outline: none;

          @media screen and (max-width: 635px) {
            height: 42px;
            width: 100%;
            align-items: center;
            justify-content: center;
          }

          &.blue {
            background: var(--theme-secondary);
            font-size: 17px;
            font-weight: 700;
          }
        }
      }
    }

    .relevant-images {
      width: 100%;
      display: flex;
      gap: 1em;
      flex-wrap: wrap;

      @media screen and (max-width: 405px) {
        align-items: center;
        justify-content: center;
      }

      .particular-image {
        width: 110px;
        height: 110px;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        @media screen and (max-width: 405px) {
          width: 80%;
        }

        &.active {
          border: 2px solid var(--theme-default);
        }

        .image-container {
          width: 70%;
          height: 50px;

          @media screen and (max-width: 405px) {
            display: flex;
            align-items: center;
            justify-content: center;
          }

          img {
            width: 70px;
            max-height: 100%;
            object-fit: cover;
          }
        }
      }
    }
  }

  .description-section {
    display: flex;
    flex-direction: column;
    gap: 1em;

    .description-header {
      width: 100%;
      border-bottom: 3px solid var(--theme-default);
      padding-block-end: 1em;

      .heading span {
        font-size: 32px;
        font-weight: 400;
        color: var(--theme-default);
      }
    }

    .description-wrapper {
      width: 100%;
      display: flex;
      flex-direction: column;
      /* gap: .5em; */

      .particular-description {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;

        .question-part,
        .answer-part {
          width: 100%;
          border-radius: 10px;
          padding-inline: 1rem;
          padding-block: 1rem;

          .q-left {
            .question-text {
              font-size: 16px;
              font-weight: 400;
              color: var(--theme-secondary);
            }
          }
        }

        .question-part {
          display: flex;
          gap: 1em;
          justify-content: space-between;
          align-items: center;
          cursor: pointer;
          border: 1px solid #e2e8f0;

          .arrow-icon {

            /* transition: rotate 1s; */
            &.opened {
              rotate: 180deg;
            }
          }
        }

        .answer-part {
          max-height: 0;
          font-size: 16px;
          font-weight: 400;
          color: var(--theme-secondary);
          transition: all 0.5s;
          overflow-y: hidden;
          padding: 0;
          border: 1px solid transparent;

          &.opened {
            opacity: 1;
            padding-inline: 2em;
            padding-block: 1em;
            border: 1px solid #e2e8f0;
            margin-bottom: 1em;
          }

          .read-more-toggle {
            color: #2b4e66;
            cursor: pointer;
            font-weight: 500;
            text-decoration: underline;
            margin-left: 8px;
            font-size: 14px;

            &:hover {
              color: #2b4e66;
            }
          }
        }

        ul {
          padding-inline-start: 1.5em;

          li {
            list-style-type: none;
            position: relative;
            font-size: 16px;
            font-weight: 400;
          }

          li::before {
            content: "\2022";
            font-size: 16px;
            color: var(--theme-secondary);
            position: absolute;
            left: -1em;
          }
        }

      }
    }
  }

  .customer-reviews {
    padding: 0;

    .reviews-header {
      margin-bottom: 1.5rem;

      .reviews-title {
        font-size: 24px;
        font-weight: 500;
        color: #56B654;
        margin: 0 0 15px 0;

        @media screen and (max-width: 600px) {
          font-size: 18px;
        }

        .reviews-count {
          font-weight: 400;
        }
      }

      .reviews-rating {
        display: flex;
        align-items: center;
        gap: 8px;

        .stars {
          display: flex;
          gap: 2px;

          .star {
            font-size: 20px;
            color: #e0e0e0;

            &.filled {
              color: #7cb342;
            }

            &.half {
              background: linear-gradient(90deg, #7cb342 50%, #e0e0e0 50%);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              background-clip: text;
            }
          }
        }

        .rating-number {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          margin-left: 4px;
        }

        .rating-count {
          font-size: 14px;
          color: #666;
        }
      }
    }

    .reviews-list {
      display: flex;
      flex-direction: column;
      gap: 24px;
      margin-bottom: 30px;

      .review-item {
        display: flex;
        gap: 16px;
        padding-bottom: 24px;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .review-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background-color: #7cb342;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .review-content {
          flex: 1;

          .review-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;

            .review-author {
              font-size: 16px;
              font-weight: 600;
              color: #333;
              margin: 0;
            }

            .review-date {
              font-size: 13px;
              color: #999;
            }
          }

          .review-stars {
            display: flex;
            gap: 2px;
            margin-bottom: 10px;

            .star {
              font-size: 16px;
              color: #e0e0e0;

              &.filled {
                color: #7cb342;
              }
            }
          }

          .review-text {
            font-size: 14px;
            line-height: 1.6;
            color: #555;
            margin: 0;
          }
        }
      }
    }

    .view-all-btn {
      display: block;
      margin: 0 auto;
      padding: 10px 40px;
      background-color: transparent;
      border: none;
      color: #56B654;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        text-decoration: underline;
      }
    }
  }




  .product-section {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1em;

    .view-all-btn {
      align-self: center;
      padding: 10px 24px;
      background-color: transparent;
      border: none;
      color: #56B654;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
    }

    .section-header {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-left {
        span {
          font-size: 20px;
          color: var(--theme-secondary);
          font-weight: 600;
        }
      }
    }


    .products-wrapper {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
      align-items: stretch;
      @media screen and(max-width:447px) {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
      }

      //                 display: flex;
      //                 justify-content:start;
      //                 gap: 10px;
      //                 flex-wrap: wrap;
      //                 // display: grid;
      //                 // grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      //                 // gap: 1em;
      //                 @media screen and(max-width:444px){
      //             display: flex;
      //         justify-content: center;
      //         flex-wrap: wrap;
      // }

      &.short {
        display: flex;
        gap: 1em;
        flex-wrap: wrap;

        /* .particular-product {
                    width: 180px;
                } */
      }
    }

    //  this is previous code 
    // .products-wrapper {
    //   width: 100%;
    //   display: grid;
    //   grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    //   gap: 1em;

    //   &.short {
    //     display: flex;
    //     gap: 1em;

    //     .particular-product {
    //       width: 180px;
    //     }
    //   }
    // }
  }
}
</style>
