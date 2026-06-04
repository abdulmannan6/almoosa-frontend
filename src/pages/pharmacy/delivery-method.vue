<template>
  <div class="delivery-method-main">
    <div class="cart-section">
      <div class="cart-left" v-if="productStatus !== 'pre-order'">
        <div class="delivery-mode-section">
          <div class="heading">
            <span>{{ isOrderModePickup() ? $t('selectedBranch') : $t('selectedAddress') }}</span>
          </div>
          <div class="side-info w200">
            <span>
              {{ deliveryModeLabel }}
            </span>
            <span class="change-hiperlink" @click="goToChangeMode">
              {{ isOrderModePickup() ? $t('changeBranch') : $t('changeAddress') }}
            </span>
          </div>
        </div>
        <div class="delivery-method-section">
          <div class="option-category">
            <!-- <div class="heading">
              <span>{{ $t("choose-your-preffered-option") }}</span>
            </div> -->
            <!-- <div class="options-wrapper w200">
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
            </div> -->
            <div class="side-info pickup" v-if="deliveryType === 'pickup' && isDescriptionAvailable(pickupAddress)">
              <div class="info-icon">
                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
              </div>
              <div class="description w200" v-html="getLangSpecifiedString(
                pickupAddress.VALUE_EN,
                pickupAddress.VALUE_AR
              )
                "></div>
            </div>
            <!-- <div class="side-info home-delivery" v-if="deliveryType === 'home_delivery'">
              <div class="info-icon">
                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
              </div>
              <div class="description w200">
                <span>{{ $t("if-total-amount-gte-to") }}</span>
                <span class="amount w500">
                  <img src="../../assets/images/pharmacy/riyal-green.svg" alt="">
                  {{ freeDeliveryAmount }}</span>
                <span>{{ $t("then-shopping-is-free") }}</span>
              </div>
            </div> -->
          </div>
          <div class="option-category">
            <div class="heading">
              <span>{{ $t("select-option") }}</span>
            </div>
            <div class="options-wrapper w200">
              <div class="particular-option" v-for="option of subDeliveryTypes" :class="{
                active: subDeliveryType === option.value,
                disabled:
                  // fastModes.includes(option.title) &&
                  ((option.title === 'pickup-now' && !isPickupNowAllowed()) ||
                    (option.title === 'fast-delivery' &&
                      !isFastDeliveryAllowed()) || (option.title === 'regular-pickup' && !isRegularPickupAllowed()) || (option.title === 'normal-delivery' && !isNormalDeliveryAllowed())),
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
              subDeliveryType === 'fast_delivery' && isDescriptionAvailable(fastDeliveryDetail)
            ">
              <div class="info-icon">
                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
              </div>
              <div class="description w200">
                <span v-html="getLangSpecifiedString(
                  fastDeliveryDetail.VALUE_EN,
                  fastDeliveryDetail.VALUE_AR
                )
                  "></span>
                <template v-if="!isEligibleForFreeDelivery()">
                  <span class="amount w500">
                    <img src="../../assets/images/pharmacy/riyal-green.svg" alt="">
                    {{ fastDeliveryCharges.VALUE_NUMERIC }}</span>
                  <span>{{ $t("will be apply") }}</span>
                </template>
              </div>
            </div>
          </div>
          <div class="pickup-time-section" v-if="showDateTimeSection()">
            <div class="heading">
              <span v-if="
                deliveryType === 'home_delivery' &&
                subDeliveryType === 'normal_delivery'
              ">{{ $t("select-delivery-time") }}</span>
              <span v-else>{{ $t("select-pickup-time") }}</span>
            </div>
            <div class="input-field" v-if="pharmacySchedule.length">
              <label for="">{{ $t("date") }}</label>
              <DatePicker :placeholder="$t('date')" v-model="selectedDate" :lang="currentAppLang"
                :disabled-date="disableClosedDays" @change="handleDateChange($event)" />
            </div>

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

            <div class="side-info"
              v-if="isDescriptionAvailable(homeDeliveryDetail) && subDeliveryType === 'normal_delivery'">
              <div class="info-icon">
                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
              </div>
              <div class="description w200" v-html="getLangSpecifiedString(
                homeDeliveryDetail.VALUE_EN,
                homeDeliveryDetail.VALUE_AR
              )
                "></div>
            </div>
            <div class="side-info"
              v-if="isDescriptionAvailable(regularPickupDetail) && subDeliveryType === 'regular_pickup'">
              <div class="info-icon">
                <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
              </div>
              <div class="description w200" v-html="getLangSpecifiedString(
                regularPickupDetail.VALUE_EN,
                regularPickupDetail.VALUE_AR
              )
                "></div>
            </div>
          </div>
          <div class="side-info" v-if="subDeliveryType === 'pickup_now' && isDescriptionAvailable(pickupNowDetail)">
            <div class="info-icon">
              <img src="../../assets/images/pharmacy/info-green-icon.svg" alt="" />
            </div>
            <div class="description w200" v-html="getLangSpecifiedString(
              pickupNowDetail.VALUE_EN,
              pickupNowDetail.VALUE_AR
            )
              "></div>
          </div>
          <!--  this is fast delivery messgae code for  pickup  -->
          <!-- <div class="side-info" v-else-if="subDeliveryType === 'fast_delivery' && isDescriptionAvailable(fastDeliveryDetail)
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




          <div class="parent">
            <div class="option-category">
              <div class="heading">
                <span>{{ $t("special-instructions (optional)") }}</span>
              </div>
              <div class="options-wrapper w200">
                <div class=" textarea-option">
                  <div class="radio-field">
                    <textarea v-model="special_instructions"
                      :placeholder="$t('enter-your-special-instructions (optional)')"></textarea>
                  </div>
                </div>
              </div>
            </div>

            <div class="attachment-section">
              <div class="attach-header">
                <div class="left">
                  <div class="heading">
                    <!-- <span>{{ $t("addAttachment" )}} </span> -->
                    <span>
                      <!-- {{ isOrderModePickup() ? $t('pickup-image-optional') : $t('delivery-image-optional') }} -->
                    </span>
                    <!-- <p class="optional">({{ $t('optional') }})</p> -->
                  </div>
                  <!-- <div class="description w200" v-if="true">
                  {{ isOrderModePickup() ? $t('pickup-image-optional') : $t('delivery-image-optional') }}
                </div> -->
                </div>
                <div class="right">
                  <div class="add-images-btn" v-if="!pickupDeliveryImagePreview">
                    <label for="attachment-input" style="cursor: pointer;"> +{{ $t("addAttachment") }} ({{
                      $t('optional') }})</label>
                    <input type="file" @change="onPickupDeliveryImageChange($event)" style="display: none"
                      id="attachment-input" accept="image/*" />
                  </div>
                </div>
              </div>
              <div class="attachment-images" v-if="pickupDeliveryImagePreview">
                <div class="images-wrapper">
                  <div class="particular-attachment">
                    <div class="attach-image">
                      <img :src="pickupDeliveryImagePreview" alt="preview" />
                    </div>
                    <div class="delete-icon" @click="removePickupDeliveryImage()">
                      <img src="../../assets/images/pharmacy/delete-icon.svg" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>


        </div>
        <!-- <div class="change-options">
          <div class="particular-btn" v-if="showChangeBranchBtn" @click="goToChangeMode">
            <button>{{ $t('changeBranch') }}</button>
          </div>
          <div class="particular-btn" v-else-if="showChangeAddressBtn" @click="goToChangeMode">
            <button>{{ $t('changeAddress') }}</button>
          </div>
        </div> -->
      </div>

      <div class="cart-right" :class="productStatus">
        <!-- <div class="delivery-address-section" v-if="deliveryType === 'home_delivery'">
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
        </div> -->

        <div class="payment-method-section" v-if="showPaymentMethodSection">
          <template v-if="getPaymentMethods.length">
            <div class="heading">
              <span>{{ $t("select-payment-method") }}</span>
            </div>
            <div class="methods-wrapper">
              <div class="particular-method" v-for="(paymentMethod, index) of getPaymentMethods" :key="index"
                @click="onChangePaymentMethod(paymentMethod.value)"
                :class="{ active: isPaymentMethodSelected(paymentMethod.value) }">
                <div class="radio-field">
                  <input type="radio" :checked="isPaymentMethodSelected(paymentMethod.value)" />
                </div>
                <div class="method-logo">
                  <component v-if="paymentMethod.isComponent" :is="paymentMethod.icon" />
                  <img v-else :src="paymentMethod.icon" alt="" />
                </div>
                <div class="method-title w200">
                  <span>{{ $t(paymentMethod.name) }}</span>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- <div class="delivery-address-section" v-if="deliveryType === 'home_delivery'">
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
        </div> -->

        <!-- this is the payement summery from the add to cart section  -->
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

        <div class="conditions-section" v-if="productStatus !== 'pre-order'">
          <div class="checkbox-field">
            <input type="checkbox" :checked="acceptPolicy" @change="onChangeAcceptPolicy($event)" />
          </div>
          <div class="text-part w200">
            <span>{{
              $t("I acknowledge that I have reviewed and accept the")
              }}</span>
            <span class="return-policy" @click="goToReturnPolicy()">
              {{ $t("return-policy") }}
            </span>
          </div>
        </div>
        <div class="delivery-method-btn">
          <button @click="handleCheckout()" class="w500">
            {{ order.payment_method === "cod" ? $t("confirm") : $t("checkout") }}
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
import { DELIVERY_TYPES, OFFER_TYPES, ORDER_MODES, ROUTE_ACTIONS, ROUTE_NAMES, PAYMENT_GATEWAYS } from "../../constants/epharmacy";
export default {
  name: "delivery-method",
  components: {
    DatePicker,
  },
  data() {
    return {
      pickupDeliveryImageFile: null,
      pickupDeliveryImagePreview: null,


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
      pharmacyAvailability: {
        fastDelivery: null,
        regularPickup: null,
      },
      totalAmountWithoutCoupon: 0,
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
      special_instructions: "",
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
        payment_method: "",
      },
      paymentSummary: {
        subTotalExcelVat: {
          amount: 0,
        },
        totalVat: {
          amount: 0,
        },
        subTotalInclVat: {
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
          icon: require("../../assets/images/pharmacy/tabby.png"),
          name: "tabby",
          value: "tabby",
        },
        // {
        //   icon: require("../../assets/images/pharmacy/apple-pay-logo.png"),
        //   name: "applePay",
        //   value: "applepay",
        // },
        // {
        //   icon: require("../../assets/images/pharmacy/google-pay.png"),
        //   name: "googlePay",
        //   value: "googlepay",
        // },
        {
          icon: require("../../assets/images/pharmacy/credit-debit.svg"),
          name: "credit/debitCard",
          value: "hyperpay",
          size: 'auto'
        },
        {
          icon: require("../../assets/images/pharmacy/cod-outlined.png"),
          name: "cashOnDelivery",
          value: PAYMENT_GATEWAYS.COD,
          size: 'auto'
        },
        {
          icon: require("../../assets/images/pharmacy/cod-outlined.png"),
          name: "payAtPickup",
          value: PAYMENT_GATEWAYS.COP,
          size: 'auto'
        },
      ],
      enabledPaymentMethods: [],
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
      cartCouponReserveInterval: null,
      cartCouponReserveTimestamp: '',
      cartCouponReserveTimer: null,
      couponReserveMinutes: 0,
      summaryItems: [],
      totalAmountExcelDelivery: 0
    };
  },
  methods: {
    ...mapActions("pharmacy", [
      "setCart",
      "clearCart",
      "setOrderData",
      "clearCartProducts",
      "removeOrderData",
      'setMyCart'
    ]),



    onPickupDeliveryImageChange(event) {
      const file = (event.target && event.target.files && event.target.files[0]) || null;
      if (file) {
        this.pickupDeliveryImageFile = file;
        this.pickupDeliveryImagePreview = URL.createObjectURL(file);
      } else {
        this.pickupDeliveryImageFile = null;
        this.pickupDeliveryImagePreview = null;
      }
    },
    removePickupDeliveryImage() {
      if (this.pickupDeliveryImagePreview) {
        try { URL.revokeObjectURL(this.pickupDeliveryImagePreview); } catch (e) { }
      }
      this.pickupDeliveryImageFile = null;
      this.pickupDeliveryImagePreview = null;
    },





    showDateTimeSection() {
      let canShow = true;
      const fastModes = [
        ORDER_MODES.FAST_DELIVERY,
        ORDER_MODES.PICKUP_NOW
      ]

      if (fastModes.includes(this.subDeliveryType) || !this.hasSelectedOrderMode()) {
        canShow = false;
      } else {
        if (this.subDeliveryType === ORDER_MODES.NORMAL_DELIVERY && !this.isNormalDeliveryAllowed()) {
          canShow = false;
        } else if (this.subDeliveryType === ORDER_MODES.REGULAR_PICKUP && !this.isRegularPickupAllowed()) {
          canShow = false;
        }
      }

      return canShow;
    },
    isPaymentMethodSelected(paymentMethod) {
      return paymentMethod === this.order.payment_method
    },
    setOrderSummary(orderSummary = null) {
      const paymentSummary = JSON.parse(JSON.stringify(this.paymentSummary));
      if (orderSummary) {
        paymentSummary.subTotalExcelVat.amount = orderSummary.subTotalExclVat;
        paymentSummary.subTotalInclVat.amount = orderSummary.subTotalIncVat;
        paymentSummary.totalVat.amount = orderSummary.totalVATAmount;
        paymentSummary.couponDiscount.amount = orderSummary.totalCouponDiscount;
        paymentSummary.totalAmount.amount = this.totalAmountExcelDelivery = orderSummary.total;
        // this.totalAmountExcelDelivery = orderSummary.total;
      }

      if (this.deliveryType == "home_delivery" && this.currentDeliveryAddress && this.subDeliveryType) {
        if (!this.isMyDistanceMoreThanMaxDistance) {
          if (!this.isEligibleForFreeDelivery()) {
            let deliveryAmount = this.subDeliveryType == "fast_delivery" ? this.deliverySettings.fastShippingCharges : this.deliverySettings.baseCost;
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
          }
          delete paymentSummary.fastDeliveryCharges;
          // }
          paymentSummary.totalAmount.amount = this.totalAmountExcelDelivery + paymentSummary.deliveryCharges.amount;
        } else {
          delete paymentSummary.deliveryCharges;
          delete paymentSummary.fastDeliveryCharges;
        }
      } else {
        delete paymentSummary.deliveryCharges;
        delete paymentSummary.fastDeliveryCharges;
      }

      if (this.isUserPayingByWallet()) {
        if (this.isPayingByWalletFullAmount()) {
          const orderTotalAmount = paymentSummary.totalAmount.amount;
          if (this.userWalletAmount >= orderTotalAmount) {
            this.order.wallet_amount = orderTotalAmount || this.order.wallet_amount;
          } else {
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

      for (let key in paymentSummary) {
        if (key in this.paymentSummary) {
          this.paymentSummary[key] = paymentSummary[key];
        }
      }

      for (let key in paymentSummary) {
        if (!paymentSummary[key].amount) {
          delete paymentSummary[key];
        }
      }

      let array = [];

      array = Object.entries(paymentSummary).map(([key, value]) => ({
        title: key,
        amount: value.amount,
      }));
      array.pop();

      this.summaryItems = array;
    },
    goToChangeMode() {
      const query = { action: ROUTE_ACTIONS.OPEN_SHIPPING_DIALOG };
      this.$router.push({ name: ROUTE_NAMES.ADD_TO_CART, query })
    },
    isOrderModePickup() {
      const orderMode = userService.getOrderMode()
      return orderMode === DELIVERY_TYPES.PICKUP;
    },
    goToReturnPolicy() {
      this.$router.push({
        name: "Return Policy",
      });
    },
    placeOrder() {
      this.navigateTo("Order Placed");
    },
    onSelectSlot(slot) {
      this.order.time = slot.end;
    },
    isSlotSelected(slot) {
      return slot.end === this.order.time;
    },

    getOrderSlots(type = this.subDeliveryType) {
      const branch = userService.getDeliveryBranch();
      const query = `?branchId=${branch.ID}`;
      EPharmacyService.getOrderSlots(type, query).then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          const groupedSlots = {};
          for (let key in data) {
            const date = this.getDateInShortFormat(+key); // key is assumed to be already in local timestamp

            if (!groupedSlots[date]) {
              groupedSlots[date] = { slots: [] };
            }

            ((data[key] || {}).slots || []).forEach(({ end, start }) => {
              const endDate = new Date(end);   // already in local time
              const startDate = new Date(start);

              groupedSlots[date].slots.push({
                date,
                end: `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`,
                start: `${startDate.getHours().toString().padStart(2, '0')}:${startDate.getMinutes().toString().padStart(2, '0')}`
              });
            });
          }

          this.availableSlots = groupedSlots;
          this.setSlotsToRender();
        }
      });
    },
    getDateInShortFormat(timestamp) {
      const date = new Date(timestamp);
      const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

      const weekday = weekdays[date.getDay()];
      const month = months[date.getMonth()];
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();

      return `${weekday} ${month} ${day} ${year}`;
    },

    setSlotsToRender() {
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
      this.setSlotsToRender();
    },
    getUserWalletAmount() {
      userService.getUserWalletAmount().then((resp) => {
        const { status, data = {} } = resp.data;
        if (status) {
          this.userWalletAmount = +data.wallet_balance || 0;
        }
      });
    },
    onChangePaymentMethod(paymentMethod) {
      this.order.payment_method = paymentMethod;

      setTimeout(() => {
        console.log(this.order.payment_method, 'this.order.payment_method')
      }, 1500);
    },
    isPickupNowAllowed() {
      if (
        !this.pharmacySchedule.length ||
        !Object.keys(this.orderTimeSettings).length || (!this.pickupNowDetail || !this.pickupNowDetail.STATUS)
      )
        return null;
      const now = new Date();
      const dayIndex = now.getDay();
      const day = this.pharmacySchedule[dayIndex];
      const openingTimeStr = day.OPENING_TIME;
      const closingTimeStr = day.CLOSING_TIME;
      if (day.IS_CLOSE) {
        return 0;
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
    isNormalDeliveryAllowed() {
      const isAllowed = Object.keys(this.homeDeliveryDetail).length && this.homeDeliveryDetail.STATUS;
      return isAllowed || null;
    },
    isRegularPickupAllowed() {
      if (
        !Object.keys(this.regularPickupDetail).length ||
        !this.regularPickupDetail.STATUS
      ) {
        return null;
      }
      if (this.pharmacyAvailability.regularPickup === null) {
        return null;
      }
      return this.pharmacyAvailability.regularPickup ? true : false;
    },
    hasProductCoupon(product) {
      return !this.isCouponAlreadyUsed(product) && product.COUPON_ID
    },
    // isCouponAppliedOnProduct(product) {
    //   return product.CART_COUPON_ID && !this.isProductCouponExpired(product);
    // },
    isProductCouponAppliedOnAnyProduct() {
      return this.cartProducts.some(i => this.isCouponAppliedOnProduct(i));
    },
    isFastDeliveryAllowed() {
      if (!this.fastDeliveryDetail || !this.fastDeliveryDetail.STATUS) {
        return null;
      }
      if (this.pharmacyAvailability.fastDelivery === null) {
        return null;
      }
      return this.pharmacyAvailability.fastDelivery ? true : false;
    },
    resetDateTime(fetchSlots = true) {
      this.order.time = "";
      this.selectedDate = '';
      this.order.date = "";
      if (fetchSlots) this.getOrderSlots();
      this.slotsToRender = [];
    },
    onDeliveryTypeChange(deliveryType) {
      this.deliveryType = deliveryType;
      this.getPharmacySchedule();
      this.getPharmacyAvailability();
      if (deliveryType === 'pickup' && this.isRegularPickupAllowed()) {
        this.subDeliveryType = 'regular_pickup';
        this.resetDateTime();
        this.fireAddShippingInfoEvent();
      } else if (deliveryType !== 'pickup' && this.isNormalDeliveryAllowed()) {
        this.subDeliveryType = 'normal_delivery';
        this.resetDateTime();
        this.fireAddShippingInfoEvent();
      } else {
        this.subDeliveryType = ''
      }

      // this.subDeliveryType =
      //   deliveryType === "pickup" ? "regular_pickup" : "normal_delivery";
      // this.order.time = "";
      // this.selectedDate = '';
      // this.order.date = "";
      // this.getOrderSlots();
      // this.slotsToRender = [];
    },
    isPharmacyCloseToday(isAllowed) {
      return isAllowed === 0
    },
    isOrderModeDisabled(isAllowed) {
      return isAllowed === null;
    },
    isDeliveryTimeExceeded(isAllowed) {
      return isAllowed === false;
    },
    onSubDeliveryTypeChange(subDeliveryType) {
      const { title } = subDeliveryType;
      const message = 'noSlotsCurrentlyAvailable'
      if (title === 'pickup-now') {
        const isPickupNowAllowed = this.isPickupNowAllowed();
        if (!isPickupNowAllowed) {
          if (this.isPharmacyCloseToday(isPickupNowAllowed)) {
            this.warningToast(this.$t(message));
          } else if (this.isOrderModeDisabled(isPickupNowAllowed)) {
            this.warningToast(this.$t(message));
          } else if (this.isDeliveryTimeExceeded(isPickupNowAllowed)) {
            this.warningToast(this.$t(message));
          }

          return;
        }
      }

      if (title === 'fast-delivery') {
        const isFastDeliveryAllowed = this.isFastDeliveryAllowed();
        if (!isFastDeliveryAllowed) {
          if (this.isPharmacyCloseToday(isFastDeliveryAllowed)) {
            this.warningToast(this.$t(message));
          } else if (this.isOrderModeDisabled(isFastDeliveryAllowed)) {
            this.warningToast(this.$t(message));
          } else if (this.isDeliveryTimeExceeded(isFastDeliveryAllowed)) {
            this.warningToast(this.$t(message));
          }

          return;
        }
      }

      if (title === 'normal-delivery') {
        const isNormalDeliveryAllowed = this.isNormalDeliveryAllowed();
        if (!isNormalDeliveryAllowed) {
          if (this.isOrderModeDisabled(isNormalDeliveryAllowed)) {
            this.warningToast(this.$t(message));
          }
          return;
        }
      }

      if (title === 'regular-pickup') {
        const isRegularPickupAllowed = this.isRegularPickupAllowed();
        if (!isRegularPickupAllowed) {
          if (this.isOrderModeDisabled(isRegularPickupAllowed)) {
            this.warningToast(this.$t(message));
          }
          return;
        }
      }

      this.subDeliveryType = subDeliveryType.value;
      const slots = ['regular_pickup', 'normal_delivery'];
      if (slots.includes(this.subDeliveryType)) {
        this.getOrderSlots();
      }
      this.order.time = "";
      this.order.date = "";
      this.selectedDate = '';
      this.setOrderSummary();
      this.fireAddShippingInfoEvent();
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
      this.fireAddShippingInfoEvent();
      this.$router.push({ name: "My Account", query });
    },
    onChangeAcceptPolicy(event) {
      this.acceptPolicy = event.target.checked;
    },
    isBundleOffer(product) {
      return product.OFFER_ID && product.OFFER_TYPE === OFFER_TYPES.BUNDLE_DISCOUNT
    },
    fireAddShippingInfoEvent() {
      if (userService.isAuthenticatedUser() && this.cartProducts.length && this.subDeliveryType) {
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
          coupon: this.order.couponDetail ? this.order.couponDetail.COUPON_CODE : '',
          shipping_tier: this.subDeliveryType || ''
        };

        EPharmacyService.fireAddShippingInfoEvent(body).then((resp) => {
          const { status = false } = resp.data || {};
        })
      }
    },
    getMyDistanceFromPharmacy() {
      const branch = userService.getDeliveryBranch();
      this.myDistanceFromPharmacy = +branch.distance;
      // const body = {
      //   destinationLat: this.currentDeliveryAddress.LATITUDE,
      //   destinationLong: this.currentDeliveryAddress.LONGITUDE,
      //   originLat: branch.LAT,
      //   originLong: branch.LNG,
      // };
      // EPharmacyService.getMyDistanceFromPharmacy(body).then((resp) => {
      //   const { status, data = {} } = resp.data || {};
      //   if (status) {
      //     this.myDistanceFromPharmacy = data.distance.value / 1000;
      //   }
      // }).catch(() => {
      //   this.myDistanceFromPharmacy = Infinity;
      // })
    },
    fetchPaymentMethods() {
      EPharmacyService.getPaymentMethods('?type=cart').then((resp) => {
        const { status, data = {} } = resp.data;
        const { items = [] } = data;
        if (status) {
          const enabledPaymentMethods = items
            .map((item) => (item.VALUE_EN || "").toLowerCase())
            .filter(Boolean);
            const paymentMethodsToKeep = this.paymentMethods.filter((method) => enabledPaymentMethods.includes(method.value));
            this.paymentMethods = paymentMethodsToKeep;
        }
      }).catch((error) => {
        console.log('getPaymentMethods error', error);
      });
    },
    getCmsSettings() {
      const branch = userService.getDeliveryBranch();
      const query = `?branchId=${branch.ID}`;
      EPharmacyService.getCmsSettings(query).then((resp) => {
        const { status } = resp.data;
        if (status) {
          const { items } = resp.data.data;
          let freeDelivery;
          let homeDelivery;
          let pickupAddress;
          let fastDeliveryCharges;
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
              case "Fast Delivery":
                fastDelivery = setting;
                break;
              case "Pick Up Address":
                pickupAddress = setting;
                break;
              // case "Fast Delivery":
              //   fastDeliveryCharges = setting;
              //   break;
              case "Fast Shipping Charges":
                fastDeliveryCharges = setting;
                this.deliverySettings.fastShippingCharges =
                  setting.VALUE_NUMERIC;
                break;
              // case "Pharmacy Latitude":
              //   pharmacyLatitude = setting;
              //   break;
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
          if (this.currentDeliveryAddress) this.getMyDistanceFromPharmacy();
          // if (pharmacyLatitude && pharmacyLongitude) {
          //   this.pharmacyAddress.lat = pharmacyLatitude.VALUE_NUMERIC || 0;
          //   this.pharmacyAddress.lng = pharmacyLongitude.VALUE_NUMERIC || 0;
          // }
          this.freeDeliveryAmount = freeDelivery.VALUE_NUMERIC;
          this.homeDeliveryDetail = homeDelivery || this.homeDeliveryDetail;
          this.regularPickupDetail = regularPickup || this.regularPickupDetail;
          this.pickupNowDetail = pickupNow || this.pickupNowDetail;
          this.fastDeliveryDetail = fastDelivery || this.fastDeliveryDetail;
          this.pickupAddress = pickupAddress || this.pickupAddress;
          this.fastDeliveryCharges = fastDeliveryCharges


          if (!this.isSelectedOrderModeAllowed()) {
            this.subDeliveryType = '';
          }
          this.getPharmacyAvailability();
        }
      });
    },
    getPharmacyAvailability() {
      const branch = userService.getDeliveryBranch();
      if (!branch || !branch.ID) {
        return;
      }
      const timezone = encodeURIComponent(
        this.browserTimezone ||
          Intl.DateTimeFormat().resolvedOptions().timeZone,
      );
      const query = `?branchId=${branch.ID}&timezone=${timezone}`;
      EPharmacyService.getPharmacyAvailability(query)
        .then((resp) => {
          const { status = false, data = {} } = resp.data || {};
          if (status) {
            this.pharmacyAvailability = {
              fastDelivery: !!data.fastDelivery,
              regularPickup: !!data.regularPickup,
            };
            if (!this.isSelectedOrderModeAllowed()) {
              this.subDeliveryType = '';
            }
          }
        })
        .catch(() => {
          this.pharmacyAvailability = {
            fastDelivery: null,
            regularPickup: null,
          };
        });
    },
    isDescriptionAvailable(description) {
      return Object.keys(description || {}).length && description.STATUS;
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
    isBuyXGetXOffer(product) {
      return product.OFFER_TYPE.match(/^BUY_(\d+)_GET_(\d+)$/)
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
    areBuyAndFreeProductsSame(product) {
      return product.BUY_PRODUCT_ID === product.FREE_PRODUCT_ID
    },
    getCart() {
      let query = this.getPersonalizeQuery(true);
      this.isLoading = true;
      EPharmacyService.getCart(query).then((resp) => {
        const { status, data = null } = resp.data;
        if (status && data) {
          let products = data.items;
          this.setOrderSummary(data.orderSummary);
          this.couponReserveMinutes = products[0].VALID_FOR_MINUTES;
          let count = 0;
          products.forEach((product) => {
            count += product.CART_QUANTITY;
          })
          this.setCart(count);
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
          if (!this.products.length) {
            this.showModal();
            this.clearCart();
          }

          setTimeout(() => {
            this.fireAddShippingInfoEvent();
          }, 1000);
        } else {
          this.showModal();
        }
      });
    },
    isUserPayingByWallet() {
      return this.order.paymentSubType === 'full' || this.order.paymentSubType === 'partial';
    },

    createOrder() {
      const branch = userService.getDeliveryBranch();
      const body = {
        ...this.order,
        delivery_method: this.deliveryType,
        order_mode: this.subDeliveryType,
        total_distance: !Number.isFinite(this.myDistanceFromPharmacy) ? 0 : this.myDistanceFromPharmacy,
        offset: this.getDeviceOffset(),
        branchId: branch.ID
      };
      // Add special_instructions if provided
      if (this.special_instructions) {
        body.special_instructions = this.special_instructions;
      }
      if (this.order.payment_method === "applepay" || this.order.payment_method === "googlepay") {
        body.payment_method = "hyperpay";
        body.payment_brand = this.order.payment_method.toUpperCase();
      } else if (this.order.payment_method === "hyperpay") {
        body.payment_brand = "CARD";
      }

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
      // append uploaded image file (field name required: pickup_delivery_image)
      if (this.pickupDeliveryImageFile) {
        formData.append('pickup_delivery_image', this.pickupDeliveryImageFile);
      }
      EPharmacyService.createOrder(formData).then((resp) => {
        const { status } = resp.data;
        if (status) {
          // const { session_id, success_url, failure_url, cancelled_url, checkout_url } = resp.data.data;
          const { checkout_url, COD_PAYMENT = false } = resp.data.data;
          this.clearCart();
          this.clearCartProducts();
          this.removeOrderData();
          if (this.order.payment_method === "tabby" && resp.data.data.configuration) {
            const configuration = resp.data.data.configuration;
            const availableProducts = configuration.available_products;
            const installments = availableProducts && availableProducts.installments;
            if (installments && installments.length > 0 && installments[0].web_url) {
              const tabbyWebUrl = installments[0].web_url;
              window.location.href = tabbyWebUrl;
              return;
            }
          } else if (checkout_url) {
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
            this.$router.push({ name: "Pharmacy Payment Success", query: { COD_PAYMENT } });
          }

          // if (session_id) {
          //   const query = {
          //     deliveryType: this.deliveryType,
          //     subDeliveryType: this.subDeliveryType,
          //     payment_method: this.order.payment_method,
          //     wallet_amount: this.order.customWalletAmount,
          //     paymentSubType: this.order.paymentSubType,
          //     session_id: session_id,
          //   };

          //   if (success_url) query.success_url = success_url;
          //   if (failure_url) query.failure_url = failure_url;
          //   if (cancelled_url) query.cancelled_url = cancelled_url;

          //   this.$router.push({ name: "Pharmacy Pay Now", query });
          // } else if (checkout_url) {
          //   window.location.href = checkout_url;
          // } else {
          //   this.$router.push({ name: "Order Success" });
          // }
        }
      });
    },



    // createOrder() {
    //   const body = {
    //     ...this.order,
    //     delivery_method: this.deliveryType,
    //     order_mode: this.subDeliveryType,
    //     total_distance: !Number.isFinite(this.myDistanceFromPharmacy) ? 0 : this.myDistanceFromPharmacy,
    //   };
    //   if (
    //     this.order.customWalletAmount &&
    //     this.order.payment_method === "wallet"
    //   ) {
    //     body.wallet_amount = this.order.wallet_amount;
    //   }
    //   if (body.couponDetail) {
    //     body["coupon_code"] = body.couponDetail.COUPON_CODE;
    //     delete body.couponDetail;
    //   }
    //   if (
    //     body.order_mode === "fast_delivery" ||
    //     body.order_mode === "pickup_now"
    //   ) {
    //     delete body.time;
    //     delete body.date;
    //   } else {
    //     body.time += `:00`;
    //   }
    //   const formData = new FormData();
    //   for (let key in body) {
    //     if (body[key]) {
    //       if (Array.isArray(body[key])) {
    //         body[key].map((i) => formData.append(key, i));
    //       } else {
    //         formData.append(key, body[key]);
    //       }
    //     }
    //   }
    //   EPharmacyService.createOrder(formData).then((resp) => {
    //     const { status } = resp.data;
    //     if (status) {
    //       const { checkout_url } = resp.data.data;
    //       this.clearCart();
    //       this.clearCartProducts();
    //       this.removeOrderData();
    //       if (checkout_url) {
    //         const query = {
    //           deliveryType: this.deliveryType,
    //           subDeliveryType: this.subDeliveryType,
    //           time: this.order.time,
    //           date: this.order.date,
    //           payment_method: this.payment_method,
    //           wallet_amount: this.order.customWalletAmount,
    //           paymentSubType: this.order.paymentSubType,
    //         };
    //         this.$router.push({ name: "Delivery Method", query });
    //         window.location.href = checkout_url;
    //       } else {
    //         this.$router.push({ name: "Pharmacy Payment Success" });
    //       }
    //     }
    //   });
    // },
    isAnyProductOutOfStock() {
      return this.cartProducts.some(
        (p) => p.PRODUCT_IS_NO_STOCK || p.IS_NO_STOCK
      );
    },
    isEligibleForFreeDelivery() {
      return (
        this.freeDeliveryAmount <= this.paymentSummary.totalAmount.amount
        && this.myDistanceFromPharmacy <= this.deliverySettings.baseDistance
      );
    },
    isProductOfferExpired(product) {
      return (product.OFFER_TYPE && product.OFFER_IS_ACTIVE == -1) || product.PRODUCT_STATUS === 0;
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
    isSelectedOrderModeAllowed() {
      let isAllowed = true;
      if (this.deliveryType === DELIVERY_TYPES.PICKUP) {
        if (this.subDeliveryType === ORDER_MODES.PICKUP_NOW && !this.isPickupNowAllowed()) {
          isAllowed = false;
        } else if (this.subDeliveryType === ORDER_MODES.REGULAR_PICKUP && !this.isRegularPickupAllowed()) {
          isAllowed = false;
        }
      } else {
        if (this.subDeliveryType === ORDER_MODES.NORMAL_DELIVERY && !this.isNormalDeliveryAllowed()) {
          isAllowed = false;
        } else if (this.subDeliveryType === ORDER_MODES.FAST_DELIVERY && !this.isFastDeliveryAllowed()) {
          isAllowed = false;
        }
      }

      return isAllowed;
    },
    hasSelectedOrderMode() {
      return !!this.subDeliveryType;
    },
    isAnyProductCouponExpired() {
      return this.cartProducts.some(p => this.isProductCouponExpired(p));
    },
    getCartCoupon() {
      EPharmacyService.getCartCoupon().then((resp) => {
        const { status, data } = resp.data;
        if (status && data) {
          this.cartCouponReserveTimestamp = data.RESERVED_AT;
          this.order.couponDetail = { ...data.COUPON, MIN_PURCHASE_AMOUNT: 1 };
          this.setOrderData(this.order);
          // this.updateCartCouponReserveInterval();
        } else {
          this.order.couponDetail = null;
          this.setOrderData(this.order);
        }
      })
    },
    updateCartCouponReserveInterval() {
      this.clearCartCouponReserveInterval();
      if (this.order.couponDetail) {
        this.cartCouponReserveInterval = setInterval(() => {
          const status = this.getCouponReservationStatus(this.cartCouponReserveTimestamp);
          if (!status.expired) {
            this.cartCouponReserveTimer = this.$t('couponExpiresInVTime', { time: status.remainingTime });
          } else {
            this.cartCouponReserveTimer = null;
            this.removeCartCouponLocally();
          }
        }, 1000);
      } else {
        this.removeCartCouponLocally();
      }
    },
    removeCartCouponLocally() {
      this.order.couponDetail = null;
      this.setOrderData(this.order);
    },
    clearCartCouponReserveInterval() {
      if (this.cartCouponReserveInterval) {
        clearInterval(this.cartCouponReserveInterval);
      }
    },
    getCouponReservationStatus(utcDateString) {
      const originalDate = new Date(utcDateString);
      const updatedDate = new Date(originalDate);
      updatedDate.setMinutes(
        updatedDate.getMinutes() + this.couponReserveMinutes
      );

      // Current local time
      const now = new Date();

      // Compare
      const isExpired = now > updatedDate;

      let remainingTime = "00:00:00";

      if (!isExpired) {
        const diffInMs = updatedDate.getTime() - now.getTime();

        const totalSeconds = Math.floor(diffInMs / 1000);

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        // Zero padding
        const formattedHours = String(hours).padStart(2, "0");
        const formattedMinutes = String(minutes).padStart(2, "0");
        const formattedSeconds = String(seconds).padStart(2, "0");

        remainingTime = `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
      }

      return {
        expired: isExpired,
        remainingTime // e.g. "01:30:59"
      };
    },
    handleCheckout() {
      const branch = userService.getDeliveryBranch();
      if (branch) {
        console.log(this.order.payment_method, 'this.order.payment_method')
        if(this.order.payment_method){
          if (this.hasSelectedOrderMode()) {
            if (!this.isAnyProductCouponExpired()) {
              if (!this.isAnyProductOutOfStock()) {
                if (!this.isAnyOfferNotAvailable()) {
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
                              }
                              // else if (
                              //   !this.isDateTimeWithinFiveDays(
                              //     this.order.date,
                              //     this.order.time
                              //   )
                              // ) {
                              //   this.warningToast(
                              //     this.$t("orderScheduleMustBeInside5Days")
                              //   );
                              // }
                              else if (!this.isWalletDataAvailable()) {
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
                  this.warningToast(this.$t('removeUnavailableOffersToProceed'));
                }
              } else {
                this.warningToast(this.$t("removeOutOfStockProducts"));
              }
            } else {
              this.warningToast(this.$t('removeExpiredCoupons'));
            }
          } else {
            this.warningToast(this.$t('orderModeRequire'));
          }
        }else {
          this.warningToast(this.$t('pleaseSelectPaymentMethodToProceed'));
        }
      } else {
        this.warningToast(this.$t('pleaseSelectBranch'));
      }
    },
    isWalletDataAvailable() {
      if (this.order.payment_method === "wallet") {
        if (!this.order.wallet_amount) {
          this.warningToast(this.$t("selectWalletAmount"));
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
      const branch = userService.getDeliveryBranch();
      const orderMode =
        this.deliveryType === "home_delivery" ? "delivery" : "pickup";
      const query = `?branchId=${branch.ID}&orderMode=${orderMode}`;
      EPharmacyService.getPharmacySchedule(query).then((resp) => {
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
          // this.getAvailableSlots();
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
        return (
          MIN_PURCHASE_AMOUNT <= this.paymentSummary.subTotalInclVat.amount
        );
      } else {
        return false;
      }
    },
    isCouponAlreadyUsed(product) {
      return product.COUPON_IS_ALREADY_USED;
    },
    isProductCouponExpired(product) {
      return !this.hasProductCoupon(product) && product.CART_COUPON_ID;
    },
    doesSpecialProductsExistAgainstFreeProduct(product) {
      return this.products.some(p => p.FREE_PRODUCT_ID === product.PRODUCT_ID);
    },
    canAddDeliveryAmountToWallet() {
      return this.order.wallet_amount < this.paymentSummary.totalAmount.amount && this.userWalletAmount > this.order.wallet_amount;
    },
    isDiscountProductAlreadyInTheCart(product) {
      return this.products.find((p) => p.PRODUCT_ID === product.FREE_PRODUCT_ID);
    },
    isPayingByWalletFullAmount() {
      return this.order.paymentSubType === 'full'
    },
    isProductOutOfStock(product) {
      return product.PRODUCT_IS_NO_STOCK || product.IS_NO_STOCK;
    },
    isCouponAppliedOnProduct(product) {
      if (!product.CART_COUPON_ID) {
        return false;
      } else {
        const isExpired = this.getCouponReservationStatus(product.CART_COUPON_RESERVATION_RESERVED_AT).expired;
        return product.CART_COUPON_ID && !isExpired;
      }
    },
    getCouponReservationStatus(utcDateString) {
      const originalDate = new Date(utcDateString);
      const updatedDate = new Date(originalDate);
      updatedDate.setMinutes(
        updatedDate.getMinutes() + this.couponReserveMinutes
      );

      // Current local time
      const now = new Date();

      // Compare
      const isExpired = now > updatedDate;

      let remainingTime = "00:00:00";

      if (!isExpired) {
        const diffInMs = updatedDate.getTime() - now.getTime();

        const totalSeconds = Math.floor(diffInMs / 1000);

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        // Zero padding
        const formattedHours = String(hours).padStart(2, "0");
        const formattedMinutes = String(minutes).padStart(2, "0");
        const formattedSeconds = String(seconds).padStart(2, "0");

        remainingTime = `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
      }

      return {
        expired: isExpired,
        remainingTime // e.g. "01:30:59"
      };
    },
    populateOrderMode() {
      const orderMode = userService.getOrderMode();
      this.deliveryType = orderMode;
    },
    onPageLoad() {
      this.subDeliveryType = '';
      this.fetchPaymentMethods();
      this.getCartCoupon();
      const branch = userService.getDeliveryBranch();
      if (branch) {
        this.populateOrderMode();
        this.resetDateTime(false);
        this.getPharmacySchedule();
        this.getPharmacyAvailability();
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
          this.getOrderSlots();
        }
        // if (query.time) {
        //   this.order.time = query.time;
        // }
        // if (query.date) {
        //   this.order.date = query.date;
        //   this.selectedDate = new Date(this.order.date);
        //   // this.getAvailableSlots();
        // }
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

        // this.getOrderSlots();
      } else {
        const orderMode = userService.getOrderMode();
        if (orderMode === DELIVERY_TYPES.HOME_DELIVERY) {
          this.warningToast(this.$t('pleaseSelectDeliveryAddress'));
        } else {
          this.warningToast(this.$t('pleaseSelectPickupBranch'));
        }
      }
    },
    isOfferNotAvailable(product) {
      return this.isBundleOffer(product) && !product.IS_OFFER_AVAILABLE_ON_BRANCH;
    },
    isAnyOfferNotAvailable() {
      return this.cartProducts.some(p => this.isOfferNotAvailable(p));
    }
  },
  mounted() {
    const orderMode = userService.getOrderMode();
    const branch = userService.getDeliveryBranch();
    if (orderMode) {
      if (branch) {
        this.onPageLoad();
      } else {
        this.warningToast(this.$t('pleaseSelectBranch'));
      }
    } else {
      this.warningToast(this.$t('pleaseSelectOrderMode'));
      this.navigateBack();
    }
  },
  computed: {
    ...mapGetters("pharmacy", ["orderData", 'orderMode', 'userLocation', 'deliveryBranch', 'deliveryAddress']),
    subDeliveryTypes() {
      return this.deliveryType === "pickup"
        ? [...this.pickupSubOptions]
        : [...this.homeDeliverySubOptions];
    },
    deliveryModeLabel() {
      if (this.isOrderModePickup()) {
        const branch = userService.getDeliveryBranch();
        return this.getLangSpecifiedString(branch.NAME_EN, branch.NAME_AR);
      } else {
        const address = userService.getDeliveryAddress();
        return address.ADDRESS;
      }
    },
    getPaymentMethods() {
      const paymentMethods = [...JSON.parse(JSON.stringify(this.paymentMethods))];
      console.log(paymentMethods, 'paymentMethods');
      if (this.isOrderModePickup()) {
        const index = paymentMethods.findIndex(method => method.value === PAYMENT_GATEWAYS.COD);
        if(index > -1) paymentMethods.splice(index, 1);
      } else {
        const index = paymentMethods.findIndex(method => method.value === PAYMENT_GATEWAYS.COP);
        if(index > -1) paymentMethods.splice(index, 1);
      }

      return paymentMethods;
    },
    isMyDistanceMoreThanMaxDistance() {
      return false;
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

        product["PRE_PRODUCT_COUPON_AFTER_DISCOUNT_AMOUNT"] = product["TOTAL_PRICE_AFTER_DISCOUNT"] - product['STOCK_VAT_AMOUNT'];

        product['PRICE_AFTER_COUPON'] = product["TOTAL_PRICE_AFTER_DISCOUNT"];

        if (this.isCouponAppliedOnProduct(product) && !this.isProductCouponExpired(product)) {
          let priceAfterCoupon = product.PRE_PRODUCT_COUPON_AFTER_DISCOUNT_AMOUNT;
          let couponDiscount = product.CART_COUPON_DISCOUNT;
          const couponType = product.CART_COUPON_TYPE;
          if (couponType === 'percentage') {
            couponDiscount = (priceAfterCoupon * (couponDiscount / 100));
          }
          priceAfterCoupon -= couponDiscount;

          product['PRICE_AFTER_COUPON'] = priceAfterCoupon;
          product['PRODUCT_COUPON_DISCOUNT_AMOUNT'] = couponDiscount;
          const stockVatAmount =
            (product.STOCK_VAT_PERCENTAGE ? product.STOCK_VAT_PERCENTAGE / 100
              : 0) * priceAfterCoupon;
          product['PRICE_AFTER_COUPON'] += stockVatAmount;
          product["STOCK_VAT_AMOUNT"] = stockVatAmount;
        }

        if (product.TOTAL_PRICE_AFTER_DISCOUNT < 0) {
          product.TOTAL_PRICE_AFTER_DISCOUNT = 0;
        }

        if (product.TOTAL_PRICE_WITHOUT_DISCOUNT < 0) {
          product.TOTAL_PRICE_WITHOUT_DISCOUNT = 0;
        }

        if (product.PRICE_AFTER_COUPON < 0) {
          product.PRICE_AFTER_COUPON = 0;
          product['PRODUCT_COUPON_DISCOUNT_AMOUNT'] = product["PRE_PRODUCT_COUPON_AFTER_DISCOUNT_AMOUNT"];
        }

        if (!product["STOCK_VAT_AMOUNT"]) {
          product["STOCK_VAT_AMOUNT"] = 0;
        }

        return product;
      })
    },
    // summaryItems() {
    //   let totalAmountExcelVat = 0;
    //   let totalVatAmount = 0;
    //   let couponDiscount = 0;
    //   this.cartProducts.forEach((product) => {
    //     let { PRE_PRODUCT_COUPON_AFTER_DISCOUNT_AMOUNT = 0, STOCK_VAT_AMOUNT = 0 } = product;
    //     totalAmountExcelVat += PRE_PRODUCT_COUPON_AFTER_DISCOUNT_AMOUNT;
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
    //     let totalCartAmount = 0;
    //     this.cartProducts.forEach((product) => {
    //       totalCartAmount += product.PRICE_AFTER_COUPON;
    //     })
    //     if (this.order.couponDetail.TYPE === "percentage") {
    //       couponDiscount = (totalCartAmount * this.voucherCashback) / 100;
    //     } else {
    //       couponDiscount = this.voucherCashback;
    //     }
    //   }

    //   if (this.isProductCouponAppliedOnAnyProduct()) {
    //     this.cartProducts.forEach((product) => {
    //       couponDiscount += product['PRODUCT_COUPON_DISCOUNT_AMOUNT'] || 0;
    //     })
    //   }

    //   this.paymentSummary.totalAmount.amount -= couponDiscount;
    //   this.paymentSummary.couponDiscount.amount = couponDiscount;

    //   let array = [];
    //   const paymentSummary = JSON.parse(JSON.stringify(this.paymentSummary));

    //   if (this.deliveryType == "home_delivery" && this.currentDeliveryAddress) {
    //     if (!this.isMyDistanceMoreThanMaxDistance) {
    //       if (!this.isEligibleForFreeDelivery()) {
    //         let deliveryAmount = this.subDeliveryType == "fast_delivery" ? this.deliverySettings.fastShippingCharges : this.deliverySettings.baseCost;
    //         if (
    //           this.myDistanceFromPharmacy > this.deliverySettings.baseDistance
    //         ) {
    //           const rem =
    //             this.myDistanceFromPharmacy -
    //             this.deliverySettings.baseDistance;
    //           const div = Math.ceil(rem / this.deliverySettings.radius);
    //           deliveryAmount +=
    //             div * this.deliverySettings.costIncrementByRadius;
    //         }

    //         paymentSummary.deliveryCharges.amount = deliveryAmount;
    //         // paymentSummary.deliveryCharges.amount = deliveryAmount + this.deliverySettings.shippingCharges;
    //       }
    //       // if (this.subDeliveryType == "fast_delivery") {
    //       //   paymentSummary.fastDeliveryCharges.amount =
    //       //     this.deliverySettings.fastShippingCharges;
    //       //   paymentSummary.totalAmount.amount +=
    //       //     paymentSummary.fastDeliveryCharges.amount;
    //       // } else {
    //       delete paymentSummary.fastDeliveryCharges;
    //       // }
    //       paymentSummary.totalAmount.amount +=
    //         paymentSummary.deliveryCharges.amount;
    //     } else {
    //       delete paymentSummary.deliveryCharges;
    //       delete paymentSummary.fastDeliveryCharges;
    //     }
    //   } else {
    //     delete paymentSummary.deliveryCharges;
    //     delete paymentSummary.fastDeliveryCharges;
    //   }

    //   if (this.isUserPayingByWallet()) {
    //     if (this.isPayingByWalletFullAmount()) {
    //       const orderTotalAmount = paymentSummary.totalAmount.amount;
    //       if (this.userWalletAmount >= orderTotalAmount) {
    //         this.order.wallet_amount = orderTotalAmount || this.order.wallet_amount;
    //       } else {
    //         this.order.wallet_amount = this.userWalletAmount || this.order.wallet_amount;
    //       }
    //     }
    //     paymentSummary.payingByWallet.amount = this.order.wallet_amount;
    //     paymentSummary.remainingAmount.amount =
    //       paymentSummary.totalAmount.amount -
    //       paymentSummary.payingByWallet.amount;
    //   } else {
    //     delete paymentSummary.payingByWallet;
    //     delete paymentSummary.remainingAmount;
    //   }

    //   this.paymentSummary.totalAmount.amount =
    //     paymentSummary.totalAmount.amount;

    //   array = Object.entries(paymentSummary).map(([key, value]) => ({
    //     title: key,
    //     amount: value.amount,
    //   }));
    //   array.pop();

    //   // // Show coupon discount if either cart coupon or product coupon is applied (or both)
    //   // const hasCartCoupon = this.isCouponApplied();
    //   // const hasProductCoupon = this.cartProducts.some(product =>
    //   //   this.isCouponAppliedOnProduct(product)
    //   // );

    //   // array = array.filter(item => {
    //   //   if (item.title === 'couponDiscount') {
    //   //     // Show coupon discount if amount > 0 and either cart or product coupon is applied
    //   //     if (item.amount <= 0 || (!hasCartCoupon && !hasProductCoupon)) {
    //   //       return false;
    //   //     }
    //   //   }
    //   //   return true;
    //   // });

    //   return array;
    // },
    isPrescriptionRequired() {
      return this.products.some(
        (i) => i.PRODUCT_PRESCRIPTION_REQUIRED || i.PRESCRIPTION_REQUIRED
      );
    },
    showPaymentMethodSection() {
      const partialCase = this.isUserPayingByWallet() && this.order.paymentSubType === 'partial' && +this.paymentSummary.totalAmount.amount > +this.order.customWalletAmount;
      const fullCase = this.isUserPayingByWallet() && this.order.paymentSubType === 'full' && +this.paymentSummary.totalAmount.amount > +this.userWalletAmount;
      const canShow = !this.isUserPayingByWallet() || (partialCase || fullCase);
      // if (canShow) {
      //   if (this.order.payment_method !== 'hyperpay' && this.order.payment_method !== 'tamara') {
      //     this.order.payment_method = 'hyperpay';
      //   }
      // } else {
      //   this.order.payment_method = 'wallet';
      // }
      if (canShow) {
        if (!["hyperpay", "tamara", "tabby", "cod", "applepay", "googlepay", 'cop'].includes(this.order.payment_method)) {
          // this.order.payment_method = "hyperpay";
        }
      } else {
        // this.order.payment_method = "wallet";
      }
      return canShow && !this.getLoading;
    },
    refreshGroup() {
      return [this.orderMode, this.userLocation, this.deliveryBranch, this.deliveryAddress];
    },
    showChangeBranchBtn() {
      const orderMode = userService.getOrderMode();
      return orderMode === DELIVERY_TYPES.PICKUP;
    },
    showChangeAddressBtn() {
      const orderMode = userService.getOrderMode();
      return orderMode === DELIVERY_TYPES.HOME_DELIVERY;
    },
  },
  watch: {
    refreshGroup() {
      this.onPageLoad();
    }
  }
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

  .delivery-mode-section {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1em;

    .heading {
      font-size: 20px;
      font-weight: 400;
      color: #1e445c;
      text-transform: capitalize;

    }

    .side-info {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1em;

      .change-hiperlink {
        color: #6ab654;
        font-size: 14px;
        font-weight: 400;
        text-decoration: underline;
        cursor: pointer;
      }
    }
  }

  span.amount {
    direction: ltr !important;
  }

  .change-options {
    width: 100%;

    .particular-btn {
      width: 100%;

      button {
        width: 100%;
        height: 40px;
        border: none;
        outline: none;
        color: white;
        background: #6ab654;
        border-radius: 5px;
      }
    }
  }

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
        /* gap: 2em; */

        .parent {
          border: 1px solid #e2e8f0;
          padding: 10px;
          border-radius: 15px;

          .attachment-section {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 1em;
            // border: 1px solid black;

            .attach-header {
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
                  display: flex;
                  align-items: end;
                  gap: 10px;
                  text-transform: capitalize;


                  .optional {
                    font-size: 14px;
                    font-weight: 400;
                    color: #808d9e;
                    margin: 0px;
                    // margin-left: 0.5em;
                  }
                }

                .description {
                  font-size: 14px;
                  font-weight: 400;
                  color: #808d9e;
                }
              }

              .right {
                width: 100%;

                .add-images-btn {
                  cursor: pointer;

                  label {
                    background: var(--theme-default);
                    // width: 175px;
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

            .attachment-images {
              width: 100%;
              background: #f9f9f9;
              padding: 1.3em;

              .images-wrapper {
                width: 100%;
                display: flex;
                gap: 1em;
                display: flex;
                align-items: center;
                justify-content: center;

                @media screen and (max-width: 390px) {
                  flex-wrap: wrap;
                }

                .particular-attachment {
                  width: 65px;
                  height: 75px;
                  position: relative;

                  .attach-image {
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
                    right: -257px;
                    top: -1.2em;
                    cursor: pointer;

                    img {
                      width: 100%;
                      height: 100%;
                    }
                  }
                }
              }
            }
          }
        }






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
            padding-bottom: 1rem;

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

                textarea {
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

            .textarea-option {
              width: 100%;
              height: auto;
              border-radius: 10px;
              display: flex;
              align-items: flex-start;

              .radio-field {
                width: 100%;

                textarea {
                  width: 100%;
                  min-height: 100px;
                  resize: vertical;
                  border: 1px solid #e2e8f0;
                  border-radius: 8px;
                  padding: 0.75em 1em;
                  font-size: 15px;
                  color: #1c1c27;
                  outline: none;
                  background: #fff;
                  transition: all 0.3s ease;
                  border-color: var(--theme-default);

                  &:focus {
                    border-color: var(--theme-default);
                    box-shadow: 0 0 0 2px rgba(106, 182, 84, 0.2);
                  }

                  &::placeholder {
                    color: #a0aec0;
                  }
                }
              }
            }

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
              overflow: hidden;
            }

            .method-logo img {
              max-width: 65%;
              max-height: 65%;
              object-fit: contain;
            }

            .method-logo.auto img {
              max-width: 30px;
              max-height: 30px;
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
            cursor: pointer;
            color: var(--theme-default);
            font-size: 16px;
            font-weight: 400;
          }
        }
      }

      .attachment-section {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 1em;

        .attach-header {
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

        .attachment-images {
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
