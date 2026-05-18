<template>
  <div class="header-wrapper row" ref="header">
    <div class="left-section">
      <div class="header-logo-wrapper">
        <div class="logo">
          <router-link to="/pharmacy/dashboard">
            <img src="../../assets/images/logo/ash-green-logo.svg" alt />
          </router-link>
        </div>
      </div>
    </div>

    <div class="before-search" v-if="!isPreOrderCase">
      <div class="shipping-trigger" @click="handleOpenOrderModeDialog" :dir="direction">
        <span class="loc-icon" aria-hidden="true"></span>
        <span class="label">{{ getShippingLabel() }}</span>
        <span class="chev" aria-hidden="true" v-if="canOpenOrderModeDialog()"></span>
      </div>
    </div>
    <div class="middle-section" ref="searchContainer">


      <div class="search-field-wrapper" @click.stop>
        <div class="icon cp" @click="handleSearchIconClick">
          <img src="../../assets/images/header/white-search.svg" />
        </div>

        <div class="field">
          <!--
            1) bind input to v-model "search"
            2) call onSearchInput on each input (debounced request)
            3) keep existing handlers for focus/enter
          -->
          <input type="search" v-model="search" :placeholder="$t(searchFieldPlaceholder)" class="w300"
            @input="onSearchInput" @focus="openSuggestions" @click.stop @keyup.enter="performSearch" />
        </div>
      </div>

      <div class="suggestions-wrapper" v-if="showSuggestions && suggestions.length" @click.stop>
        <div class="results-wrapper suggestions-grid">
          <div class="suggestion-card" v-for="suggestion in suggestions" :key="suggestion.PRODUCT_ID"
            @click="goToSuggestionProduct(suggestion)">
            <div class="suggestion-image">
              <img :src="getSuggestionImage(suggestion)" :alt="suggestionLabel(suggestion)"
                @error="onSuggestionImageNotFound($event)" />
            </div>
            <div class="suggestion-title">
              <span>{{ suggestionLabel(suggestion) }}</span>
            </div>
            <div class="suggestion-bottom">
              <div class="suggestion-price" v-if="!suggestion.isOutOfStock">
                <img src="../../assets/images/pharmacy/Riyal_black.svg" alt="">
                <span>{{ formatProductPrice(getSuggestionPrice(suggestion)) }}</span>
              </div>
              <div class="cart-section" v-if="!suggestion.isOutOfStock && !suggestion.isPreOrder"
                @click.stop>
                <div class="loader-section" v-if="isSuggestionLoading(suggestion)">
                  <div class="loader"></div>
                </div>
                <template v-else>
                  <div class="add-button" v-if="!suggestion.CART_COUNT" @click.stop="handleSuggestionInitialAddToCart(suggestion)">
                    <button type="button" class="add green" :aria-label="$t('add-to-cart')">
                      <img src="../../assets/images/pharmacy/cart.svg" alt="">
                    </button>
                  </div>
                  <div class="quantity-section" v-else>
                    <div class="operator" v-if="suggestion.CART_COUNT > 1" @click.stop="handleSuggestionDecreaseQuantity(suggestion)">
                      <img src="../../assets/images/pharmacy/minus-icon-white.svg" alt="">
                    </div>
                    <div class="operator" v-else @click.stop="handleSuggestionRemoveFromCart(suggestion)">
                      <img src="../../assets/images/pharmacy/delete-icon-white.svg" alt="">
                    </div>
                    <div class="quantity w200">
                      {{ suggestion.CART_COUNT || 0 }}
                    </div>
                    <div class="operator" @click.stop="handleSuggestionIncreaseQuantity(suggestion)">
                      <img src="../../assets/images/pharmacy/plus-icon-white.svg" alt="">
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>









      <!-- <div class="search-field-wrapper"  @click.stop>
        <div class="icon cp" @click="handleSearchIconClick">
          <img src="../../assets/images/header/white-search.svg" />
        </div>

        <div class="field">
          <input type="search" v-model="search" :placeholder="$t(searchFieldPlaceholder)" class="w300"
            @focus="openSuggestions" @click.stop @keyup.enter="performSearch" />
        </div>
      </div>



      <div class="suggestions-wrapper" v-if="showSuggestions">
        <div class="results-wrapper">
          <div class="particular-result">
          <div class="image">
          <img src="../../assets/images/header/white-search.svg" />
          </div>
          <div class="title">
            <span>result one </span>
          </div>
          </div>
            <div class="particular-result">
          <div class="image">
          <img src="../../assets/images/header/white-search.svg" />
          </div>
          <div class="title">
            <span>result two </span>
          </div>
          </div>
          
        </div>
      </div> -->



      <!-- <div class="search-field-wrapper">
        <div class="icon cp" @click="handleSearch">
          <img src="../../assets/images/header/white-search.svg" />
        </div>
        <div class="field">
          <input type="search" v-model="search" :placeholder="$t(searchFieldPlaceholder)" class="w300"
            @keyup.enter="handleSearch">
        </div>
      </div>
      <div class="suggestions-wrapper">
            
      </div> -->
    </div>
    <div class="right-section">
      <div class="menu-wrapper w200">
        <template>
          <div class="particular-menu" @click="goToTicketLiting()">
            <div class="menu-icon">
              <span v-if="supportUnreadCount > 0 && isAuthenticatedUser()" class="notify"> {{ supportUnreadCount > 99 ?
                '99+' : supportUnreadCount }}</span>

              <img src="../../assets/images/header/support.svg" alt="">
            </div>
            <div class="menu-text">
              {{ $t('support') }}
            </div>
          </div>


          <div class="particular-menu" ref="notifications" @click="goToNotifications()">
            <div class="menu-icon">
              <img src="../../assets/images/header/white-bell.svg" alt="">
            </div>
            <div class="menu-text">
              {{ $t('notifications') }}
            </div>
            <div class="sub-notification-section" v-if="showNotificationsDialog" @click.stop>
              <div class="notification-list">
                <div class="notification-header">
                  <h3> {{ $t('your-order-rejected') }}</h3>
                  <span>1{{ $t('min-ago') }}</span>
                </div>
                <div class="content">
                  <p>
                    {{ $t('cancel-register-content') }}

                  </p>
                </div>
                <button class="consultation-btn" @click="goToOrderDetail()">{{ $t('go-consultation') }}</button>
              </div>

              <div class="notification-list">
                <div class="notification-header header-green">
                  <h3>{{ $t('order-placed-successfully') }}</h3>
                  <span> 5{{ $t('min-ago') }}</span>
                </div>
                <div class="content">
                  <p>
                    {{ $t('order-successfully-places') }}
                  </p>
                </div>

              </div>

              <div class="notification-list">
                <div class="notification-header header-green">
                  <h3>{{ $t('order-placed-successfully') }}</h3>
                  <span> 12{{ $t('min-ago') }}</span>
                </div>
                <div class="content">
                  <p>
                    {{ $t('order-successfully-places') }}
                  </p>
                </div>
              </div>
            </div>


          </div>
          <div class="particular-menu" @click="goToMyFavs()">
            <div class="menu-icon">
              <img src="../../assets/images/header/white-heart.svg" alt="">
            </div>
            <div class="menu-text">
              {{ $t('favorites') }}
            </div>
          </div>
        </template>

        <div class="particular-menu" @click="goToCart()">
          <div class="menu-icon">
            <span v-if="showCartCount">{{ cartCount }}</span>
            <img src="../../assets/images/header/white-cart.svg" alt="">
          </div>
          <div class="menu-text">
            {{ $t('cart') }}
          </div>
        </div>
        <div class="particular-menu" @click="goToOrders()">
          <div class="menu-icon">
            <span v-if="orderChatUnreadCount.total > 0 && isAuthenticatedUser()" class="notify"> {{
              orderChatUnreadCount.total >
                99 ? '99+' :
                orderChatUnreadCount.total
            }}</span>
            <img src="../../assets/images/orders-icon.svg" alt="">
          </div>
          <div class="menu-text">
            {{ $t('orders') }}
          </div>
        </div>
                <div class="particular-menu" @click="goToSkinCheckup()" ref="skinCheckup">
          <div class="menu-icon">
            <img src="../../assets/images/pharmacy/skin-care.png" alt="">
          </div>
          <div class="menu-text">
            {{ $t('skinCare') }}
          </div>
        </div>
        <div class="particular-menu" @click="goToMyAccount()" ref="myAccount">
          <div class="menu-icon">
            <img src="../../assets/images/header/white-user.svg" alt="">
          </div>
          <div class="menu-text">
            {{ $t('myAccount') }}
          </div>
        </div>
        <div class="particular-menu" v-if="isUserAuthenticated" @click="openRedeemModal">
          <div class="menu-icon small">
            <!-- <img src="../../assets/images/header/Container.svg" alt=""> -->
            <img src="../../assets/images/header/Frame.svg" alt="">

            <!-- <img src="../../assets/images/pharmacy/gift.svg" alt=""> -->
          </div>
          <div class="menu-text" style="font-size: 13px;">
            {{ getUserInfo ? formatNumberToCompact(getUserInfo.loyality_points) : 0 }}
          </div>
        </div>
      </div>
    </div>
    <!-- <template v-if="openOrderModeDialog">
      <selecting-shipping-method @location-updated="onLocationUpdated" />
    </template> -->
  </div>
</template>

<style lang="scss" scoped>
.left-section {
  display: flex;
  gap: 2.5em;
  align-items: center;

  .search-field-wrapper {
    width: 620px;
    height: 56px;
    padding: 0 1em;
    background: #1C1C27;
    border-radius: 8px;
    display: flex;
    gap: .5em;
    align-items: center;

    @media screen and (max-width:540px) {
      height: 44px;
    }

    @media screen and (max-width:415px) {
      //  width: 620px;
      width: 100%;
      height: 44px;
    }


    .field {
      width: 100%;
      height: 100%;

      input {
        width: 100%;
        height: 100%;
        border: none;
        outline: none;
        background: transparent;
        color: white;
        font-size: 14px;
        font-weight: 500;

        &::placeholder {
          color: white;
          font-size: 14px;
          font-weight: 500;
        }
      }
    }
  }
}

.right-section {
  .menu-wrapper {
    display: flex;
    gap: 1em;

    .particular-menu {
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      position: relative;

      .menu-icon {
        position: relative;

        img {
          width: 26px;
          height: 26px;
        }

        .notify {
          position: absolute;
          top: -5px;
          left: 0px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: start;
          color: white;
          font-size: 9px;
          font-weight: 400;
          background-color: red;

        }

        span {
          position: absolute;
          top: 0px;
          left: 0px;
          width: 16px;
          height: 16px;
          background: green;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: start;
          color: white;
          font-size: 8px;
          font-weight: 400;
        }
      }

      /* gap: .2em; */
      .menu-text {
        color: white;
        font-size: 12px;
        font-weight: 400;
      }

      .sub-notification-section {
        width: 414px;
        height: 420px;
        background: white;
        box-shadow: 0px 12px 17px 0px #0F0F0F80;
        border-radius: 17px;
        padding-inline: .5em;
        padding-block: .5em;
        position: absolute;
        top: 5em;
        left: -15px;

        .notification-list {
          padding: 10px;
          background-color: #F9F9F9;
          border-radius: 17px;
          margin-block: 7px;

          .notification-header {
            display: flex;
            align-items: center;
            justify-content: space-between;

            &.header-green {
              h3 {
                color: #6AB654;
              }
            }

            h3 {

              color: #FF6B6B;
              font-size: 16px;
              font-weight: 400;
            }



            span {
              color: #808D9E;
              font-size: 12px;
              font-weight: 400
            }
          }

          .content {
            p {
              color: #1C1C27;
              font-size: 12px;
              font-weight: 400;
            }
          }

          .consultation-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #6AB654;
            width: 370px;
            height: 25px;
            border: none;
            outline: none;
            color: white;
            cursor: pointer;
            border-radius: 24px;
            font-size: 10px;


          }

        }


      }


      .sub-menu-section {
        width: 203px;
        height: 118px;
        background: white;
        box-shadow: 0px 12px 17px 0px #0F0F0F80;
        border-radius: 17px;
        padding-inline: .5em;
        padding-block: .5em;
        position: absolute;
        top: 5em;
        left: -15px;

        .profile {
          color: #6AB654;
          font-size: 16px;
          font-weight: 400;
          background-color: #F9F9F9;
          border: none;
          border-radius: 10px;
          width: 183px;
          height: 43px;
          padding: 10px;
          cursor: pointer;
        }

        .logout {
          color: #FF6B6B;
          font-size: 16px;
          font-weight: 400;
          background-color: #F9F9F9;
          border: none;
          border-radius: 10px;
          width: 183px;
          height: 43px;
          padding: 10px;
          cursor: pointer;


        }

      }
    }
  }
}
</style>
<script>
let body = document.getElementsByTagName("body")[0];
import { mapActions, mapGetters } from "vuex";
import { EPharmacyService, systemConfigService, userService } from "../../services";
import Notifications from "../notifications";
import ChangePasswordModal from "../../pages/change-password-modal.vue";
import SelectingShippingMethod from "./dialogs/selecting-shipping-method.vue";
import { DELIVERY_TYPES, ROUTE_NAMES } from "../../constants/epharmacy";
import { page } from "vue-analytics";
export default {
  name: "Search",
  data() {
    return {
      suggestions: [],
      suggestionLoadingIds: {},
      suggestionTimer: null,
      suggestionLimit: 20,
      search: "",
      showSuggestions: false,
      openShippingDialog: false,
      terms: "",
      searchOpen: false,
      searchResult: false,
      searchResultEmpty: false,
      close_sidebar_var: false,
      clicked: false,
      mobile_toggle: false,
      markAsReadListener: null,
      mobile_search: false,
      openbonusUI: false,
      openLevelmenu: false,
      openlanguage: false,
      mobile_accordian: false,
      mixLayout: "light-only",
      layoutType: "ltr",
      isFullScreen: false,
      currentRouteName: "default",
      showProfileDropdown: false,
      showMyAccountDialog: false,
      showNotificationsDialog: false,
      searchFieldPlaceholder: 'search-for-products',
      search: '',
      direction: 'ltr',
      loyaltyPointsConfig: null,
      page: 1,
      perpage:10,
    };
  },
  components: {
    Notifications,
    ChangePasswordModal,
    SelectingShippingMethod
  },
  computed: {
    ...mapGetters("pharmacy", ['cartCount', 'cartProducts', 'supportUnreadCount', 'orderChatUnreadCount', 'orderMode', 'openOrderModeDialog', 'deliveryAddress', 'deliveryBranch', 'userLocation']),
    ...mapGetters("user", ["getUserInfo"]),
    hasToken() {
      return !!userService.getToken();
    },
    refreshGroup() {
      return [this.orderMode, this.userLocation, this.deliveryBranch, this.deliveryAddress];
    },
    calculateLoyaltyPointsAmount() {
      return (
        this.getUserInfo.loyality_points * this.loyaltyPointsConfig.factor
      ).toFixed(2);
    },
    isPreOrderCase() {
      // Check if current route is ADD_TO_CART or MAP_ORDER and has productId in query (pre-order case)
      const isPreOrderRoute = this.$route.name === ROUTE_NAMES.ADD_TO_CART || this.$route.name === ROUTE_NAMES.MAP_ORDER;
      if (isPreOrderRoute && !!this.$route.query.productId) {
        return true;
      }
      // Check if current route is Product Detail (pre-order products don't need branch selection)
      if (this.$route.name === 'Product Detail') {
        return true;
      }
      return false;
    },
    showCartCount(){
      return this.cartCount && !((this.$route.name === ROUTE_NAMES.ADD_TO_CART) && window.location.search.includes('productId'));
    }
  },
  methods: {
    ...mapActions("pharmacy", ["setSupportUnreadCount", 'setOrderChatUnreadCount']),
    ...mapActions("user", ["updateUserInfo", "setUserInfo"]),
    getSupportChatUnreadCount() {
      userService.getUnreadMessage('').then((response) => {
        let count = response.data.data.unreadCount;
        count = parseInt(count, 10) || 0;
        this.setSupportUnreadCount(count);
      })
    },
    handleSearchIconClick() {
      if (this.search.trim()) {
        this.performSearch();
      }
    },

    performSearch() {
      const paths = ['/pharmacy/brands-listing', '/pharmacy/symptoms-listing', '/pharmacy/categories-listing'];
      const { pathname } = window.location;
      let routeNameToNavigate = 'Products Search';
      if (paths.includes(pathname)) {
        if (pathname === paths[0]) {
          routeNameToNavigate = 'Brands Listing';
        } else if (pathname === paths[1]) {
          routeNameToNavigate = 'Symptoms Listing';
        } else if (pathname === paths[2]) {
          routeNameToNavigate = 'Categories Listing';
        }
      }
      this.$router.push({ name: routeNameToNavigate, query: { search: this.search } }).catch(err => {
        // Ignore NavigationDuplicated errors (same search performed twice)
        if (err.name !== 'NavigationDuplicated') {
          console.error('Navigation error:', err);
        }
      });
    },

    onSearchInput() {
      if (this.suggestionTimer) clearTimeout(this.suggestionTimer);
      if (!this.search || this.search.trim().length < 3) {
        this.suggestions = [];
        this.showSuggestions = false;
        return;
      }

      this.suggestionTimer = setTimeout(() => {
        this.getAISuggestions();
      }, 500);
    },

    getAISuggestions() {
      const query = `?search=${encodeURIComponent(this.search.trim())}&page=${this.page}&perpage=${this.perpage}`;
      EPharmacyService.getAISuggestions(query).then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          const products = data.products || [];
          this.suggestions = products.map((product) => this.normalizeSuggestionProduct(product));
          this.showSuggestions = this.suggestions.length > 0;
        } else {
          this.suggestions = [];
          this.showSuggestions = false;
        }
      }).catch(() => {
        this.suggestions = [];
        this.showSuggestions = false;
      });
    },

    normalizeSuggestionProduct(product = {}) {
      const pickDefinedValue = (...values) => {
        for (let index = 0; index < values.length; index++) {
          if (values[index] != null) {
            return values[index];
          }
        }
        return values[values.length - 1];
      };
      const productId = pickDefinedValue(product.id, product.PRODUCT_ID, product.productId);
      const cartProduct = (this.cartProducts || []).find((item) => String(item.PRODUCT_ID) === String(productId));
      const nameEn = pickDefinedValue(product.nameEn, product.name_en, product.VIEWPRODUCT_MEDICINE_NAME, product.name, '');
      const nameAr = pickDefinedValue(product.nameAr, product.name_ar, product.VIEWPRODUCT_ARABIC_NAME, '');
      const image = pickDefinedValue(product.image, product.IMAGE, product.imageUrl, product.image_url, '');
      const rawPrice = pickDefinedValue(product.price, product.sellingPrice, product.STOCK_SELLING_PRICE, product.PRICE_WITHOUT_DISCOUNT, 0);
      const vatPercentage = pickDefinedValue(product.vatPercentage, product.STOCK_VAT_PERCENTAGE, product.vat_percentage, 0);

      return {
        PRODUCT_ID: productId,
        nameEn,
        nameAr,
        image,
        price: Number(rawPrice) || 0,
        vatPercentage: Number(vatPercentage) || 0,
        isOutOfStock: !!pickDefinedValue(product.isOutOfStock, product.PRODUCT_IS_NO_STOCK, product.is_no_stock, false),
        isPreOrder: !!pickDefinedValue(product.isPreOrder, product.PRODUCT_IS_PRE_ORDER_ITEM, product.is_pre_order_item, false),
        CART_COUNT: cartProduct ? cartProduct.CART_QUANTITY : (product.CART_COUNT || 0),
        CART_ID: cartProduct ? cartProduct.CART_ID : (product.CART_ID || null),
      };
    },

    syncSuggestionCartState() {
      if (!this.suggestions.length) return;
      this.suggestions = this.suggestions.map((suggestion) => {
        const cartProduct = (this.cartProducts || []).find((item) => String(item.PRODUCT_ID) === String(suggestion.PRODUCT_ID));
        return {
          ...suggestion,
          CART_COUNT: cartProduct ? cartProduct.CART_QUANTITY : 0,
          CART_ID: cartProduct ? cartProduct.CART_ID : null,
        };
      });
    },

    suggestionLabel(item) {
      if (!item && item !== 0) return "";
      if (typeof item === "string") return item;
      return this.getLangSpecifiedString(item.nameEn, item.nameAr) || item.name || item.title || item.label || '';
    },

    getSuggestionImage(suggestion) {
      return suggestion.image
        ? this.getPharmacyImageUrl(suggestion.image)
        : require('../../assets/images/pharmacy/product-placeholder.png');
    },

    onSuggestionImageNotFound(event) {
      event.target.src = require('../../assets/images/pharmacy/product-placeholder.png');
    },

    getSuggestionPrice(suggestion) {
      const price = Math.max(0, Number(suggestion.price) || 0);
      const vatRate = (suggestion.vatPercentage || 0) / 100;
      return vatRate ? price + (price * vatRate) : price;
    },

    isSuggestionLoading(suggestion) {
      return !!this.suggestionLoadingIds[suggestion.PRODUCT_ID];
    },

    setSuggestionLoading(productId, isLoading) {
      this.$set(this.suggestionLoadingIds, productId, isLoading);
    },

    goToSuggestionProduct(suggestion) {
      if (!suggestion || !suggestion.PRODUCT_ID) return;
      this.showSuggestions = false;
      this.$router.push({ name: 'Product Detail', query: { id: suggestion.PRODUCT_ID } });
    },

    handleSuggestionInitialAddToCart(suggestion) {
      this.handleSuggestionAddToCart(suggestion, 1);
    },

    handleSuggestionIncreaseQuantity(suggestion) {
      if (!suggestion.CART_ID) return;
      this.handleSuggestionAddToCart(suggestion, suggestion.CART_COUNT + 1);
    },

    handleSuggestionDecreaseQuantity(suggestion) {
      if (!suggestion.CART_COUNT || suggestion.CART_COUNT <= 1 || !suggestion.CART_ID) return;
      this.handleSuggestionAddToCart(suggestion, suggestion.CART_COUNT - 1);
    },

    handleSuggestionRemoveFromCart(suggestion) {
      if (!suggestion.CART_ID) {
        suggestion.CART_COUNT = 0;
        return;
      }
      const prevSuggestion = { ...suggestion };
      const cartId = suggestion.CART_ID;
      suggestion.CART_COUNT = 0;
      suggestion.CART_ID = null;
      this.setSuggestionLoading(suggestion.PRODUCT_ID, true);
      EPharmacyService.removeFromCart(cartId).then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          this.removeCartProduct(cartId);
          this.successToast(this.$t('itemRemovedFromCart'));
          this.setCart(data.count);
        } else {
          Object.assign(suggestion, prevSuggestion);
        }
      }).catch(() => {
        Object.assign(suggestion, prevSuggestion);
      }).finally(() => {
        this.setSuggestionLoading(suggestion.PRODUCT_ID, false);
      });
    },

    handleSuggestionAddToCart(suggestion, quantity) {
      const productId = suggestion.PRODUCT_ID;
      if (!productId) return;
      const nextQuantity = Number(quantity);
      if (!Number.isFinite(nextQuantity) || nextQuantity < 1) return;
      const body = {
        PRODUCT_ID: productId,
        QUANTITY: nextQuantity,
        ...this.getPersonalizeBody(),
      };
      const prevSuggestion = { ...suggestion };
      this.setSuggestionLoading(productId, true);
      EPharmacyService.addToCart(body).then((resp) => {
        const { status } = resp.data || {};
        if (status) {
          const { count = 0, GUEST_ID = null, CART } = resp.data.data;
          this.setCart(count);
          suggestion.CART_ID = CART.ID;
          suggestion.CART_COUNT = CART.QUANTITY;
          this.addCartProduct({
            CART_ID: CART.ID,
            CART_QUANTITY: CART.QUANTITY,
            STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
            OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
            PRODUCT_ID: productId,
          });
          if (GUEST_ID) {
            userService.setGuestId(GUEST_ID);
          }
          this.successToast(this.$t('itemAddedToCart'));
        } else {
          Object.assign(suggestion, prevSuggestion);
        }
      }).catch(() => {
        Object.assign(suggestion, prevSuggestion);
      }).finally(() => {
        this.setSuggestionLoading(productId, false);
      });
    },

    openSuggestions() {
      console.log("focused")
      this.showSuggestions = true;
      this.syncSuggestionCartState();
    },

    handleClickOutsideSearch(event) {
      if (
        this.$refs.searchContainer &&
        !this.$refs.searchContainer.contains(event.target)
      ) {
        this.showSuggestions = false;
      }
    },






    getShippingLabel() {
      if (this.orderMode == DELIVERY_TYPES.HOME_DELIVERY) {
        return this.$t('homeDelivery');
      } else if (this.orderMode === DELIVERY_TYPES.PICKUP) {
        if (this.deliveryBranch) {
          return this.getLangSpecifiedString(this.deliveryBranch.NAME_EN, this.deliveryBranch.NAME_AR).slice(0, 30) + '...'
        } else {
          return this.$t('storePickup');
        }
      }
      return this.$t('selectShippingMethod')
    },
    canOpenOrderModeDialog() {
      const allowedRoutes = [
        ROUTE_NAMES.ADD_TO_CART,
        ROUTE_NAMES.PHARMACY_DASHBOARD,
        ROUTE_NAMES.CATEGORIZED_PRODUCTS,
        ROUTE_NAMES.PRODUCT_SEARCH
      ]

      return allowedRoutes.includes(this.$route.name);
    },
    handleOpenOrderModeDialog() {
      if (this.canOpenOrderModeDialog()) {
        this.toggleOrderModeDialog();
      }
    },
    isAuthenticatedUser() {
      return userService.isAuthenticatedUser();
    },
    getOrderChatUnreadCount() {
      EPharmacyService.getOrderChatUnreadCount().then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          const unreadCount = {
            ...data.unreadCounts,
            total: data.unreadCounts.rejected + data.unreadCounts.pre_order
          }
          this.setOrderChatUnreadCount(unreadCount);
        }
      })
    },
    ...mapActions("pharmacy", ['setCart', 'clearCart', 'addCartProduct', 'clearCartProducts', 'removeCartProduct']),
    ...mapActions("user", ["removeUserInfo", "setUserInfo", "updateUserInfo"]),
    async checkUserLanguage() {
      if (this.getUserInfo.app_language != this.currentAppLang) {
        await userService.changeLanguage(this.currentAppLang);
      }
    },
    onLocationUpdated() {
      // Find and refresh the dashboard component
      const dashboard = this.$parent || this.$root.$children.find(child => child.$options.name === 'pharmacy-dashboard');
      if (dashboard && dashboard.getHomePageListing) {
        this.$nextTick(() => {
          dashboard.getHomePageListing(true);
        });
      }
    },
    setSearchFieldPlaceholder() {
      const paths = ['/pharmacy/brands-listing', '/pharmacy/symptoms-listing', '/pharmacy/categories-listing'];
      const { pathname } = window.location;
      if (pathname === paths[0]) {
        this.searchFieldPlaceholder = 'search-for-brands';
      } else if (pathname === paths[1]) {
        this.searchFieldPlaceholder = 'search-for-symptoms';
      } else if (pathname === paths[2]) {
        this.searchFieldPlaceholder = 'search-for-categories'
      } else {
        this.searchFieldPlaceholder = 'search-for-products'
      }
    },
    goToOrders() {
      if (userService.isAuthenticatedUser()) {
        this.navigateTo('My Account');
      } else {
        this.toggleAuthDialog('My Account');
      }
    },
    goToCart() {
      this.navigateTo('Add To Cart');
    },
    getCart() {
      const query = this.getPersonalizeQuery();
      EPharmacyService.getCart(query).then((resp) => {
        const { status, data = {} } = resp.data;
        if (status) {
          const { items: products = [] } = data || {};
          let count = 0;
          products.forEach((product) => {
            count += product.CART_QUANTITY;
          })
          this.setCart(count);
          products.forEach(p => this.addCartProduct(p));

        }
      })
    },
    goToOrderDetail() {
      this.$router.push({ name: 'Order Detail', query: { status: 'rejected' } });
      this.showNotificationsDialog = false;
    },
    handleClickOutside() {
      if (this.showMyAccountDialog && !this.$refs.myAccount.contains(event.target)) {
        this.showMyAccountDialog = false;
      }
      if (this.showNotificationsDialog && !this.$refs.notifications.contains(event.target)) {
        this.showNotificationsDialog = false;
      }
    },
    toggleMyAccountDialog() {
      if (userService.isAuthenticatedUser()) {
        this.showMyAccountDialog = !this.showMyAccountDialog;
      } else {
        this.navigateTo('Login Dashboard');
      }
    },
    goToMyAccount() {
      if (userService.isAuthenticatedUser()) {
        this.navigateTo('Profile');
      } else {
        this.toggleAuthDialog('Profile');
      }
    },
    goToSkinCheckup() {
      if (userService.isAuthenticatedUser()) {
        this.navigateTo('Skin Care Checkup');
      } else {
        this.toggleAuthDialog('Skin Care Checkup');
      }
    },
    goToNotifications() {
      if (userService.isAuthenticatedUser()) {
        this.navigateTo('Pharmacy Notifications');
      } else {
        this.toggleAuthDialog('Pharmacy Notifications');
      }
    },
    toggleNotificationsDialog() {
      this.showNotificationsDialog = !this.showNotificationsDialog;
    },
    goToTicketLiting() {
      if (userService.isAuthenticatedUser()) {
        this.navigateTo('tickets Listing ');
      } else {
        this.toggleAuthDialog('tickets Listing ');
      }
    },
    goToMyFavs() {
      if (userService.isAuthenticatedUser()) {
        this.navigateTo('My Favorites')
      } else {
        this.toggleAuthDialog('My Favorites');
      }
    },
    toggleProfileDropdown(event, status) {
      event.preventDefault();
      if (status != undefined) {
        this.showProfileDropdown = status;
      } else {
        this.showProfileDropdown = !this.showProfileDropdown;
      }
    },
    changePassword() {
      this.$bvModal.show("changePasswordCustomModal");
    },
    toggle_sidebar() {
      this.$store.dispatch("menu/opensidebar");
    },
    setNavActive(item) {
      this.$store.dispatch("menu/setNavLinkActive", item);
    },
    openlangpicker() {
      this.openlanguage = !this.openlanguage;
    },
    openlevelmenu() {
      this.openLevelmenu = !this.openLevelmenu;
    },
    openmegamenu() {
      this.openbonusUI = !this.openbonusUI;
    },
    closeBonusUI() {
      this.openbonusUI = false;
    },
    search_open() {
      this.searchOpen = true;
    },
    search_close() {
      this.searchOpen = false;
    },
    searchterm: function () {
      this.$store.dispatch("menu/searchTerm", this.terms);
    },
    changeLocale(locale) {
      this.setLang(locale);
    },
    mobileaccordian() {
      this.mobile_accordian = !this.mobile_accordian;
    },
    addFix() {
      body.classList.add("offcanvas");
      this.searchResult = true;
    },
    removeFix() {
      body.classList.remove("offcanvas");
      this.searchResult = false;
      this.terms = "";
    },
    toggle_fullscreen() {
      if (
        (document.fullScreenElement && document.fullScreenElement !== null) ||
        (!document.mozFullScreen && !document.webkitIsFullScreen)
      ) {
        if (document.documentElement.requestFullScreen) {
          document.documentElement.requestFullScreen();
        } else if (document.documentElement.mozRequestFullScreen) {
          document.documentElement.mozRequestFullScreen();
        } else if (document.documentElement.webkitRequestFullScreen) {
          document.documentElement.webkitRequestFullScreen(
            Element.ALLOW_KEYBOARD_INPUT
          );
        }
      } else {
        if (document.cancelFullScreen) {
          document.cancelFullScreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        } else if (document.webkitCancelFullScreen) {
          document.webkitCancelFullScreen();
        }
      }
      this.isFullScreen = !this.isFullScreen;
    },
    customizeMixLayout(val) {
      this.mixLayout = val;
      this.$store.dispatch("layout/setLayout", val);
    },
    async toggleLayout(layout) {
      if (layout) {
        this.layoutType = layout;
      } else {
        this.layoutType = this.layoutType == "ltr" ? "rtl" : "ltr";
      }
      let isArabic = this.layoutType == "rtl";
      const currentAppLang = isArabic ? "ar" : "en";
      this.$i18n.locale = currentAppLang;
      this.$store.dispatch("layout/setLayoutType", this.layoutType);
      userService.setSelectedLayout(this.layoutType);
      // try {
      // if (this.getUserInfo.app_language != currentAppLang)
      if (userService.isAuthenticatedUser()) await this.changeLanguage(currentAppLang);
      // } catch (error) {
      //   this.failureToast();
      // }
    },
    async changeLanguage(currentAppLang) {
      await userService.changeLanguage(currentAppLang);
      this.updateUserInfo({
        app_language: currentAppLang,
      });
    },
    async logout() {
      this.$root.$refs.appointmentModule &&
        this.$root.$refs.appointmentModule.destroyObjects();
      await userService.logout();
      this.removeUserInfo();
      this.removeFCMToken();
      userService.removeGuestId();
      userService.removeDeliveryAddress();
      userService.removeDeliveryBranch();
      userService.removeOrderMode();
      this.clearCart();
      this.clearCartProducts();
      this.navigateTo({ name: "Login Dashboard" });
    },
    viewProfile() {
      if (this.$route.name != "Profile") this.navigateTo("Profile");
    },
    myReviews() {
      if (this.$route.name != "My Reviews") this.navigateTo("My Reviews");
    },
    listenForegroundMessages() {
      const regexes = [
        /^You have a new Message on PreOrder \(ID:\s*(\d+)\)$/,
        /^طلبك\s*\((\d+)\)\s*سيصل قريبًا\. يُرجى التأكد من وصوله إلى العميل في الوقت المحدد\.$/,
        /^You have a new message regarding order #(\d+)\. Please check the chat for details\.$/,
        /^لديك رسالة جديدة بخصوص الطلب رقم #?(\d+)\. يرجى مراجعة المحادثة للمزيد من التفاصيل\.$/,
        /^Your order #(\d+) has been rejected\.$/,
        /^تم رفض طلبك رقم (\d+)\.$/
      ];
      this.messageListener = ({ detail: payload }) => {
        const { notification = {}, data = {} } = payload || {};
        if (Object.keys(notification || {}).length) {
          const matches = regexes.some(r => r.test(notification.body));
          if (matches) {
            this.getOrderChatUnreadCount();
          }
        } else if (Object.keys(data || {}).length) {
          this.getSupportChatUnreadCount();
        }
      }

      window.addEventListener('foreground-message', this.messageListener);
    },
    listenForegroundMarkAsRead() {
      this.markAsReadListener = ({ detail: { isSupport } }) => {
        if (isSupport) {
          this.getSupportChatUnreadCount();
        } else {
          this.getOrderChatUnreadCount();
        }
      }

      window.addEventListener('mark-as-read', this.markAsReadListener);
    },
    unsubscribeMessageLitener() {
      if (this.messageListener) {
        window.removeEventListener('foreground-message', this.messageListener);
      }
    },
    unsubscribeMarkAsReadListener() {
      if (this.markAsReadListener) {
        window.removeEventListener('mark-as-read', this.markAsReadListener);
      }
    },
    switchToMyProfile() {
      let guardianInfo = { ...userService.getGuardianInfo() };
      userService.removeGuardianInfo();
      this.setUserInfo(guardianInfo);
      this.navigateTo("default");
    },
    loadComponent(path, external = false) {
      if (external) {
        window.open(path, "_blank");
        return;
      }
      if (!this.isSideBarOpen) this.toggle_sidebar();
      this.setNavActive({ path });
      if (this.$route.path != path) this.$router.push(path);
    },
    getUserData() {
      userService.getProfileById(this.getUserInfo.mrn_number).then(
        (res) => {
          if (res.data.status) {
            this.updateUserInfo(res.data.data.items[0]);
          }
        }
      );
    },
    fetchLoyalityPointsFactor() {
      systemConfigService.fetchConfig("?title=LOYALITY_POINTS_FACTOR").then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            let config = JSON.parse(data[0].value);
            this.loyaltyPointsConfig = config;
          } else {
            this.failureToast(response.data.messsage);
          }
        }
      );
    },
    openRedeemModal() {
      if (
        this.getUserInfo.loyality_points < this.loyaltyPointsConfig.minAllowed
      ) {
        this.failureToast(
          this.$t("profile.redeemNotAllowed", {
            minLoyaltyPointAllowed: this.loyaltyPointsConfig.minAllowed,
          })
        );
        return;
      }
      this.confirmIconModal(
        this.$t("profile.redeemModalHeading"),
        this.$t("profile.redeemModalText", {
          loyaltyPoints: this.getUserInfo.loyality_points,
          loyaltyAmount: this.calculateLoyaltyPointsAmount,
        }),
        "m-info",
        this.$t("profile.redeem"),
        this.$t("cancel")
      ).then((result) => {
        if (result.value) {
          this.redeemLoyaltyPoints();
        }
      });
    },
    redeemLoyaltyPoints() {
      userService
        .redeemLoyaltyPoints({
          loyalty_points: this.getUserInfo.loyality_points,
        })
        .then(
          (response) => {
            if (response.data.status) {
              this.successToast(
                response.data.data[this.getLocaleKey("message", "_en", "_ar")]
              );
              this.updateUserInfo({ ...this.getUserInfo, loyality_points: 0 });
            } else {
              this.failureToast(
                response.data.data[this.getLocaleKey("message", "_en", "_ar")]
              );
            }
          }
        );
    },
  },
  mounted() {

    document.addEventListener("click", this.handleClickOutsideSearch);


    if (userService.isAuthenticatedUser()) {
      this.getSupportChatUnreadCount();
      this.getOrderChatUnreadCount();
      this.fetchLoyalityPointsFactor();
      this.listenForegroundMessages();
      this.listenForegroundMarkAsRead();
    }

    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'NOTIFICATION_RECEIVED') {
        this.setSupportUnreadCount(this.supportUnreadCount ? this.supportUnreadCount + 1 : 1);
      }
    });

    let layout = "ltr";
    if (userService.getSelectedLayout()) {
      layout = userService.getSelectedLayout();
    } else if (this.currentAppLang == "ar") {
      layout = "rtl";
    }
    this.currentRouteName = this.$route.name;
    // if (userService.isAuthenticatedUser()) {
    this.toggleLayout(layout);
    // }
    this.getCart();
    this.setSearchFieldPlaceholder();
    const search = this.$route.query.search;
    if (search) {
      this.search = search;
    }
  },
  beforeDestroy() {
    if (this.suggestionTimer) clearTimeout(this.suggestionTimer);
    this.unsubscribeMessageLitener();
    this.unsubscribeMarkAsReadListener();
    document.removeEventListener("click", this.handleClickOutsideSearch);
  },
  watch: {
    menuItems: function () {
      this.terms ? this.addFix() : this.removeFix();
      if (!this.menuItems.length) this.searchResultEmpty = true;
      else this.searchResultEmpty = false;
    },
    $route: function (route) {
      this.currentRouteName = route.name;
      this.setSearchFieldPlaceholder();
    },
    refreshGroup() {
      this.$forceUpdate();
      // this.getCart();
    },
    '$i18n.locale'(locale) {
      this.direction = locale === 'en' ? 'ltr' : 'rtl'
      this.$forceUpdate();
    },
    cartProducts: {
      handler() {
        this.syncSuggestionCartState();
      },
      deep: true,
    },
    cartCount() {
      this.syncSuggestionCartState();
    },
  },
};
</script>

<style lang="scss" scoped>
.header-wrapper {
  width: var(--standard-width) !important;
  margin: 0 auto;

  @media screen and (max-width: 1300px) {
    padding-left: 1.5em !important;
    padding-right: 1.5em !important;
  }

  @media screen and (max-width: 420px) {
    padding-left: 1em !important;
    padding-right: 1em !important;
  }

}

.left-section {
  display: flex;
  gap: 2.5em;
  align-items: center;
}

.before-search {
  display: flex;
  align-items: center;
  margin-right: 12px;

  .shipping-trigger {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    color: #ffffff;
    font-weight: 600;

    .loc-icon {
      width: 16px;
      height: 16px;
      display: inline-block;
      color: #6ab654;
      background-color: currentColor;
      -webkit-mask-image: url('~@/assets/images/shipping-images/location.svg.svg');
      mask-image: url('~@/assets/images/shipping-images/location.svg.svg');
      -webkit-mask-repeat: no-repeat;
      -webkit-mask-position: center;
      -webkit-mask-size: contain;
      mask-repeat: no-repeat;
      mask-position: center;
      mask-size: contain;
    }

    .label {
      color: #ffffff;
    }

    .chev {
      width: 12px;
      height: 12px;
      display: inline-block;
      color: #6ab654;
      background-color: currentColor;
      margin-top: 8px;
      -webkit-mask-image: url('~@/assets/images/pharmacy/chevron_backward.svg');
      mask-image: url('~@/assets/images/pharmacy/chevron_backward.svg');
      -webkit-mask-repeat: no-repeat;
      -webkit-mask-position: center;
      -webkit-mask-size: contain;
      mask-repeat: no-repeat;
      mask-position: center;
      mask-size: contain;
      transform: rotate(-90deg);
    }
  }
}

.middle-section {
  width: 320px;
  position: relative;
  top: .5rem;
  left: 0;

  @media screen and (max-width:915px) {
    width: 100%;
  }

  @media screen and (max-width:1205px) {
    width: 330px;
  }

  .search-field-wrapper {
    width: 100%;
    height: 56px;
    padding: 0 1em;
    background: #1C1C27;
    border-radius: 8px;
    display: flex;
    gap: .5em;
    align-items: center;
    border: 2px solid red($color: #000000);

    @media screen and (max-width:415px) {
      height: 44px;
    }

    .field {
      width: 100%;
      height: 100%;

      input {
        width: 100%;
        height: 100%;
        border: none;
        outline: none;
        background: transparent;
        color: white;
      }
    }
  }

  .suggestions-wrapper {
    width: 520px;
    max-width: calc(100vw - 2rem);
    max-height: 420px;
    overflow-y: auto;
    background-color: white;
    color: black;
    padding: 1rem;
    position: absolute;
    top: calc(56px);
    left: 0;
    border-radius: 6px;
    box-shadow: 0px 4px 15px rgba(0, 0, 0, 0.2);
    z-index: 100;

    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-thumb {
      background: #6AB654;
      border-radius: 10px;
    }
    &::-webkit-scrollbar-track {
      background: #f1f1f1;
    }

    .results-wrapper.suggestions-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }

    .suggestion-card {
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 0.75rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      // min-height: 200px;
    }

    .suggestion-image {
      width: 100%;
      height: 90px;
      display: flex;
      justify-content: center;
      align-items: center;

      img {
        width: 70%;
        max-height: 100%;
        object-fit: contain;
      }
    }

    .suggestion-title {
      width: 100%;
      // min-height: 42px;
      text-align: center;

      span {
        font-size: 12px;
        line-height: 1.3;
        color: #1e445c;
        text-transform: uppercase;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .suggestion-bottom {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 1rem;
    }

    .suggestion-price {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      direction: ltr !important;

      img {
        width: 15px;
        height: 16px;
      }

      span {
        font-size: 14px;
        font-weight: 600;
        color: #1e445c;
      }
    }

    .cart-section {
      // width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;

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
            suggestion-loader-1 0.8s infinite linear alternate,
            suggestion-loader-2 1.6s infinite linear;
        }
      }

      .add {
        color: white;
        background: #C4C4C4;
        border-radius: 17px;
        border: none;
        outline: none;
        font-size: 14px;
        width: 35px;
        height: 34px;

        img {
          width: 15px;
          height: 15px;
        }

        &.green {
          background: #6AB654;
        }
      }

      .add-button img {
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

        & > * {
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

@keyframes suggestion-loader-1 {
  0% {
    clip-path: polygon(50% 50%, 0 0, 50% 0%, 50% 0%, 50% 0%, 50% 0%, 50% 0%);
  }
  50% {
    clip-path: polygon(50% 50%, 0 0, 50% 0%, 100% 0%, 100% 100%, 50% 100%, 0% 100%);
  }
  100% {
    clip-path: polygon(50% 50%, 50% 100%, 50% 100%, 50% 100%, 50% 100%, 50% 100%, 0% 100%);
  }
}

@keyframes suggestion-loader-2 {
  0% {
    transform: scaleY(1) rotate(0deg);
  }
  49.99% {
    transform: scaleY(1) rotate(135deg);
  }
  50% {
    transform: scaleY(-1) rotate(0deg);
  }
  100% {
    transform: scaleY(-1) rotate(-135deg);
  }
}
}

.right-section {
  @media screen and (max-width:915px) {
    width: 100%;
  }

  @media screen and (max-width:915px) {
    width: 100%;
  }

  .menu-wrapper {
    display: flex;
    gap: 1em;

    @media screen and (max-width:915px) {
      justify-content: space-between;
      width: 100%;
    }

    .particular-menu {
      display: flex;
      flex-direction: column;
      align-items: center;
      // cursor: pointer;
      position: relative;

      /* gap: .2em; */
      .menu-text {
        color: white;
        font-size: 12px;
        font-weight: 400;
        cursor: pointer;

        @media screen and (max-width:415px) {
          font-size: 10px;
        }

        @media screen and (max-width:380px) {
          font-size: 9px;
        }
      }

      .sub-menu-section {
        width: 203px;
        height: 118px;
        background: white;
        box-shadow: 0px 12px 17px 0px #0F0F0F80;
        border-radius: 17px;
        padding-inline: .5em;
        padding-block: .5em;
        position: absolute;
        top: 5em;
        left: -15px;

        .profile {
          color: #6AB654;
          font-size: 16px;
          font-weight: 400;
          background-color: #F9F9F9;
          border: none;
          border-radius: 10px;
          width: 183px;
          height: 43px;
          padding: 10px;
          cursor: pointer;
        }

        .logout {
          color: #FF6B6B;
          font-size: 16px;
          font-weight: 400;
          background-color: #F9F9F9;
          border: none;
          border-radius: 10px;
          width: 183px;
          height: 43px;
          padding: 10px;
          cursor: pointer;


        }

      }
    }
  }
}
</style>
