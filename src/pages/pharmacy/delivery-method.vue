<template>
  <div class="delivery-method-main">
    <div class="cart-section">
      <div class="cart-left" v-if="productStatus !== 'pre-order'">
        <div class="delivery-method-section">
          <div class="option-category">
            <div class="heading">
              <span>{{ $t("choose-your-preffered-option") }}</span>
            </div>
            <div class="options-wrapper w200">
              <div class="particular-option" :class="{ active: deliveryType === 'pickup' }"
                @click="onDeliveryTypeChange('pickup')">
                <div class="radio-field">
                  <input type="radio" name="delivery-type" :checked="deliveryType === 'pickup'" />
                </div>
                <div class="option-title">
                  <span>{{ $t("pickup") }}</span>
                </div>
              </div>
              <div class="particular-option" :class="{ active: deliveryType === 'home_delivery' }"
                @click="onDeliveryTypeChange('home_delivery')">
                <div class="radio-field">
                  <input type="radio" name="delivery-type" :checked="deliveryType === 'home_delivery'" />
                </div>
                <div class="option-title">
                  <span>{{ $t("home-delivery") }}</span>
                </div>
              </div>
            </div>
            <div class="side-info pickup" v-if="deliveryType === 'pickup'">
              <div class="info-icon">
                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
              </div>
              <div class="description w200" v-html="getLangSpecifiedString(
                pickupAddress.VALUE_EN,
                pickupAddress.VALUE_AR
              )
                "></div>
            </div>
            <div class="side-info home-delivery" v-if="deliveryType === 'home_delivery'">
              <div class="info-icon">
                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
              </div>
              <div class="description w200">
                <span>{{ $t("if-total-amount-gte-to") }}</span>
                <span class="amount w500">{{ $t("SAR") }} {{ freeDeliveryAmount }}</span>
                <span>{{ $t("then-shopping-is-free") }}</span>
              </div>
            </div>
          </div>
          <div class="option-category">
            <div class="heading">
              <span>{{ $t("select-option") }}</span>
            </div>
            <div class="options-wrapper w200">
              <div class="particular-option" v-for="option of subDeliveryTypes" :class="{
                active: subDeliveryType === option.value,
                disabled:
                  fastModes.includes(option.title) &&
                  ((option.title === 'pickup-now' && !isPickupNowAllowed()) ||
                    (option.title === 'fast-delivery' &&
                      !isFastDeliveryAllowed())),
              }" @click="onSubDeliveryTypeChange(option)">
                <div class="radio-field">
                  <input type="radio" :checked="subDeliveryType === option.value" />
                </div>
                <div class="option-title">
                  <span>{{ $t(option.title) }}</span>
                </div>
              </div>
            </div>

            <div class="side-info pickup" v-if="
              deliveryType === 'home_delivery' &&
              subDeliveryType === 'fast_delivery'
            ">
              <div class="info-icon">
                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
              </div>
              <div class="description w200">
                <span v-html="getLangSpecifiedString(
                  fastDeliveryCharges.VALUE_EN,
                  fastDeliveryCharges.VALUE_AR
                )
                  "></span>
                <span class="amount w500">{{ $t("SAR") }} {{ fastDeliveryCharges.VALUE_NUMERIC }}</span>
                <span>{{ $t("will be apply") }}</span>
              </div>
            </div>
          </div>
          <div class="pickup-time-section" v-if="
            subDeliveryType !== 'fast_delivery' &&
            subDeliveryType !== 'pickup_now'
          ">
            <div class="heading">
              <span v-if="
                deliveryType === 'home_delivery' &&
                subDeliveryType === 'normal_delivery'
              ">{{ $t("select-delivery-time") }}</span>
              <span v-else>{{ $t("select-pickup-time") }}</span>
            </div>
            <!-- <div class="input-field">
              <label for="">{{ $t("date") }}</label>
              <div class="field-part">
                <input type="date" @change="handleDateChange($event)" />
              </div>
            </div> -->
            <div class="input-field" v-if="pharmacySchedule.length">
              <label for="">{{ $t("date") }}</label>
              <DatePicker :placeholder="$t('date')" v-model="selectedDate" :lang="currentAppLang"
                :disabled-date="disableClosedDays" @change="handleDateChange($event)" />
            </div>
            <!-- <div class="input-field">
              <label for="">{{ $t("time") }}</label>
              <div class="field-part">
                <input type="time" v-model="order.time" />
              </div>
            </div> -->

            <div class="input-field">
              <label for="">{{ $t("time") }}</label>
              <div class="available-slots" v-if="(slotsToRender || []).length">
                <div class="slot" v-for="slot of slotsToRender || []" @click="onSelectSlot(slot)"
                  :class="{ selected: isSlotSelected(slot) }">
                  {{ to12HourFormat(slot.end) }}
                </div>
              </div>
              <div class="no-slots-found" v-if="this.order.date && !(slotsToRender || []).length">
                {{ $t("noSlotsFound") }}
              </div>
            </div>

            <div class="side-info">
              <div class="info-icon">
                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
              </div>
              <div class="description w200" v-if="subDeliveryType === 'normal_delivery'" v-html="getLangSpecifiedString(
                homeDeliveryDetail.VALUE_EN,
                homeDeliveryDetail.VALUE_AR
              )
                "></div>
              <div class="description w200" v-else-if="subDeliveryType === 'regular_pickup'" v-html="getLangSpecifiedString(
                regularPickupDetail.VALUE_EN,
                regularPickupDetail.VALUE_AR
              )
                "></div>
            </div>
          </div>
          <div class="side-info" v-if="subDeliveryType === 'pickup_now'">
            <div class="info-icon">
              <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
            </div>
            <div class="description w200" v-html="getLangSpecifiedString(
              pickupNowDetail.VALUE_EN,
              pickupNowDetail.VALUE_AR
            )
              "></div>
          </div>
          <!-- <div class="side-info" v-else-if="subDeliveryType === 'fast_delivery'
          ">
            <div class="info-icon">
              <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
            </div>
            <div class="description w200" v-html="getLangSpecifiedString(
              fastDeliveryDetail.VALUE_EN,
              fastDeliveryDetail.VALUE_AR
            )">
            </div>
          </div> -->
        </div>
      </div>

      <div class="cart-right" :class="productStatus">
        <div class="delivery-address-section" v-if="deliveryType === 'home_delivery'">
          <div class="delivery-address-header">
            <div class="heading">
              <span>{{ $t("address") }}</span>
            </div>
            <div class="change-address w200" @click="goToChangeAddress()">
              <div class="icon">
                <img src="../../assets/images/pharmacy/green-pencil.svg" alt="" />
              </div>
              <span class="change-text" v-if="currentDeliveryAddress">{{
                $t("change")
              }}</span>
              <span class="change-text" v-else>{{ $t("add") }}</span>
            </div>
          </div>

          <div class="address-detail" v-if="currentDeliveryAddress">
            <div class="region-name">
              <span>{{ currentDeliveryAddress.ADDRESS_NAME }}</span>
            </div>
            <div class="street-address w200">
              {{ currentDeliveryAddress.ADDRESS }}
            </div>
          </div>
        </div>

        <div class="payment-method-section" v-if="showPaymentMethodSection">
          <div class="heading">
            <span>{{ $t("select-payment-method") }}</span>
          </div>
          <div class="methods-wrapper">
            <div class="particular-method" v-for="(paymentMethod, index) of paymentMethods" :key="index"
              @click="onChangePaymentMethod(paymentMethod.value)"
              :class="{ active: paymentMethod.value === order.payment_method }">
              <div class="radio-field">
                <input type="radio" :checked="order.payment_method === paymentMethod.value" />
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

        <!-- this is the payement summery from the add to cart section  -->
        <div class="payment-summary">
          <div class="heading">
            <span>{{ $t("Order Summary") }}</span>
          </div>

          <div class="summary-items w200">
            <div class="particular-summary-item" v-for="summary of summaryItems">
              <div class="item-name">
                <span>{{ $t(summary.title, { percentage: vatTax }) }}</span>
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
                <span>{{ $t("SAR") }}
                  {{
                    formatProductPrice(this.paymentSummary.totalAmount.amount)
                  }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="conditions-section" v-if="productStatus !== 'pre-order'">
          <div class="checkbox-field">
            <input type="checkbox" :checked="acceptPolicy" @change="onChangeAcceptPolicy($event)" />
          </div>
          <div class="text-part w200">
            <span>{{
              $t("I acknowledge that I have reviewed and accept the")
            }}</span>
            <span class="return-policy">
              {{ $t("return-policy") }}
            </span>
          </div>
        </div>
        <div class="delivery-method-btn">
          <button @click="handleCheckout()" class="w500">
            {{ $t("checkout") }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { EPharmacyService, userService } from "../../services";
import { mapGetters, mapActions } from "vuex";
import DatePicker from "vue2-datepicker";
import "vue2-datepicker/index.css";
import "vue2-datepicker/locale/ar";
import "vue2-datepicker/locale/en";
export default {
  name: "delivery-method",
  components: {
    DatePicker,
  },
  data() {
    return {
      homeDeliveryDetail: {
        VALUE_AR: "",
        VALUE_EN: "",
      },
      regularPickupDetail: {
        VALUE_AR: "",
        VALUE_EN: "",
      },
      pickupNowDetail: {
        VALUE_AR: "",
        VALUE_EN: "",
      },
      fastDeliveryDetail: {
        VALUE_AR: "",
        VALUE_EN: "",
      },
      selectedDate: "",
      pickupAddress: {
        VALUE_AR: "",
        VALUE_EN: "",
      },
      fastDeliveryCharges: {
        VALUE_AR: "",
        VALUE_EN: "",
      },
      orderTimeSettings: {},
      pharmacySchedule: [],
      deliverySettings: {
        baseCost: 0,
        radius: 0,
        costIncrementByRadius: 0,
        baseDistance: 0,
        maxAreaOfDelivery: 0,
        shippingCharges: 0,
        fastShippingCharges: 0,
      },
      products: [],
      acceptPolicy: false,
      pharmacyAddress: {
        lat: 0,
        lng: 0,
      },
      myDistanceFromPharmacy: 0,
      order: {
        prescriptions: [],
        coupon: null,
        wallet_amount: 0,
        time: null,
        date: null,
        address_id: null,
        payment_method: "hyperpay",
      },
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
        deliveryCharges: {
          amount: 0,
        },
        fastDeliveryCharges: {
          amount: 0,
        },
        payingByWallet: {
          amount: 0,
        },
        remainingAmount: {
          amount: 0,
        },
        totalAmount: {
          amount: 0,
        },
      },
      vatTax: 0,
      currentDeliveryAddress: null,
      freeDeliveryAmount: 0,
      productStatus: "",
      availableSlots: [],
      slotsToRender: [],
      userWalletAmount: 0,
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
      deliveryType: "pickup",
      subDeliveryType: "regular_pickup",
      fastModes: ["pickup-now", "fast-delivery"],
      pickupSubOptions: [
        { title: "regular-pickup", value: "regular_pickup" },
        { title: "pickup-now", value: "pickup_now" },
      ],
      homeDeliverySubOptions: [
        { title: "normal-delivery", value: "normal_delivery" },
        { title: "fast-delivery", value: "fast_delivery" },
      ],
    };
  },
  methods: {
    ...mapActions("pharmacy", [
      "setCart",
      "clearCart",
      "setOrderData",
      "clearCartProducts",
      "removeOrderData",
    ]),
    placeOrder() {
      this.navigateTo("Order Placed");
    },
    onSelectSlot(slot) {
      this.order.time = slot.end;
    },
    isSlotSelected(slot) {
      return slot.end === this.order.time;
    },
    formatToYMD(dateStr) {
      const date = new Date(dateStr);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0"); // getMonth is 0-based
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    },
    handleDateChange(date) {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, "0"); // Month is 0-based
      const dd = String(date.getDate()).padStart(2, "0");
      this.order.date = `${yyyy}-${mm}-${dd}`;
      this.getAvailableSlots();
    },
    getUserWalletAmount() {
      userService.getUserWalletAmount().then((resp) => {
        const { status, data = {} } = resp.data;
        if (status) {
          this.userWalletAmount = data.wallet_balance || 0;
        }
      });
    },
    onChangePaymentMethod(paymentMethod) {
      this.order.payment_method = paymentMethod;
    },
    isPickupNowAllowed() {
      if (
        !this.pharmacySchedule.length ||
        !Object.keys(this.orderTimeSettings).length
      )
        return false;
      const now = new Date();
      const dayIndex = now.getDay();
      const day = this.pharmacySchedule[dayIndex];
      const openingTimeStr = day.OPENING_TIME;
      const closingTimeStr = day.CLOSING_TIME;
      if (day.IS_CLOSE) {
        return false;
      } else {
        const minTime = this.orderTimeSettings.pickupNowMinTime.value;
        const minTimeUnit = this.orderTimeSettings.pickupNowMinTime.unit;
        const timeToAddMs =
          minTime * (minTimeUnit === "hours" ? 60 : 1) * 60 * 1000;
        const futureTime = new Date(now.getTime() + timeToAddMs);
        const [openHour, openMin] = openingTimeStr.split(":").map(Number);
        const [closeHour, closeMin] = closingTimeStr.split(":").map(Number);
        const opening = new Date();
        opening.setHours(openHour, openMin, 0, 0);
        const closing = new Date();
        closing.setHours(closeHour, closeMin, 0, 0);
        const isAllowed = futureTime >= opening && futureTime < closing;
        return isAllowed;
      }
    },
    isFastDeliveryAllowed() {
      if(!this.pharmacySchedule.length || !Object.keys(this.orderTimeSettings).length) return false;
      const now = new Date();
      const dayIndex = now.getDay();
      const day = this.pharmacySchedule[dayIndex];
      const openingTimeStr = day.OPENING_TIME;
      const closingTimeStr = day.CLOSING_TIME;
      let isTodayClose = this.pharmacySchedule.length ? day.IS_CLOSE : false;
      if (isTodayClose) {
        return false;
      } else {
        const minTime = this.orderTimeSettings.fastDeliveryMinTime.value;
        const minTimeUnit = this.orderTimeSettings.fastDeliveryMinTime.unit;
        const timeToAddMs =
          minTime * (minTimeUnit === "hours" ? 60 : 1) * 60 * 1000;
        const futureTime = new Date(now.getTime() + timeToAddMs);
        const [openHour, openMin] = openingTimeStr.split(":").map(Number);
        const [closeHour, closeMin] = closingTimeStr.split(":").map(Number);
        const opening = new Date();
        opening.setHours(openHour, openMin, 0, 0);
        const closing = new Date();
        closing.setHours(closeHour, closeMin, 0, 0);
        const isAllowed = futureTime >= opening && futureTime < closing;
        return isAllowed;
      }
    },
    onDeliveryTypeChange(deliveryType) {
      this.deliveryType = deliveryType;
      this.subDeliveryType =
        deliveryType === "pickup" ? "regular_pickup" : "normal_delivery";
      this.order.time = "";
      this.selectedDate = '';
      this.order.date = "";
      this.getAvailableSlots();
    },
    onSubDeliveryTypeChange(subDeliveryType) {
      const { title } = subDeliveryType;
      if (
        this.fastModes.includes(title) &&
        ((title === "pickup-now" && !this.isPickupNowAllowed()) ||
          (title === "fast-delivery" && !this.isFastDeliveryAllowed()))
      ) {
        return;
      }
      this.subDeliveryType = subDeliveryType.value;
      this.order.time = "";
      this.order.date = "";
      this.selectedDate = '';
      this.getAvailableSlots();
    },
    disableClosedDays(date) {
      const allowedDates = Object.keys(this.availableSlots);
      const formatted = date.toDateString();
      return !allowedDates.includes(formatted);
    },
    goToChangeAddress() {
      const query = {
        tab: "addresses",
        addressPicker: true,
        deliveryType: this.deliveryType,
        subDeliveryType: this.subDeliveryType,
        time: this.order.time,
        date: this.order.date,
        payment_method: this.payment_method,
      };
      this.$router.push({ name: "My Account", query });
    },
    onChangeAcceptPolicy(event) {
      this.acceptPolicy = event.target.checked;
    },
    getMyDistanceFromPharmacy() {
      const body = {
        destinationLat: this.currentDeliveryAddress.LATITUDE,
        destinationLong: this.currentDeliveryAddress.LONGITUDE,
        // destinationLat: 24.1036834,
        // destinationLong: 48.9167805,
        originLat: this.pharmacyAddress.lat,
        originLong: this.pharmacyAddress.lng,
      };
      EPharmacyService.getMyDistanceFromPharmacy(body).then((resp) => {
        const { status, data = {} } = resp.data || {};
        if (status) {
          this.myDistanceFromPharmacy = data.distance.value / 1000;
        }
      });
    },
    getCmsSettings() {
      EPharmacyService.getCmsSettings().then((resp) => {
        const { status } = resp.data;
        if (status) {
          const { items } = resp.data.data;
          let vat;
          let freeDelivery;
          let homeDelivery;
          let pickupAddress;
          let fastDeliveryCharges;
          let fastDeliveryAmount;
          let pharmacyLatitude;
          let pharmacyLongitude;
          let regularPickup;
          let pickupNow;
          let fastDelivery;

          const orderTimingSettingKeys = [
            "normalDeliveryMinTime",
            "regularPickupMaxTime",
            "pickupNowMinTime",
            "regularPickupGapBetweenSlots",
            "normalDeliveryMaxTime",
            "normalDeliveryGapBetweenSlots",
            "fastDeliveryMinTime",
            "regularPickupMinTime",
          ];

          items.forEach((setting) => {
            if (orderTimingSettingKeys.includes(setting.SETTING_KEY)) {
              this.orderTimeSettings[setting.SETTING_KEY] = {
                value: setting.VALUE_NUMERIC,
                unit: setting.VALUE_EN,
              };
            }
            switch (setting.SETTING_KEY) {
              case "Value Added Tax.(VAT)":
                vat = setting;
                break;
              case "Minimum Range for free Delivery":
                freeDelivery = setting;
                break;
              case "Normal Delivery":
                homeDelivery = setting;
                break;
              case "Regular Pickup":
                regularPickup = setting;
                break;
              case "Pickup now":
                pickupNow = setting;
                break;
              // case "Fast Delivery":
              //   fastDelivery = setting;
              //   break;
              case "Pick Up Address":
                pickupAddress = setting;
                break;
              case "Fast Delivery":
                fastDeliveryCharges = setting;
                break;
              case "Fast Shipping Charges":
                fastDeliveryAmount = setting;
                this.deliverySettings.fastShippingCharges =
                  setting.VALUE_NUMERIC;
                break;
              case "Pharmacy Latitude":
                pharmacyLatitude = setting;
                break;
              case "Pharmacy Longitude":
                pharmacyLongitude = setting;
                break;
              case "Base Cost":
                this.deliverySettings.baseCost = setting.VALUE_NUMERIC;
                break;
              case "Cost Increment By Radius":
                this.deliverySettings.costIncrementByRadius =
                  setting.VALUE_NUMERIC;
                break;
              case "Base Distance":
                this.deliverySettings.baseDistance = setting.VALUE_NUMERIC;
                break;
              case "Max Area of Delivery (Km)":
                this.deliverySettings.maxAreaOfDelivery = setting.VALUE_NUMERIC;
                break;
              case "Radius":
                this.deliverySettings.radius = setting.VALUE_NUMERIC;
                break;
              case "Shipping Charges":
                this.deliverySettings.shippingCharges = setting.VALUE_NUMERIC;
                break;
            }
          });

          if (pharmacyLatitude && pharmacyLongitude) {
            this.pharmacyAddress.lat = pharmacyLatitude.VALUE_NUMERIC || 0;
            this.pharmacyAddress.lng = pharmacyLongitude.VALUE_NUMERIC || 0;
            if (this.currentDeliveryAddress) this.getMyDistanceFromPharmacy();
          }
          this.vatTax = vat.VALUE_NUMERIC ? vat.VALUE_NUMERIC : 0;
          this.freeDeliveryAmount = freeDelivery.VALUE_NUMERIC;
          this.homeDeliveryDetail = homeDelivery || this.homeDeliveryDetail;
          this.regularPickupDetail = regularPickup || this.regularPickupDetail;
          this.pickupNowDetail = pickupNow || this.pickupNowDetail;
          this.fastDeliveryDetail = fastDelivery || this.fastDeliveryDetail;
          this.pickupAddress = pickupAddress || this.pickupAddress;
          this.fastDeliveryCharges = {
            ...fastDeliveryCharges,
            VALUE_NUMERIC: fastDeliveryAmount.VALUE_NUMERIC,
          };
        }

        this.getAvailableSlots();
      });
    },
    showModal() {
      this.successIconModal(
        this.$t("yourCartIsEmpty"),
        this.$t("pleaseAddItemsToCartToProceed"),
        "m-payment-failure"
      ).then(() => {
        this.navigateTo("Pharmacy Dashboard");
      });
    },
    getCart() {
      EPharmacyService.getCart().then((resp) => {
        const status = resp.data.status;
        if (status) {
          let products = resp.data.data.items;
          if (!products.length) {
            this.showModal();
            this.clearCart();
            this.clearCartProducts();
          }
          products = products.map((product) => {
            if (product.OFFER_ID) {
              product.PRODUCT_QUANTITY =
                product.CART_QUANTITY *
                product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
            } else {
              product.PRODUCT_QUANTITY = product.CART_QUANTITY;
            }
            product.STOCK_QUANTITY -= product.PRODUCT_QUANTITY;
            if (product.OFFER_ID) {
              // if(product.OFFER_TYPE !== 'VALUE_BASED_DISCOUNT'){
              const FREE_PRODUCT_CART_QUANTITY =
                (product.PRODUCT_QUANTITY /
                  product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) *
                product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY;
              product.FREE_PRODUCT_STOCK_QUANTITY -= FREE_PRODUCT_CART_QUANTITY;
              // }
            }

            return product;
          });

          this.products = products;
        }
      });
    },
    isUserPayingByWallet() {
      return this.order.paymentSubType === 'full' || this.order.paymentSubType === 'partial';
    },
    createOrder() {
      const body = {
        ...this.order,
        delivery_method: this.deliveryType,
        order_mode: this.subDeliveryType,
        total_distance: this.myDistanceFromPharmacy,
      };
      if (
        this.order.customWalletAmount &&
        this.order.payment_method === "wallet"
      ) {
        body.wallet_amount = this.order.wallet_amount;
      }
      if (body.couponDetail) {
        body["coupon_code"] = body.couponDetail.COUPON_CODE;
        delete body.couponDetail;
      }
      if (
        body.order_mode === "fast_delivery" ||
        body.order_mode === "pickup_now"
      ) {
        delete body.time;
        delete body.date;
      } else {
        body.time += `:00`;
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
          this.clearCart();
          this.clearCartProducts();
          this.removeOrderData();
          if (checkout_url) {
            const query = {
              deliveryType: this.deliveryType,
              subDeliveryType: this.subDeliveryType,
              time: this.order.time,
              date: this.order.date,
              payment_method: this.payment_method,
              wallet_amount: this.order.customWalletAmount,
              paymentSubType: this.order.paymentSubType,
            };
            this.$router.push({ name: "Delivery Method", query });
            window.location.href = checkout_url;
          } else {
            this.$router.push({ name: "Pharmacy Payment Success" });
          }
        }
      });
    },
    isAnyProductOutOfStock() {
      return this.cartProducts.some(
        (p) => p.PRODUCT_IS_NO_STOCK || p.IS_NO_STOCK
      );
    },
    isEligibleForFreeDelivery() {
      return (
        this.freeDeliveryAmount <= this.paymentSummary.totalAmount.amount &&
        this.myDistanceFromPharmacy <= this.deliverySettings.baseDistance
      );
    },
    isProductOfferExpired(product) {
      return product.OFFER_TYPE && product.OFFER_IS_ACTIVE == -1;
    },
    isAnyProductOfferExpired() {
      return this.cartProducts.some((i) => this.isProductOfferExpired(i));
    },
    isAnyProductQuantityExceedsStock() {
      let defectedProduct = null;
      this.cartProducts.forEach((product) => {
        const { STOCK_QUANTITY } = product;
        if (STOCK_QUANTITY < 0) defectedProduct = product;
      });

      if (defectedProduct) {
        const {
          STOCK_QUANTITY,
          PRODUCT_QUANTITY,
          VIEWPRODUCT_MEDICINE_NAME,
          VIEWPRODUCT_ARABIC_NAME,
        } = defectedProduct;
        const productName = this.getLangSpecifiedString(
          VIEWPRODUCT_MEDICINE_NAME,
          VIEWPRODUCT_ARABIC_NAME
        );
        const exceededQuantity = Math.abs(STOCK_QUANTITY);
        const stock = PRODUCT_QUANTITY - exceededQuantity;
        this.warningToast(
          this.$t("reduceXQuantityOfProduct", {
            productName,
            stock,
            exceededQuantity,
          })
        );
      }

      return defectedProduct;
    },
    handleCheckout() {
      if (!this.isAnyProductOutOfStock()) {
        if (!this.isAnyProductOfferExpired()) {
          if (!this.isAnyProductQuantityExceedsStock()) {
            if (this.acceptPolicy) {
              if (
                this.isPrescriptionRequired &&
                !this.order.prescriptions.length
              ) {
                this.warningToast(this.$t("prescriptionRequired"));
                this.$router.push({ name: "Add To Cart" });
              } else {
                if (
                  this.subDeliveryType === "normal_delivery" ||
                  this.subDeliveryType === "regular_pickup"
                ) {
                  if (!this.order.time || !this.order.date) {
                    this.warningToast(this.$t("timeAndDateRequired"));
                  } else {
                    if (
                      !this.isDateTimeInFuture(this.order.date, this.order.time)
                    ) {
                      this.warningToast(this.$t("dateAndTimeAreInThePast"));
                    } else if (
                      !this.isDateTimeWithinFiveDays(
                        this.order.date,
                        this.order.time
                      )
                    ) {
                      this.warningToast(
                        this.$t("orderScheduleMustBeInside5Days")
                      );
                    } else if (!this.isWalletDataAvailable()) {
                      return;
                    } else {
                      if (this.deliveryType === "home_delivery") {
                        if (!this.currentDeliveryAddress) {
                          this.warningToast(this.$t("deliveryAddressRequired"));
                        } else {
                          if (this.isMyDistanceMoreThanMaxDistance) {
                            this.warningToast(
                              this.$t("addressMustBeWithinRadius", {
                                radius: this.deliverySettings.maxAreaOfDelivery,
                              })
                            );
                          } else {
                            this.createOrder();
                          }
                        }
                      } else {
                        this.createOrder();
                      }
                    }
                  }
                } else if (this.deliveryType === "home_delivery") {
                  if (!this.currentDeliveryAddress) {
                    this.warningToast(this.$t("deliveryAddressRequired"));
                  } else if (
                    this.subDeliveryType === "fast_delivery" &&
                    !this.isFastDeliveryAllowed()
                  ) {
                    this.warningToast(
                      this.$t("fastDeliveryTimeIsNotAvailable")
                    );
                  } else {
                    this.createOrder();
                  }
                } else if (
                  this.subDeliveryType === "pickup_now" &&
                  !this.isPickupNowAllowed()
                ) {
                  this.warningToast(this.$t("pickupNowTimeIsNotAvailable"));
                } else {
                  this.createOrder();
                }
              }
            } else {
              this.warningToast(this.$t("acceptThePolicyToCheckout"));
            }
          }
        } else {
          this.warningToast(this.$t("plsRemoveExpiredOfferToProceed"));
        }
      } else {
        this.warningToast(this.$t("removeOutOfStockProducts"));
      }
    },
    isWalletDataAvailable() {
      if (this.order.payment_method === "wallet") {
        if (!this.order.wallet_amount) {
          this.warningToast(this.$t("pharmacist.selectWalletAmount"));
          // this.navigateTo('Add To Cart');
          return false;
        } else {
          return true;
        }
      } else {
        return true;
      }
    },
    getPharmacySchedule() {
      EPharmacyService.getPharmacySchedule().then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          this.pharmacySchedule = data.items;
          const weekOrder = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ];
          this.pharmacySchedule.sort((a, b) => {
            return weekOrder.indexOf(a.DAY) - weekOrder.indexOf(b.DAY);
          });
          this.getAvailableSlots();
        }
      });
    },
    isDateTimeWithinFiveDays(dateInput, timeInput) {
      if (!dateInput || !timeInput) return false;

      // Combine date and time into ISO format
      const combinedDateTimeString = `${dateInput}T${timeInput}`;
      const selectedDateTime = new Date(combinedDateTimeString);

      const now = new Date();
      const fiveDaysLater = new Date();
      fiveDaysLater.setDate(now.getDate() + 5);

      return selectedDateTime >= now && selectedDateTime <= fiveDaysLater;
    },
    formatTime(date) {
      const hours = String(date.getHours()).padStart(2, "0");
      const mins = String(date.getMinutes()).padStart(2, "0");
      return `${hours}:${mins}`;
    },
    addMinutes(date, minutes) {
      return new Date(date.getTime() + minutes * 60000);
    },

    parseTimeStringToDate(baseDate, timeStr) {
      const [hour, minute] = timeStr.split(":").map(Number);
      const date = new Date(baseDate);
      date.setHours(hour, minute, 0, 0);
      return date;
    },

    generateSlotsWithinRange(start, end, gapInMinutes, schedule) {
      const result = [];
      let current = new Date(start);

      while (current < end) {
        const dayIndex = current.getDay();
        const config = schedule[dayIndex];
        if (!config || config.IS_CLOSE) {
          current.setDate(current.getDate() + 1);
          current.setHours(0, 0, 0, 0);
          continue;
        }

        const opening = this.parseTimeStringToDate(
          current,
          config.OPENING_TIME
        );
        const closing = this.parseTimeStringToDate(
          current,
          config.CLOSING_TIME
        );

        let slotStart = new Date(
          Math.max(current.getTime(), opening.getTime())
        );
        slotStart.setSeconds(0);
        slotStart.setMilliseconds(0);
        const minutesSinceMidnight =
          slotStart.getHours() * 60 + slotStart.getMinutes();
        const remainder = minutesSinceMidnight % gapInMinutes;
        if (remainder > 0) {
          slotStart = this.addMinutes(slotStart, gapInMinutes - remainder);
        }

        // result.push({
        //   date: slotStart.toDateString(),
        //   end: slotStart.toTimeString().slice(0, 5),
        // })

        while (slotStart < closing && slotStart < end) {
          let slotEnd = slotStart;
          result.push({
            date: slotStart.toDateString(),
            start: slotStart.toTimeString().slice(0, 5),
            end: slotEnd.toTimeString().slice(0, 5),
          });
          slotEnd = this.addMinutes(slotStart, gapInMinutes);
          slotStart = slotEnd;
        }

        current.setDate(current.getDate() + 1);
        current.setHours(0, 0, 0, 0);
      }

      return result;
    },

    generateSlotsByAccumulatedHours(start, totalHours, gapInMinutes, schedule) {
      const result = [];
      let current = new Date(start);
      let remainingMinutes = totalHours * 60 + gapInMinutes;

      while (remainingMinutes > 0) {
        const dayIndex = current.getDay();
        const config = schedule[dayIndex];
        if (!config || config.IS_CLOSE) {
          current.setDate(current.getDate() + 1);
          current.setHours(0, 0, 0, 0);
          continue;
        }

        const opening = this.parseTimeStringToDate(
          current,
          config.OPENING_TIME
        );
        const closing = this.parseTimeStringToDate(
          current,
          config.CLOSING_TIME
        );

        let slotStart = new Date(
          Math.max(current.getTime(), opening.getTime())
        );
        // slotStart.setHours(0);
        slotStart.setSeconds(0);
        slotStart.setMilliseconds(0);
        const minutesSinceMidnight =
          slotStart.getHours() * 60 + slotStart.getMinutes();
        const remainder = minutesSinceMidnight % gapInMinutes;
        if (remainder > 0) {
          slotStart = this.addMinutes(slotStart, gapInMinutes - remainder);
        }

        while (slotStart <= closing && remainingMinutes > 0) {
          let slotEnd = slotStart;
          result.push({
            date: slotStart.toDateString(),
            start: slotStart.toTimeString().slice(0, 5),
            end: slotEnd.toTimeString().slice(0, 5),
          });
          remainingMinutes -= gapInMinutes;
          slotEnd = this.addMinutes(slotStart, gapInMinutes);
          slotStart = slotEnd;
        }

        current.setDate(current.getDate() + 1);
        current.setHours(0, 0, 0, 0);
      }

      return result;
    },

    generateSlotsByValidDays(start, validDaysCount, gapInMinutes, schedule) {
      const result = [];
      let current = new Date(start);
      let daysCovered = 0;

      while (daysCovered < validDaysCount) {
        const dayIndex = current.getDay();
        const config = schedule[dayIndex];
        if (!config || config.IS_CLOSE) {
          current.setDate(current.getDate() + 1);
          current.setHours(0, 0, 0, 0);
          continue;
        }

        const opening = this.parseTimeStringToDate(
          current,
          config.OPENING_TIME
        );
        const closing = this.parseTimeStringToDate(
          current,
          config.CLOSING_TIME
        );

        let slotStart = new Date(
          Math.max(current.getTime(), opening.getTime())
        );
        slotStart.setSeconds(0);
        slotStart.setMilliseconds(0);
        const minutesSinceMidnight =
          slotStart.getHours() * 60 + slotStart.getMinutes();
        const remainder = minutesSinceMidnight % gapInMinutes;
        if (remainder > 0 && remainder !== 30) {
          slotStart = this.addMinutes(slotStart, gapInMinutes - remainder);
        }

        while (slotStart <= closing) {
          let slotEnd = slotStart;
          result.push({
            date: slotStart.toDateString(),
            start: slotStart.toTimeString().slice(0, 5),
            end: slotEnd.toTimeString().slice(0, 5),
          });
          slotEnd = this.addMinutes(slotStart, gapInMinutes);
          slotStart = slotEnd;
        }

        daysCovered++;
        current.setDate(current.getDate() + 1);
        current.setHours(0, 0, 0, 0);
      }

      return result;
    },
    groupSlotsByDate(slots) {
      const grouped = {};

      for (const { date, start, end } of slots) {
        if (!grouped[date]) {
          grouped[date] = { date, slots: [] };
        }
        grouped[date].slots.push({ start, end });
      }

      return grouped;
    },
    getAvailableSlots() {
      let minTime = 0;
      let minTimeUnit = "minutes";
      let maxTime = 0;
      let maxTimeUnit = "minutes";
      let gapBetweenSlots = 30;
      let gapBetweenSlotsUnit = "minutes";

      // if (!this.pharmacySchedule.length) return []

      if (this.subDeliveryType === "normal_delivery") {
        if (this.orderTimeSettings.normalDeliveryMinTime) {
          minTime = this.orderTimeSettings.normalDeliveryMinTime.value;
          minTimeUnit = this.orderTimeSettings.normalDeliveryMinTime.unit;
          maxTime = this.orderTimeSettings.normalDeliveryMaxTime.value;
          maxTimeUnit = this.orderTimeSettings.normalDeliveryMaxTime.unit;
          gapBetweenSlots =
            this.orderTimeSettings.normalDeliveryGapBetweenSlots.value;
          gapBetweenSlotsUnit =
            this.orderTimeSettings.normalDeliveryGapBetweenSlots.unit;
        }
      } else if (this.subDeliveryType === "regular_pickup") {
        if (this.orderTimeSettings.regularPickupMinTime) {
          minTime = this.orderTimeSettings.regularPickupMinTime.value;
          minTimeUnit = this.orderTimeSettings.regularPickupMinTime.unit;
          maxTime = this.orderTimeSettings.regularPickupMaxTime.value;
          maxTimeUnit = this.orderTimeSettings.regularPickupMaxTime.unit;
          gapBetweenSlots =
            this.orderTimeSettings.regularPickupGapBetweenSlots.value;
          gapBetweenSlotsUnit =
            this.orderTimeSettings.regularPickupGapBetweenSlots.unit;
        }
      } else {
        return [];
      }

      gapBetweenSlots *= gapBetweenSlotsUnit === "hours" ? 60 : 1;

      const now = new Date();

      let startTime = new Date(now);
      if (minTimeUnit === "minutes") startTime = this.addMinutes(now, minTime);
      else if (minTimeUnit === "hours")
        startTime = this.addMinutes(now, minTime * 60);
      else if (minTimeUnit === "days")
        startTime.setDate(startTime.getDate() + minTime);

      let results = [];

      if (maxTimeUnit === "minutes") {
        const endTime = this.addMinutes(now, maxTime);
        results = this.generateSlotsWithinRange(
          startTime,
          endTime,
          gapBetweenSlots,
          this.pharmacySchedule
        );
      }

      if (maxTimeUnit === "hours") {
        results = this.generateSlotsByAccumulatedHours(
          startTime,
          maxTime,
          gapBetweenSlots,
          this.pharmacySchedule
        );
      }

      if (maxTimeUnit === "days") {
        results = this.generateSlotsByValidDays(
          startTime,
          maxTime,
          gapBetweenSlots,
          this.pharmacySchedule
        );
      }

      this.availableSlots = this.groupSlotsByDate(results);
      if (this.order.date) {
        const date = new Date(this.order.date);
        const key = date.toDateString();
        const slots = this.availableSlots[key]
          ? this.availableSlots[key].slots
          : [];
        if (slots.length) {
          const doesLatestTimeExist = slots.some(
            (slot) => slot.end === this.order.time
          );
          if (!doesLatestTimeExist) this.order.time = "";
        }
        this.slotsToRender = slots;
      }
    },
    getUnofferedProductsAmount() {
      let myPurchaseExcOffers = 0;
      this.cartProducts.forEach((product) => {
        if (!product.OFFER_TYPE) {
          myPurchaseExcOffers += product.STOCK_PRICE_X_QUANTITY;
        }
      });

      return myPurchaseExcOffers;
    },
    isCouponApplied() {
      if (this.order.couponDetail) {
        const { MIN_PURCHASE_AMOUNT } = this.order.couponDetail;
        let myPurchaseExcOffers = 0;
        this.cartProducts.forEach((product) => {
          if (!product.OFFER_TYPE) {
            myPurchaseExcOffers += product.STOCK_PRICE_X_QUANTITY;
          }
        });
        return MIN_PURCHASE_AMOUNT <= myPurchaseExcOffers;
      } else {
        return false;
      }
    },
    canAddDeliveryAmountToWallet() {
      return this.order.wallet_amount < this.paymentSummary.totalAmount.amount && this.userWalletAmount > this.order.wallet_amount;
    },
    isPayingByWalletFullAmount(){
      return this.order.paymentSubType === 'full'
    }
  },
  mounted() {
    this.getPharmacySchedule();
    this.getUserWalletAmount();
    const orderDataToSaveFromQuery = {};
    const query = this.$route.query;
    this.productStatus = query.productStatus;
    if (query.deliveryType) {
      this.deliveryType = query.deliveryType;
      orderDataToSaveFromQuery.deliveryType = this.deliveryType;
    }
    if (query.subDeliveryType) {
      this.subDeliveryType = query.subDeliveryType;
      orderDataToSaveFromQuery.subDeliveryType = this.subDeliveryType;
    }
    if (query.time) {
      this.order.time = query.time;
    }
    if (query.date) {
      this.order.date = query.date;
      this.selectedDate = new Date(this.order.date);
      this.getAvailableSlots();
    }
    if (query.payment_method) {
      this.payment_method = query.payment_method;
      orderDataToSaveFromQuery.payment_method = this.payment_method;
    }
    if (query.wallet_amount) {
      this.order.wallet_amount = +query.wallet_amount;
      orderDataToSaveFromQuery.customWalletAmount = this.order.wallet_amount;
    }
    if (query.paymentSubType) {
      orderDataToSaveFromQuery.paymentSubType = query.paymentSubType;
    }
    if (Object.keys(orderDataToSaveFromQuery).length) {
      this.acceptPolicy = true;
      this.setOrderData({ ...this.orderData, ...orderDataToSaveFromQuery });
    }
    this.currentDeliveryAddress = userService.getDeliveryAddress();
    this.getCmsSettings();
    this.getCart();
    if (this.orderData) {
      const { prescriptions = [] } = this.orderData || {};
      if (this.orderData.paymentSubType) {
        if (this.orderData.paymentSubType === "full") {
          this.order.payment_method = "wallet";
        }
        this.order.wallet_amount = this.orderData.customWalletAmount;
      }
      this.order = {
        ...this.order,
        ...this.orderData,
        wallet_amount: this.order.wallet_amount,
      };
      if (this.currentDeliveryAddress) {
        this.order.address_id = this.currentDeliveryAddress.ID;
      }
      this.prescriptions = prescriptions.map((f) => URL.createObjectURL(f));
    } else {
      this.$router.back();
    }
  },
  computed: {
    ...mapGetters("pharmacy", ["orderData"]),
    subDeliveryTypes() {
      return this.deliveryType === "pickup"
        ? [...this.pickupSubOptions]
        : [...this.homeDeliverySubOptions];
    },
    isMyDistanceMoreThanMaxDistance() {
      return (
        this.myDistanceFromPharmacy > this.deliverySettings.maxAreaOfDelivery
      );
    },
    voucherCashback() {
      let cashback = 0;
      const {
        couponDetail: { DISCOUNT },
      } = this.order;
      // if (TYPE === "percentage") {
      cashback = DISCOUNT;
      // }
      return cashback;
    },
    flatSummaryItems() {
      return this.productStatus === "pre-order"
        ? this.summaryItems.filter((i) => i.title !== "Coupon Discount (10%)")
        : this.summaryItems;
    },
    cartProducts() {
      const freeProductKeys = [
        "FREE_PRODUCT_ARABIC_NAME",
        "FREE_PRODUCT_IMAGE",
        "FREE_PRODUCT_IS_LIMITED_STOCK",
        "FREE_PRODUCT_IS_NO_STOCK",
        "FREE_PRODUCT_MEDICINE_NAME",
        "FREE_PRODUCT_PRESCRIPTION_REQUIRED",
        "FREE_PRODUCT_STOCK_BATCHNO",
        "FREE_PRODUCT_STOCK_BUOM_UNIT",
        "FREE_PRODUCT_STOCK_CPT_CODE",
        "FREE_PRODUCT_STOCK_ERP_ITEMNUMBER",
        "FREE_PRODUCT_STOCK_EXPDATE",
        "FREE_PRODUCT_STOCK_GTIN_NO",
        "FREE_PRODUCT_STOCK_HOSPITAL_ID",
        "FREE_PRODUCT_STOCK_INV_MAST_SERVICE_ID",
        "FREE_PRODUCT_STOCK_PH_SUBLOCATION_ID",
        "FREE_PRODUCT_STOCK_QUANTITY",
        "FREE_PRODUCT_STOCK_SELLING_PRICE",
        "FREE_PRODUCT_STOCK_VAT_PERCENTAGE",
      ];
      const productNameFields = [
        "FREE_PRODUCT_MEDICINE_NAME",
        "FREE_PRODUCT_ARABIC_NAME",
      ];
      const discountOfferTypes = ["BUNDLE_DISCOUNT", "FLAT_DISCOUNT"];
      const products = [];
      this.products.map((product) => {
        const {
          OFFER_DISCOUNT_VALUE = 0,
          OFFER_DISCOUNT_TYPE = "flat",
          PRODUCT_QUANTITY,
          OFFER_TYPE = null,
        } = product;
        product["STOCK_PRICE_X_QUANTITY"] =
          +product.STOCK_SELLING_PRICE * +PRODUCT_QUANTITY;
        product["TOTAL_PRICE_AFTER_DISCOUNT"] = product.STOCK_PRICE_X_QUANTITY;
        product["TOTAL_PRICE_WITHOUT_DISCOUNT"] =
          product["STOCK_PRICE_X_QUANTITY"] +
          (product.STOCK_VAT_PERCENTAGE
            ? product.STOCK_VAT_PERCENTAGE / 100
            : 0) *
          product["STOCK_PRICE_X_QUANTITY"];
        if (
          OFFER_TYPE &&
          OFFER_TYPE !== "BUNDLE_DISCOUNT" &&
          OFFER_TYPE !== "VALUE_BASED_DISCOUNT"
        ) {
          if (OFFER_DISCOUNT_TYPE === "percentage") {
            product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
              (+OFFER_DISCOUNT_VALUE / 100) *
              product["TOTAL_PRICE_AFTER_DISCOUNT"];
          } else {
            product["TOTAL_PRICE_AFTER_DISCOUNT"] -=
              +OFFER_DISCOUNT_VALUE * PRODUCT_QUANTITY;
          }
          if (product["TOTAL_PRICE_AFTER_DISCOUNT"] < 0) {
            product["TOTAL_PRICE_AFTER_DISCOUNT"] = 0;
          }
        }

        product["STOCK_VAT_AMOUNT"] =
          (product.STOCK_VAT_PERCENTAGE
            ? product.STOCK_VAT_PERCENTAGE / 100
            : 0) * product["TOTAL_PRICE_AFTER_DISCOUNT"];
        product["TOTAL_PRICE_AFTER_DISCOUNT"] += product.STOCK_VAT_AMOUNT;
        if (product.OFFER_ID) {
          if (discountOfferTypes.includes(product.OFFER_TYPE)) {
            const {
              OFFER_DISCOUNT_VALUE,
              OFFER_DISCOUNT_TYPE,
              PRODUCT_QUANTITY,
            } = product;
            if (product.OFFER_TYPE === discountOfferTypes[0]) {
              const freeProduct = {
                OFFER_TYPE: product.OFFER_TYPE,
                IS_FREE: true,
                PRODUCT_QUANTITY,
                PRODUCT_ID: product["FREE_PRODUCT_ID"],
              };
              for (let key in product) {
                if (freeProductKeys.includes(key)) {
                  if (productNameFields.includes(key)) {
                    freeProduct[key.replace("FREE_PRODUCT_", "VIEWPRODUCT_")] =
                      product[key];
                  } else {
                    freeProduct[key.replace("FREE_PRODUCT_", "")] =
                      product[key];
                  }
                }
              }

              //discounted product
              freeProduct["STOCK_PRICE_X_QUANTITY"] =
                +freeProduct.STOCK_SELLING_PRICE *
                +freeProduct.PRODUCT_QUANTITY;
              freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] =
                freeProduct.STOCK_PRICE_X_QUANTITY;
              freeProduct["TOTAL_PRICE_WITHOUT_DISCOUNT"] =
                freeProduct["STOCK_PRICE_X_QUANTITY"] +
                (freeProduct.STOCK_VAT_PERCENTAGE / 100) *
                freeProduct["STOCK_PRICE_X_QUANTITY"];
              if (OFFER_DISCOUNT_TYPE === "percentage") {
                freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] -=
                  (+OFFER_DISCOUNT_VALUE / 100) *
                  freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"];
              } else {
                freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] -=
                  +OFFER_DISCOUNT_VALUE * PRODUCT_QUANTITY;
              }

              freeProduct["STOCK_VAT_AMOUNT"] =
                (freeProduct.STOCK_VAT_PERCENTAGE
                  ? freeProduct.STOCK_VAT_PERCENTAGE / 100
                  : 0) * freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"];
              freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] +=
                freeProduct.STOCK_VAT_AMOUNT;
              if (freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] < 0) {
                freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] = 0;
              }

              products.push(product);
              products.push(freeProduct);
            } else {
              products.push(product);
            }
          } else if (product.OFFER_TYPE === "VALUE_BASED_DISCOUNT") {
            let purchaseAmount = 0;
            let minSpendAmount = 0;
            this.products.forEach((product) => {
              if (product.OFFER_ID === product.OFFER_ID) {
                purchaseAmount += product.STOCK_PRICE_X_QUANTITY;
                minSpendAmount = product.OFFER_MIN_SPEND_AMOUNT;
              }
            });
            const productIndexIfAlreadyExists = products.findIndex(
              (p) => p.IS_FREE && p.OFFER_ID == product.OFFER_ID
            );
            if (minSpendAmount <= purchaseAmount) {
              if (productIndexIfAlreadyExists < 0) {
                const freeProduct = {
                  OFFER_TYPE: product.OFFER_TYPE,
                  IS_FREE: true,
                  PRODUCT_QUANTITY: 1,
                  PRODUCT_ID: product["FREE_PRODUCT_ID"],
                };
                for (let key in product) {
                  if (freeProductKeys.includes(key)) {
                    if (productNameFields.includes(key)) {
                      freeProduct[
                        key.replace("FREE_PRODUCT_", "VIEWPRODUCT_")
                      ] = product[key];
                    } else {
                      freeProduct[key.replace("FREE_PRODUCT_", "")] =
                        product[key];
                    }
                  }
                }

                //discounted product
                freeProduct["STOCK_PRICE_X_QUANTITY"] =
                  +freeProduct.STOCK_SELLING_PRICE *
                  +freeProduct.PRODUCT_QUANTITY;
                freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] =
                  freeProduct.STOCK_PRICE_X_QUANTITY;
                freeProduct["TOTAL_PRICE_WITHOUT_DISCOUNT"] =
                  freeProduct["STOCK_PRICE_X_QUANTITY"] +
                  (freeProduct.STOCK_VAT_PERCENTAGE / 100) *
                  freeProduct["STOCK_PRICE_X_QUANTITY"];
                freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] -=
                  +OFFER_DISCOUNT_VALUE * PRODUCT_QUANTITY;
                if (freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] < 0) {
                  freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] = 0;
                }

                freeProduct["STOCK_VAT_AMOUNT"] =
                  (freeProduct.STOCK_VAT_PERCENTAGE
                    ? freeProduct.STOCK_VAT_PERCENTAGE / 100
                    : 0) * freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"];
                freeProduct["TOTAL_PRICE_AFTER_DISCOUNT"] +=
                  freeProduct.STOCK_VAT_AMOUNT;

                products.push(product);
                products.push(freeProduct);
              }
            } else {
              products.push(product);
              if (productIndexIfAlreadyExists >= 0) {
                products.splice(productIndexIfAlreadyExists, 1);
              }
            }
          } else {
            const freeProduct = {
              OFFER_TYPE: product.OFFER_TYPE,
              IS_FREE: true,
              PRODUCT_ID: product["FREE_PRODUCT_ID"],
              PRODUCT_QUANTITY:
                (product.PRODUCT_QUANTITY /
                  product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY) *
                product.OFFER_PRODUCT_FREE_PRODUCT_QUANTITY,
            };
            for (let key in product) {
              if (freeProductKeys.includes(key)) {
                if (productNameFields.includes(key)) {
                  freeProduct[key.replace("FREE_PRODUCT_", "VIEWPRODUCT_")] =
                    product[key];
                } else {
                  freeProduct[key.replace("FREE_PRODUCT_", "")] = product[key];
                }
              }
            }
            products.push(product);
            products.push(freeProduct);
          }
        } else {
          products.push(product);
        }
      });

      return products;
    },
    summaryItems() {
      let totalAmountExcelVat = 0;
      let totalVatAmount = 0;
      let couponDiscount = 0;
      this.cartProducts.forEach((product) => {
        let { TOTAL_PRICE_AFTER_DISCOUNT = 0, STOCK_VAT_AMOUNT = 0 } = product;
        totalAmountExcelVat += TOTAL_PRICE_AFTER_DISCOUNT - +STOCK_VAT_AMOUNT;
        totalVatAmount += STOCK_VAT_AMOUNT;
      });
      this.paymentSummary.subTotalExcelVat.amount = totalAmountExcelVat;
      this.paymentSummary.subTotalInclVat.amount =
        totalVatAmount + totalAmountExcelVat;
      this.paymentSummary.totalVat.amount = totalVatAmount;
      // if (this.order.couponDetail) {
      //   if (this.order.couponDetail.TYPE === 'percentage') {
      //     couponDiscount = this.paymentSummary.subTotalInclVat.amount * this.voucherCashback / 100
      //   } else {
      //     couponDiscount = this.voucherCashback;
      //   }
      // } else {
      //   couponDiscount = 0;
      // }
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
      const paymentSummary = JSON.parse(JSON.stringify(this.paymentSummary));

      if (this.deliveryType == "home_delivery" && this.currentDeliveryAddress) {
        if (!this.isMyDistanceMoreThanMaxDistance) {
          if (!this.isEligibleForFreeDelivery()) {
            let deliveryAmount = this.deliverySettings.baseCost;
            if (
              this.myDistanceFromPharmacy > this.deliverySettings.baseDistance
            ) {
              const rem =
                this.myDistanceFromPharmacy -
                this.deliverySettings.baseDistance;
              const div = Math.ceil(rem / this.deliverySettings.radius);
              deliveryAmount +=
                div * this.deliverySettings.costIncrementByRadius;
            }

            paymentSummary.deliveryCharges.amount = deliveryAmount;
            // paymentSummary.deliveryCharges.amount = deliveryAmount + this.deliverySettings.shippingCharges;
          }
          if (this.subDeliveryType == "fast_delivery") {
            paymentSummary.fastDeliveryCharges.amount =
              this.deliverySettings.fastShippingCharges;
            paymentSummary.totalAmount.amount +=
              paymentSummary.fastDeliveryCharges.amount;
          } else {
            delete paymentSummary.fastDeliveryCharges;
          }
          paymentSummary.totalAmount.amount +=
            paymentSummary.deliveryCharges.amount;
        } else {
          delete paymentSummary.deliveryCharges;
          delete paymentSummary.fastDeliveryCharges;
        }
      } else {
        delete paymentSummary.deliveryCharges;
        delete paymentSummary.fastDeliveryCharges;
      }

      if (this.isUserPayingByWallet()) {
        if(this.isPayingByWalletFullAmount()){
          const orderTotalAmount = paymentSummary.totalAmount.amount;
            if(this.userWalletAmount >= orderTotalAmount){
              this.order.wallet_amount = orderTotalAmount || this.order.wallet_amount;
            }else{
              this.order.wallet_amount = this.userWalletAmount || this.order.wallet_amount;
            }
        }
        paymentSummary.payingByWallet.amount = this.order.wallet_amount;
        paymentSummary.remainingAmount.amount =
          paymentSummary.totalAmount.amount -
          paymentSummary.payingByWallet.amount;
      } else {
        delete paymentSummary.payingByWallet;
        delete paymentSummary.remainingAmount;
      }

      this.paymentSummary.totalAmount.amount =
        paymentSummary.totalAmount.amount;

      array = Object.entries(paymentSummary).map(([key, value]) => ({
        title: key,
        amount: value.amount,
      }));
      array.pop();
      return array;
    },
    isPrescriptionRequired() {
      return this.products.some(
        (i) => i.PRODUCT_PRESCRIPTION_REQUIRED || i.PRESCRIPTION_REQUIRED
      );
    },
    showPaymentMethodSection() {
      console.log(this.isUserPayingByWallet(), 'this.isUserPayingByWallet()')
      const canShow = !this.isUserPayingByWallet() || (this.isUserPayingByWallet() && this.paymentSummary.totalAmount.amount > this.userWalletAmount);
      if (canShow) {
        if (this.order.payment_method !== 'hyperpay' && this.order.payment_method !== 'tamara') {
          this.order.payment_method = 'hyperpay';
        }
      } else {
        this.order.payment_method = 'wallet';
      }
      return canShow;
    }
  },
};
</script>

<style lang="scss" scoped>
.delivery-method-main {
  width: var(--standard-width) !important;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2em;
  padding-top: 2em;

  .available-slots {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
    gap: 1em;
    color: white;
    font-size: 15px;
    font-weight: 400;

    .slot {
      height: 45px;
      color: black;
      border-radius: 2px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid lightgray;
      color: #6ab654;

      &.selected {
        background: #6ab654;
        color: white;
      }
    }
  }

  .cart-section {
    width: 100%;
    display: flex;
    gap: 2em;

    @media screen and (max-width: 900px) {
      flex-direction: column;
      gap: 1em;
    }

    .cart-left {
      width: 50%;
      display: flex;
      flex-direction: column;
      gap: 1em;

      @media screen and (max-width: 900px) {
        width: 100%;
      }

      .delivery-method-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 2em;

        .option-category {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1em;

          .heading {
            font-size: 20px;
            font-weight: 400;
            color: #1e445c;
          }

          .options-wrapper {
            width: 100%;
            display: flex;
            gap: 1em;

            @media screen and (max-width: 900px) {
              flex-direction: column;
              width: 100%;
            }

            .particular-option {
              width: 50%;
              height: 56px;
              padding: 0 1em;
              border-radius: 10px;
              display: flex;
              gap: 2em;
              align-items: center;
              background: #f9f9f9;
              cursor: pointer;

              &.disabled {
                opacity: 0.5;
                cursor: not-allowed;
              }

              @media screen and (max-width: 900px) {
                width: 100%;
              }

              &.active {
                border: 1px solid var(--theme-default);
                background: transparent;

                .option-title {
                  color: var(--theme-default);
                }
              }

              .radio-field {
                input[type="radio"] {
                  width: 20px;
                  height: 20px;
                  accent-color: var(--theme-default-accent-color);
                }
              }

              .option-title {
                font-size: 16px;
                font-weight: 400;
                color: #1c1c27;
                padding-bottom: 0.5em;
              }
            }
          }
        }

        .side-info {
          display: flex;
          gap: 1em;
          align-items: center;
          padding: 0.5em 1em;
          background: rgba(106, 182, 84, 0.2);
          border: 1px solid var(--theme-default);
          border-radius: 10px;

          .description {
            font-size: 14px;
            font-weight: 400;
            color: #1c1c27;

            .amount {
              color: var(--theme-default);
              padding-inline: 0.3em;
            }
          }

          .description /deep/ p {
            margin-block-start: 0 !important;
            margin-block-end: 0 !important;
            margin: 0 !important;
            font-size: inherit !important;
            line-height: inherit !important;
            letter-spacing: inherit !important;
          }
        }

        .pickup-time-section {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1em;

          .heading {
            font-size: 20px;
            font-weight: 400;
            color: #1e445c;
          }

          .no-slots-found {
            width: 100%;
            display: flex;
            justify-content: center;
            font-size: 16px;
            color: black;
          }

          .input-field {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 0.5em;

            .mx-datepicker {
              width: 100%;

              & /deep/ input {
                height: 45px !important;
              }
            }

            label {
              color: #1e445c;
              font-size: 15px;
              font-weight: 400;
            }

            .field-part {
              width: 100%;
              height: 100%;
              display: flex;
              align-items: center;
              height: 48px;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 0 1em;

              input {
                width: 100%;
                height: 100%;
                color: #1c1c27;
                font-size: 16px;
                font-weight: 400;
                display: flex;
                align-items: center;
                border: none;
                outline: none;
              }
            }
          }
        }
      }
    }

    .cart-right {
      width: 50%;
      display: flex;
      flex-direction: column;
      gap: 1em;

      &.pre-order {
        margin: 0 auto;
      }

      @media screen and (max-width: 900px) {
        width: 100%;
      }

      .delivery-address-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;

        .delivery-address-header {
          width: 100%;
          display: flex;
          justify-content: space-between;

          .heading {
            font-size: 20px;
            font-weight: 400;
            color: #1e445c;
          }

          .change-address {
            display: flex;
            gap: 0.1em;
            cursor: pointer;

            .change-text {
              color: var(--theme-default);
              font-size: 16px;
              font-weight: 400;
            }
          }
        }

        .address-detail {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 0.5em;

          .region-name {
            color: var(--theme-default);
            font-size: 14px;
            font-weight: 400;
          }

          .street-address {
            font-size: 15px;
            font-weight: 400;
            color: #1e445c;
          }
        }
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

      // .payment-summary {
      //     width: 100%;
      //     display: flex;
      //     flex-direction: column;
      //     gap: 1.5em;
      //     padding-top: 2em;

      //     .heading {
      //         font-size: 20px;
      //         font-weight: 400;
      //         color: #1E445C;
      //     }

      //     .summary-items {
      //         width: 100%;
      //         display: flex;
      //         flex-direction: column;
      //         gap: 1em;

      //         .particular-summary-item {
      //             width: 100%;
      //             display: flex;
      //             justify-content: space-between;
      //             align-items: center;
      //             font-size: 16px;
      //             font-weight: 400;
      //             color: #1C1C27;

      //             &.divider {
      //                 border-bottom: 1px solid #E2E8F0;
      //                 padding-bottom: 1.5em;
      //                 margin-bottom: .5em;
      //             }
      //         }

      //         .total-amount {
      //             width: 100%;
      //             display: flex;
      //             justify-content: space-between;
      //             color: var(--theme-default);
      //             font-size: 24px;
      //             font-weight: bold;
      //         }
      //     }

      // }
      .payment-summary {
        border: 1px solid #6ab654;
        border-radius: 9px;
        width: 100%;
        display: flex;
        flex-direction: column;
        // gap: 1.5em;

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

          // gap: 1em;
          .particular-summary-item {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 16px;
            font-weight: 400;
            color: #1c1c27;
            padding: 10px;
            padding: 10px 15px 10px 25px;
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

      /// these atre the style from the conditno serction and the relevent button

      .conditions-section {
        width: 100%;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 0.5em 1em;
        display: flex;
        gap: 1em;

        .checkbox-field {
          padding-top: 0.5em;

          input[type="checkbox"] {
            width: 16px;
            height: 16px;
            accent-color: var(--theme-default-accent-color);
            /* margin-top: .8em; */
          }
        }

        .text-part {
          color: #1c1c27;
          display: flex;
          gap: 0.5em;
          align-items: center;
          font-size: 16px;
          font-weight: 400;

          @media screen and (max-width: 620px) {
            font-size: 14px;
          }

          .return-policy {
            color: var(--theme-default);
            font-size: 16px;
            font-weight: 400;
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
