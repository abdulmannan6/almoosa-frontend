<template>
  <div
    class="book-appointment-completion-conatiner page-body-container standard-width"
  >
    <b-card header-tag="div" no-body class="ash-card bg-tertiary card-rounded">
      <b-card-header class="bg-secondary">
        <div class="appointment-success-header">
          <div class="success-icon">
            <img src="../../assets/images/check-transparent.svg" alt="" />
          </div>
          <div class="success-message">
            <div class="success-message-text">
              {{ $t("bookAppointment.success") }}
            </div>
            <div class="success-message-info">
              {{ $t("bookAppointment.info") }}
            </div>
          </div>
        </div>
      </b-card-header>
      <b-card-body class="mt-0">
        <div class="appointment-success-body">
          <div class="appointment-detail">
            <div class="appointment-detail--type">
              <div class="appointment-detail--label">
                {{ $t("bookAppointment.appointment") }}
              </div>
              <div class="appointment-detail--value">
                {{
                  getBookingMethodDisplay
                    ? $t("bookAppointment." + getBookingMethodDisplay)
                    : ""
                }}
              </div>
            </div>
            <div class="appointment-detail--sepecialist">
              <div class="appointment-detail--label">
                {{ $t("bookAppointment.specialist") }}
              </div>
              <div class="appointment-detail--value">
                {{ getFullName(getBookingDoctor) }}
              </div>
            </div>
            <div class="appointment-detail--sepecialist">
              <div class="appointment-detail--label">
                {{ $t("bookAppointment.dateTime") }}
              </div>
              <div class="appointment-detail--value">
                {{
                  getLongDateFromDate(getBookingStartTime) +
                  " - " +
                  getTimeFromDate(getBookingStartTime, true) +
                  " - " +
                  getTimeFromDate(getBookingEndTime, true)
                }}
              </div>
            </div>
            <template v-if="false">
              <div class="appointment-detail--amount">
                <div class="appointment-detail--label">
                  {{ $t("bookAppointment.payment") }}
                  <div
                    class="reset-discount"
                    v-if="selectedDiscountType != ''"
                    @click="resetDiscount"
                  >
                    {{
                      selectedDiscountType == "promotion"
                        ? $t("promotions.removePromo")
                        : $t("promotions.clearSelection")
                    }}
                  </div>
                </div>
                <div class="appointment-detail--value d-flex">
                  {{ $t("sar") }} {{ translateNumber(getCalculatedAmount) }}
                </div>
              </div>
              <div class="appointment-detail--loyalty-promotion">
                <div class="appointment-detail--label">
                  {{ $t("promotions.loyaltyPoint") }}
                </div>
                <div class="appointment-detail--value">
                  {{ $t("promotions.loyaltyPointText") }}
                </div>
              </div>
            </template>
          </div>
          <div v-if="false" class="promotions-loyalty">
            <div
              class="promotions-loyalty-item"
              @click="setDiscount('loyalty')"
              :class="{
                active: selectedDiscountType == 'loyalty',
                disabled: !getUserInfo.loyality_points,
              }"
            >
              <div class="promotions-loyalty-item-icon">
                <img src="../../assets/images/badge.svg" alt="badge" />
                <span
                  v-if="selectedLoyaltyPoints != null"
                  class="number deducted font-danger"
                >
                  - {{ translateNumber(selectedLoyaltyPoints) }}
                </span>
              </div>
              <div class="promotions-loyalty-item-title">
                <span class="number">{{
                  translateNumber(getCalculatedLoyaltyPoints)
                }}</span>
                {{ $t("promotions.loyaltyPointCardTitle") }}
              </div>
              <div class="promotions-loyalty-item-info">
                {{ $t("promotions.loyaltyPointCardText") }}
              </div>
            </div>
            <div class="promotions-loyalty-separator">{{ $t("or") }}</div>
            <div
              class="promotions-loyalty-item"
              @click="setDiscount('promotion')"
              :class="{ active: selectedDiscountType == 'promotion' }"
            >
              <div class="promotions-loyalty-item-icon">
                <img
                  src="../../assets/images/announcement.svg"
                  alt="announcement"
                />
              </div>
              <div class="promotions-loyalty-item-title">
                <span class="number" v-if="selectedPromotion">
                  {{ translateNumber(selectedPromotion.discount_percent) }}%
                </span>
                {{
                  selectedPromotion
                    ? $t("promotions.promoCardTitle")
                    : $t("promotions.noPromo")
                }}
              </div>
              <div class="promotions-loyalty-item-info">
                {{ $t("promotions.promoCardText") }}
              </div>
            </div>
          </div>
        </div>
      </b-card-body>
    </b-card>
    <div class="row">
      <div class="col-md-12 button-group">
        <button
          class="btn btn-primary"
          @click="bookAppointment('payNow')"
          :disabled="isPayNowDisabled"
        >
          {{ $t("bookAppointment.payNow") }}
        </button>
        <button
          v-if="isPayLaterEnabled"
          class="btn btn-secondary"
          @click="bookAppointment('payLater')"
        >
          {{ $t("bookAppointment.payLater") }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { appointmentService, promotionService, systemConfigService } from "../../services";
import constants from "../../constants/constants";
export default {
  data() {
    return {
      selectedDiscountType: "",
      selectedPromotion: null,
      selectedLoyaltyPoints: null,
      promotionList: [],
      paymentAmountResponse: null,
      serviceBaseRate: null,
      paymentConfig: null,
      appointmentDetails: null,
      buttonRestrictionsConfig: null,
    };
  },
  mounted() {


    this.fetchAppointmentDetails();

    this.checkAccess();
    this.fetchPayLaterPopupConfig().then(() => {
      this.fetchButtonRestrictions();
    });
  },
  computed: {
    ...mapGetters("appointment", [
      "getBookingMethod",
      "getBookingDoctor",
      "getBookingDate",
      "getBookingTimeslot",
      "getBookingStartTime",
      "getBookingEndTime",
      "getBookingAmount",
      "getSelectedAppointment",
    ]),
    ...mapGetters("user", ["getUserInfo"]),
    getBookingMethodDisplay() {
      if (!this.getBookingMethod) {
        return "";
      }
      return this.getBookingMethod.toLowerCase();
    },
    getCalculatedAmount() {
      let actualAmount = this.getBookingAmount;
      if (this.selectedDiscountType == "promotion") {
        if (this.selectedPromotion) {
          let discount = this.selectedPromotion.discount_percent / 100;
          let discountedAmount = this.getBookingAmount * discount;
          actualAmount = this.getBookingAmount - discountedAmount;
        }
      } else if (this.selectedDiscountType == "loyalty") {
        let loyaltyAmount = this.getUserInfo.loyality_points / 2;
        if (loyaltyAmount > this.getBookingAmount) {
          actualAmount = 0;
        } else {
          actualAmount = Math.ceil(this.getBookingAmount - loyaltyAmount);
        }
      }
      return actualAmount;
    },
    getCalculatedLoyaltyPoints() {
      let loyaltyPoints = this.getUserInfo.loyality_points;
      if (this.selectedLoyaltyPoints) {
        loyaltyPoints -= this.selectedLoyaltyPoints;
      }
      return loyaltyPoints;
    },
    isPayLaterEnabled() {
      if (!this.paymentConfig) {
        return false;
      }
      const bookingMethod = this.getBookingMethod.toLowerCase();
      const configKey =
        bookingMethod === "online" || bookingMethod === "virtual"
          ? "remote"
          : "onsite";

      const methodConfig = this.paymentConfig[configKey];
      if (!methodConfig || !methodConfig.pay_later) {
        return false;
      }

      const isEnabled = methodConfig.pay_later.enabled === true;
      return isEnabled;
    },
    isPayNowDisabled() {
      if (!this.getBookingMethod) {
        return false;
      }
      
      const paymentCheck = this.checkPaymentRestrictions();
      return !paymentCheck.canPay;
    },
  },
  methods: {
    ...mapActions("appointment", [
      "resetBookAppointment",
      "setPaymentObject",
      "setSelectedAppointment",
      "setBookingAmount",
    ]),
    ...mapActions("promotion", ["setPromotionsList"]),
    ...mapActions("user", ["updateUserInfo"]),
    async fetchAppointmentDetails() {
      const appointmentId = this.getSelectedAppointment.id;
      if (!appointmentId) {
        console.warn("[BookAppointment] No appointment_id found to fetch details");
        return null;
      }
      try {
        const res = await appointmentService.getAppointmentById(appointmentId);
        const payload = res && res.data ? res.data : null;
        // Backend: { status: true, data: { ...appointment fields... } }
        const item = payload && payload.data ? payload.data : null;
        if (!item) {
          console.warn("[BookAppointment] No appointment details found in response", {
            raw: payload,
          });
          return null;
        }
        this.appointmentDetails = item;
        return item;
      } catch (e) {
        console.error("[BookAppointment] Failed to fetch appointment details", e);
        return null;
      }
    },
    fetchPromotionsList() {
      promotionService.fetchPromotions("?only_active=true").then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.promotionList = [...data];
            let userInfo = this.getUserInfo;
            let selectedPromotionIndex = data.findIndex(
              (x) => x.promo_code == userInfo.promo_code
            );
            let selectedPromotion = data[selectedPromotionIndex];
            if (selectedPromotion) {
              this.selectedDiscountType = "promotion";
              this.selectedPromotion = selectedPromotion;
            }
            this.setPromotionsList(this.promotionList);
          } else {
            this.failureToast(response.data.messsage);
          }
        },
        (error) => {
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        }
      );
    },
    checkAccess() {
      if (
        !(
          this.getBookingTimeslot &&
          this.getBookingEndTime &&
          this.getBookingStartTime &&
          this.getBookingDate &&
          this.getBookingDoctor &&
          this.getBookingMethod
        )
      ) {
        this.navigateTo("Doctor Details");
      }
    },
    fetchPayLaterPopupConfig() {
      return systemConfigService.fetchConfig("?title=PAYMENT_CONFIG").then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            let rawConfig = JSON.parse(data[0].value);
            let config = rawConfig.payment_config || rawConfig;
            this.paymentConfig = config;
            return config;
          } else {
            this.failureToast(response.data.messsage);
            return null;
          }
        },
        (error) => {
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
          return null;
        }
      );
    },
    async fetchButtonRestrictions() {
      if (!this.paymentConfig) {
        await this.fetchPayLaterPopupConfig();
      }
      
      if (this.paymentConfig && this.getBookingMethod) {
        const bookingMethod = this.getBookingMethod.toLowerCase();
        const configKey = (bookingMethod === 'online' || bookingMethod === 'virtual') ? 'remote' : 'onsite';
        
        if (this.paymentConfig[configKey] && this.paymentConfig[configKey].pay_now && this.paymentConfig[configKey].pay_now.button_restrictions) {
          this.buttonRestrictionsConfig = this.paymentConfig[configKey].pay_now.button_restrictions;
        }
      }
    },
    checkPaymentRestrictions() {
      let allowedMinutes = -30; 
      let bypassedDoctors = constants.bypassDoctorIds; 
      
      if (this.buttonRestrictionsConfig) {
        if (this.buttonRestrictionsConfig.enabled === false) {
          return {
            canPay: true,
            isBypassed: true,
            isAllowed: true,
            allowedMinutes: -30,
            bypassedDoctors: []
          };
        } else if (this.buttonRestrictionsConfig.enabled === true) {
          const windowMinutes = this.buttonRestrictionsConfig.window_minutes || 0;
          allowedMinutes = -windowMinutes;
          
          bypassedDoctors = this.buttonRestrictionsConfig.bypassed_doctors || [];
        }
      }
      
      const referenceDate = this.appointmentDetails && this.appointmentDetails.booked_date 
        ? this.appointmentDetails.booked_date 
        : this.getBookingStartTime;
      
      const isBypassed = this.isByPassAllowed(this.getBookingDoctor.id, bypassedDoctors);
      const isAllowed = this.isAllowedToPay(referenceDate, allowedMinutes);
      
      const canPay = isBypassed || isAllowed;
      
      return {
        canPay,
        isBypassed,
        isAllowed,
        allowedMinutes,
        bypassedDoctors
      };
    },
    showPayNowInstructions() {
      const bookingMethod = this.getBookingMethod.toLowerCase();
      const currentLang = this.$i18n.locale;
      const langKey = currentLang === "ar" ? "ar" : "en";
      const configKey =
        bookingMethod === "online" || bookingMethod === "virtual"
          ? "remote"
          : "onsite";

      if (!this.paymentConfig || !this.paymentConfig[configKey]) {
        this.navigateTo("Select Payment Method");
        return;
      }

      const payNowConfig = this.paymentConfig[configKey].pay_now;

      if (!payNowConfig || payNowConfig.enabled === false) {
        this.navigateTo("Select Payment Method");
        return;
      }

      let rawMessage =
        (langKey === "ar"
          ? payNowConfig.message_ar
          : payNowConfig.message_en) ||
        payNowConfig.message_en ||
        null;

      let messageHtml = "";
      if (Array.isArray(rawMessage)) {
        const messageList = rawMessage.filter((msg) => msg && msg.trim());

        if (messageList.length > 0) {
          messageHtml =
            "<ul class='swal2-list'>" +
            messageList
              .map((msg) => "<li>" + this.$sanitize(msg.trim()) + "</li>")
              .join("") +
            "</ul>";
        } else {
          messageHtml = this.$t("bookAppointment.instructions.point1");
        }
      } else if (typeof rawMessage === "string") {
        messageHtml = rawMessage;
      } else {
        messageHtml = this.$t("bookAppointment.instructions.point1");
      }

      this.successIconListModal(
        this.$t("bookAppointment.modal.confirmed"),
        messageHtml
      ).then((res) => {
        if (res.value) {
          this.navigateTo("Select Payment Method");
        }
      });
    },
    getRemainingMinutesUntilAppointment() {
      const now = this.moment().utcOffset(0, true);
      const appointmentTime = this.moment(this.getBookingStartTime).utc();
      const remainingMinutes = appointmentTime.diff(now, "minutes");
      return remainingMinutes;
    },
    async showPayLaterPopup() {
      if (!this.getBookingMethod) {
        console.error("[PayLater] getBookingMethod is null, cannot proceed");
        this.navigateTo("Upcoming Appointment");
        return;
      }

      const bookingMethod = this.getBookingMethod.toLowerCase();
      const currentLang = this.$i18n.locale;
      const langKey = currentLang === "ar" ? "ar" : "en";
      const configKey =
        bookingMethod === "online" || bookingMethod === "virtual"
          ? "remote"
          : "onsite";

      if (
        !this.paymentConfig ||
        !this.paymentConfig[configKey] ||
        !this.paymentConfig[configKey].pay_later
      ) {
        this.navigateTo("Upcoming Appointment");
        return;
      }

      const payLaterConfig = this.paymentConfig[configKey].pay_later;
      // IMPORTANT: urgency_text comes from backend config. Do not use any static fallback text.
      const urgencyText = this.paymentConfig.urgency_text || null;

      if (!payLaterConfig.enabled) {
        this.navigateTo("Upcoming Appointment");
        return;
      }

      const systemTime = this.moment();

      if (!this.appointmentDetails) {
        await this.fetchAppointmentDetails();
      }

      const startTimeFromApi = this.appointmentDetails.start_time;
      const bookingDateFromApi = this.appointmentDetails.booking_date;

      const startTimeSource = startTimeFromApi || this.getBookingStartTime;
      const appointmentStartTimeString = (startTimeSource || "").replace("Z", "");
      const appointmentStartTime = this.moment(
        appointmentStartTimeString,
        "YYYY-MM-DDTHH:mm:ss.SSS"
      );

      let bookingTime = null;
      if (bookingDateFromApi) {
        const bookedDateString = bookingDateFromApi.replace("Z", "");
        bookingTime = this.moment(bookedDateString, "YYYY-MM-DDTHH:mm:ss.SSS");
      }

      const bookingTimeConfig = payLaterConfig.booking_time;
      const appointmentTimeConfig = payLaterConfig.appointment_time;

      let messageToShow = null;
      let messageType = null;
      let windowMinutes = null;

      if (appointmentTimeConfig && appointmentTimeConfig.enabled) {
        const appointmentWindowMinutes = Number(appointmentTimeConfig.window_minutes) || 0;

        const appointmentDeadline = appointmentStartTime
          .clone()
          .subtract(appointmentWindowMinutes, "minutes");

        if (systemTime.isBefore(appointmentDeadline)) {
          messageToShow = appointmentTimeConfig;
          messageType = "appointment_time";
          windowMinutes = appointmentWindowMinutes;
        } else {
          if (!urgencyText) {
            console.warn(
              "[PayLater] Decision: urgency needed but urgency_text missing -> go to Pay Now"
            );
            this.navigateTo("Select Payment Method");
            return;
          }
          messageToShow = urgencyText;
          messageType = "urgency_text";
        }
      } else if (bookingTimeConfig && bookingTimeConfig.enabled) {
        const bookingWindowMinutes = Number(bookingTimeConfig.window_minutes) || 0;

        if (!bookingTime) {
          if (!urgencyText) {
            console.warn(
              "[PayLater] Decision: urgency needed but urgency_text missing -> go to Pay Now"
            );
            this.navigateTo("Select Payment Method");
            return;
          }
          messageToShow = urgencyText;
          messageType = "urgency_text";
        } else {
          const bookingDeadline = bookingTime
            .clone()
            .add(bookingWindowMinutes, "minutes");
          const appointmentWindowMinutes = bookingWindowMinutes;
          const appointmentDeadline = appointmentStartTime
            .clone()
            .subtract(appointmentWindowMinutes, "minutes");
          const isCloseToAppointment =
            !systemTime.isBefore(appointmentDeadline);

          if (isCloseToAppointment) {
            if (!urgencyText) {
              console.warn(
                "[PayLater] Decision: urgency needed but urgency_text missing -> go to Pay Now"
              );
              this.navigateTo("Select Payment Method");
              return;
            }
            messageToShow = urgencyText;
            messageType = "urgency_text";
          } else if (systemTime.isBefore(bookingDeadline)) {
            messageToShow = bookingTimeConfig;
            messageType = "booking_time";
            windowMinutes = bookingWindowMinutes;
          } else {
            if (!urgencyText) {
              console.warn(
                "[PayLater] Decision: urgency needed but urgency_text missing -> go to Pay Now"
              );
              this.navigateTo("Select Payment Method");
              return;
            }
            messageToShow = urgencyText;
            messageType = "urgency_text";
          }
        }
      }

      if (!messageToShow) {
        this.navigateTo("Upcoming Appointment");
        return;
      }

      const buildMessageHtml = (config, type, windowMins) => {
        let rawMessage = null;

        if (type === "urgency_text") {
          rawMessage =
            (langKey === "ar" ? config.message_ar : config.message_en) ||
            config.message_en ||
            null;
        } else {
          rawMessage =
            (langKey === "ar" ? config.message_ar : config.message_en) ||
            config.message_en ||
            null;
        }

        let html = "";
        if (Array.isArray(rawMessage)) {
          const messageList = rawMessage
            .filter((msg) => msg && msg.trim())
            .map((msg) => {
              if (windowMins !== null && windowMins !== undefined) {
                return msg.trim().replace(/{minutes}/g, windowMins);
              }
              return msg.trim();
            });

          if (messageList.length > 0) {
            html =
              "<ul class='swal2-list'>" +
              messageList
                .map((msg) => "<li>" + this.$sanitize(msg) + "</li>")
                .join("") +
              "</ul>";
          } else {
            html =
              "Dear Customer, if payment is not confirmed, the appointment will be automatically canceled.";
          }
        } else if (typeof rawMessage === "string") {
          if (windowMins !== null && windowMins !== undefined) {
            html = rawMessage.replace(/{minutes}/g, windowMins);
          } else {
            html = rawMessage;
          }
        } else {
          html =
            "Dear Customer, if payment is not confirmed, the appointment will be automatically canceled.";
        }

        return html;
      };

      const html = buildMessageHtml(messageToShow, messageType, windowMinutes);

      this.successIconListModal(
        this.$t("bookAppointment.modal.confirmed"),
        html
      ).then((res) => {
        if (messageType === "urgency_text" && res && res.value) {
          this.navigateTo("Select Payment Method");
          return;
        }

        if (res && res.value) {
          this.navigateTo("Upcoming Appointment");
          this.$nextTick(() => {
            if (bookingMethod !== "online" && bookingMethod !== "virtual") {
              this.checkAndDeductLoyaltyPoints();
              this.resetBookAppointment();
            }
          });
        }
      });
    },
    bookAppointment(method = "payLater") {
      if (!this.getBookingMethod) {
        console.error(
          "[BookAppointment] getBookingMethod is null, cannot proceed"
        );
        this.failureToast("Booking method is not available. Please try again.");
        return;
      }
      const paymentCheck = this.checkPaymentRestrictions();
      
      if (
        this.getBookingMethod.toLowerCase() == "online" &&
        !paymentCheck.canPay
      ) {
        this.failureToast(this.$t("cannotPayForTheAppointment"));
        return;
      }
      let promo = null;
      if (this.selectedDiscountType == "promotion" && this.selectedPromotion) {
        promo = this.selectedPromotion.promo_code;
      } else if (
        this.selectedDiscountType == "loyalty" &&
        this.selectedLoyaltyPoints
      ) {
        promo = "points";
      }

      if (method == "payNow") {
        if (this.paymentConfig) {
          this.showPayNowInstructions();
        } else {
          this.fetchPayLaterPopupConfig().then(() => {
            this.showPayNowInstructions();
          });
        }
      } else {
        if (this.paymentConfig) {
          this.showPayLaterPopup();
        } else {
          this.fetchPayLaterPopupConfig().then(() => {
            this.showPayLaterPopup();
          });
        }
      }
    },
    checkAndDeductLoyaltyPoints() {
      if (
        this.selectedLoyaltyPoints &&
        this.selectedDiscountType == "loyalty"
      ) {
        this.setBookingAmount(this.getCalculatedAmount);
        this.updateUserInfo({
          loyality_points:
            this.getUserInfo.loyality_points - this.selectedLoyaltyPoints,
        });
      }
      this.resetDiscount();
    },
    resetDiscount() {
      if (this.selectedDiscountType == "promotion") {
        this.updateUserInfo({ promo_code: "" });
        this.selectedPromotion = null;
      }
      this.selectedDiscountType = "";
      this.selectedLoyaltyPoints = null;
    },
    setDiscount(type) {
      if (type == "promotion") {
        if (this.selectedPromotion) {
          this.selectedDiscountType = type;
          this.selectedLoyaltyPoints = null;
        } else {
          this.inputIconModal(
            this.$t("promotions.addPromo"),
            this.$t("promotions.addPromoText"),
            "m-bell"
          ).then((modalValue) => {
            if (modalValue.dismiss) {
              return;
            }
            let code = modalValue.value;
            promotionService.applyPromotions(code).then(
              (response) => {
                if (response.data.status) {
                  this.selectedDiscountType = type;
                  this.selectedLoyaltyPoints = null;
                  this.selectedPromotion = response.data.data;
                  this.updateUserInfo({
                    promo_code: this.selectedPromotion.promo_code,
                  });
                } else {
                  this.failureToast(response.data.message);
                }
              },
              (error) => {
                if (!this.isAPIAborted(error))
                  this.failureToast(
                    error.response &&
                      error.response.data &&
                      error.response.data.message
                  );
              }
            );
          });
        }
      } else {
        this.selectedDiscountType = type;
        this.setPromotionLoyalty();
      }
    },
    setPromotionLoyalty() {
      if (this.selectedLoyaltyPoints == null) {
        let loyaltyAmount = this.getUserInfo.loyality_points / 2;
        if (loyaltyAmount > this.getBookingAmount) {
          this.selectedLoyaltyPoints = Math.ceil(this.getBookingAmount * 2);
        } else {
          this.selectedLoyaltyPoints = this.getUserInfo.loyality_points;
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.button-group {
  button {
    padding-block: 0.5rem;
    font-size: 1.125rem;
  }
}
.appointment-detail > * {
  margin-bottom: 2rem;
}
.page-body-container {
  padding-top: 2rem;
}
</style>