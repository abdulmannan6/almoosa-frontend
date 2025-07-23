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

    <div class="middle-section">
      <div class="search-field-wrapper">
        <div class="icon">
          <img src="../../assets/images/header/white-search.svg" />
        </div>
        <div class="field">
          <input type="search" v-model="search" :placeholder="$t(searchFieldPlaceholder)" class="w300"
            @input="handleSearchChange($event)">
        </div>
      </div>

    </div>
    <div class="right-section">
      <div class="menu-wrapper w200">
        <template>
          <div class="particular-menu" @click="goToTicketLiting()">
            <div class="menu-icon">
              <span v-if="supportUnreadCount > 0 && hasToken && (firstUnreadCountLoaded || !unreadCountLoading)"
                class="notify"> {{ supportUnreadCount > 99 ? '99+' : supportUnreadCount }}</span>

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
            <span v-if="cartCount">{{ cartCount }}</span>
            <img src="../../assets/images/header/white-cart.svg" alt="">
          </div>
          <div class="menu-text">
            {{ $t('cart') }}
          </div>
        </div>
        <div class="particular-menu" @click="goToOrders()">
          <div class="menu-icon">
            <span v-if="orderChatUnreadCount.total > 0" class="notify"> {{ orderChatUnreadCount.total > 99 ? '99+' :
              orderChatUnreadCount.total
            }}</span>
            <img src="../../assets/images/orders-icon.svg" alt="">
          </div>
          <div class="menu-text">
            {{ $t('orders') }}
          </div>
        </div>
        <!-- <div class="particular-menu" @click="goToTicketLiting()">
            <div class="menu-icon">
              <span v-if="supportUnreadCount > 0 && hasToken && (firstUnreadCountLoaded || !unreadCountLoading)"
                class="notify"> {{ supportUnreadCount > 99 ? '99+' : supportUnreadCount }}</span>

              <img src="../../assets/images/header/support.svg" alt="">
            </div>
            <div class="menu-text">
              {{ $t('support') }}
            </div>
          </div> -->
        <div class="particular-menu" @click="goToMyAccount()" ref="myAccount">
          <div class="menu-icon">
            <img src="../../assets/images/header/white-user.svg" alt="">
          </div>
          <div class="menu-text">
            {{ $t('myAccount') }}
          </div>
          <!-- <div class="sub-menu-section" v-if="showMyAccountDialog" @click.stop>
            <h2 class="profile" @click="goToMyAccount()">{{ $t('my-profile') }}</h2>
            <h2 class="logout" @click="logout()">{{ $t('header.logOut') }}</h2>
          </div> -->
        </div>
      </div>
    </div>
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
import { EPharmacyService, userService } from "../../services";
import Notifications from "../notifications";
import ChangePasswordModal from "../../pages/change-password-modal.vue";
export default {
  name: "Search",
  data() {
    return {
      orderChatUnreadCountLoading: false,
      unreadCountLoading: true, // true for first load
      unreadCountRequestInProgress: false,
      firstUnreadCountLoaded: false, // NEW FLAG
      // unreadCountLoading: true,
      unreadInterval: null,
      //  supportUnreadCount,
      terms: "",
      searchOpen: false,
      searchResult: false,
      searchResultEmpty: false,
      close_sidebar_var: false,
      clicked: false,
      mobile_toggle: false,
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
      searchTimeout: null,
      search: ''
    };
  },
  components: {
    Notifications,
    ChangePasswordModal,
  },
  computed: {
    ...mapGetters("pharmacy", ['cartCount', 'supportUnreadCount', 'orderChatUnreadCount']),
    isAuthenticatedUser() {
      return userService.isAuthenticatedUser();
    },
    hasToken() {
      return !!userService.getToken();
    }
  },
  methods: {
    //  for support notification
    ...mapActions("pharmacy", ["setSupportUnreadCount", 'setOrderChatUnreadCount']),



    fetchSupportUnreadCount() {
      if (this.unreadCountRequestInProgress) return;
      this.unreadCountLoading = !this.firstUnreadCountLoaded; // Only true for first load
      this.unreadCountRequestInProgress = true;
      const token = userService.getToken();
      if (token) {
        userService.getUnreadMessage('')
          .then((response) => {
            let count = response.data.data.unreadCount;
            count = parseInt(count, 10) || 0;
            this.setSupportUnreadCount(count);
            this.firstUnreadCountLoaded = true;
            this.unreadCountRequestInProgress = false; // Mark as loaded after first response
          })
          .catch(() => {
            this.setSupportUnreadCount(0);
            this.firstUnreadCountLoaded = true;
            this.unreadCountRequestInProgress = false; // Mark as loaded after first response
          })
          .finally(() => {
            this.unreadCountLoading = false;
            this.unreadCountRequestInProgress = false;
          });
      } else {
        this.setSupportUnreadCount(0);
        this.unreadCountLoading = false;
        this.unreadCountRequestInProgress = false;
        this.firstUnreadCountLoaded = true;
      }
    },
    getOrderChatUnreadCount() {
      if (this.orderChatUnreadCountLoading) return;
      this.orderChatUnreadCountLoading = true;
      EPharmacyService.getOrderChatUnreadCount().then((resp) => {
        this.orderChatUnreadCountLoading = false;
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          const unreadCount = {
            ...data.unreadCounts,
            total: data.unreadCounts.rejected + data.unreadCounts.pre_order
          }
          this.setOrderChatUnreadCount(unreadCount);
        }
      }).catch(() => this.orderChatUnreadCountLoading = false)
    },
    ...mapActions("pharmacy", ['setCart', 'clearCart', 'addCartProduct', 'clearCartProducts']),
    ...mapActions("user", ["removeUserInfo", "setUserInfo", "updateUserInfo"]),
    async checkUserLanguage() {
      if (this.getUserInfo.app_language != this.currentAppLang) {
        await userService.changeLanguage(this.currentAppLang);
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
    handleSearchChange(event) {
      if (this.searchTimeout) clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => {
        const paths = ['/pharmacy/brands-listing', '/pharmacy/symptoms-listing', '/pharmacy/categories-listing'];
        const search = event.target.value;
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
        this.$router.push({ name: routeNameToNavigate, query: { search } });
      }, 1000);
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
      EPharmacyService.getCart().then((resp) => {
        const { status, data = {} } = resp.data;
        if (status) {
          const { items: products = [] } = data;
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
      console.log(layout, 'layout')
      console.log(this.$i18n.locale, 'locale in the layout')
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
      await this.changeLanguage(currentAppLang);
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
  },
  mounted() {
    if (userService.isAuthenticatedUser()) {
      this.fetchSupportUnreadCount();
      this.getOrderChatUnreadCount();
      this.unreadInterval = setInterval(() => {
        this.fetchSupportUnreadCount();
        this.getOrderChatUnreadCount();
      }, 15000);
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
    // Clear the interval when component is destroyed
    if (this.unreadInterval) {
      clearInterval(this.unreadInterval);
    }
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

.middle-section {
  @media screen and (max-width:915px) {
    width: 100%;
  }

  .search-field-wrapper {
    width: 620px;
    height: 56px;
    padding: 0 1em;
    background: #1C1C27;
    border-radius: 8px;
    display: flex;
    gap: .5em;
    align-items: center;

    @media screen and (max-width:1205px) {
      width: 330px;
    }

    @media screen and (max-width:915px) {
      width: 100%;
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
      }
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
