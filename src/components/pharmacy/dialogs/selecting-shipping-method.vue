<template>
  <div class="shipping-overlay">
    <div class="dialog" :class="{ 'short-dialog': keepDialogShort }">
      <div class="dialog__header">
        <div class="title-area">
          <h3>{{ $t('selectMethodTitle') }}</h3>
          <span class="notes">{{ $t('methodNote') }}</span>
        </div>
        <!-- <button class="icon-btn" aria-label="close" @click="handleCloseDialog"
          v-if="!isLoading && !isSubmissionLoading">
          <span class="close-icon" aria-hidden="true"></span>
        </button> -->
      </div>

      <div class="method-grid">
        <button type="button" class="method-card" :class="{ selected: selectedMode === deliveryTypes.HOME_DELIVERY }"
          @click="onSelectMode(deliveryTypes.HOME_DELIVERY)">
          <span class="icon home" aria-hidden="true"></span>
          <span class="label">{{ $t('homeDelivery') }}</span>
        </button>

        <button type="button" class="method-card" :class="{ selected: selectedMode === deliveryTypes.PICKUP }"
          @click="onSelectMode(deliveryTypes.PICKUP)">
          <span class="icon store" aria-hidden="true"></span>
          <span class="label">{{ $t('storePickup') }}</span>
        </button>
      </div>

      <div class="list-section" v-if="!isLoading">
        <div class="list-section__header">
          <span v-if="selectedMode === deliveryTypes.HOME_DELIVERY && isUserAuthenticated">{{
            $t('selectDeliveryAddress') }}</span>
          <span v-else-if="selectedMode === deliveryTypes.PICKUP" class="with-tip">
            {{ $t('selectBranchOptional') }}
            <span v-if="!branches.length" style="color: crimson;">{{ $t('noBranchesInCurrentLocation') }}</span>
          </span>
        </div>

        <div class="options" v-if="selectedMode === deliveryTypes.HOME_DELIVERY">
          <button v-for="(item, index) in addresses" :key="index" type="button" class="option"
            :class="{ selected: selectedAddress == item.ID }" @click="onSelectAddress(item)">
            <span class="left">
              <span class="pin" aria-hidden="true"></span>
              <span class="text" v-if="selectedMode === deliveryTypes.HOME_DELIVERY">
                {{ item.ADDRESS_NAME }} - {{ item.ADDRESS }}
              </span>
            </span>
            <!-- <span class="check" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M20 6L9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2" />
              </svg>
            </span> -->
          </button>
        </div>
        <div class="options" v-else>
          <button v-for="(item, index) in branches" :key="index" type="button" class="option"
            :class="{ selected: selectedBranch == item.ID }" @click="onSelectBranch(item)">
            <div class="upper-section">
              <span class="left">
                <span class="pin" aria-hidden="true"></span>
                <span class="text">
                  {{ getLangSpecifiedString(item.NAME_EN, item.NAME_AR) }}
                </span>
              </span>
              <span class="right">
                <div class="distance">
                  {{ item.DISTANCE_KM }} {{ $t('km') }}
                </div>
              </span>
            </div>
            <div class="lower-section">
              <span class="text">
                {{ getLangSpecifiedString(item.CITY.NAME_EN, item.CITY.NAME_AR) }}
              </span>
            </div>
            <!-- <span class="check" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M20 6L9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2" />
              </svg>
            </span> -->
          </button>
        </div>
      </div>

      <div v-if="(selectedMode === deliveryTypes.HOME_DELIVERY && !isLoading)" class="options auth-cta">
        <button type="button" class="option add-new" @click="goToAddAddress()">
          <span class="left">
            <span class="text">{{ $t('addNewAddress') }}</span>
          </span>
        </button>
        <button class="cta" type="button" @click="goToSignIn" v-if="!isUserAuthenticated">
          {{ $t('signinToViewAddress') }}
        </button>
      </div>

      <div class="loader-section" v-if="isLoading">
        <span class="loader"></span>
      </div>

      <div class="dialog__footer">
        <button class="cta" type="button" :disabled="!isValidForm()" @click="onSubmit" v-if="showConfirmBtn()">
          {{ $t('confirm') }}
        </button>
        <div class="loader-section" v-if="isSubmissionLoading">
          <span class="loader"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { DELIVERY_TYPES, ROUTE_NAMES } from '../../../constants/epharmacy';
import { EPharmacyService, userService } from '../../../services';
import { mapActions } from "vuex";
export default {
  name: 'SelectingShippingMethod',
  data() {
    return {
      selectedMode: DELIVERY_TYPES.HOME_DELIVERY,
      addresses: [],
      branches: [],
      selectedAddress: null,
      selectedBranch: null,
      userLocation: {
        lat: 0,
        long: 0
      },
      isLoading: false,
      isSubmissionLoading: false,
      pickupDistanceLimit: 0
    };
  },
  methods: {
    ...mapActions("pharmacy", [
      "setDeliveryAddress",
      "removeDeliveryAddress",
      "setDeliveryBranch",
      "removeDeliveryBranch",
      "setOrderMode",
      "removeOrderMode",
      'setUserLocation',
      'clearCart'
    ]),
    getUserAddresses() {
      this.isLoading = true;
      EPharmacyService.getUserAddresses().then((resp) => {
        const { status } = resp.data || {};
        if (status) {
          const { items = [] } = resp.data.data || {};
          this.addresses = items;
        }
      }).finally(() => {
        this.isLoading = false;
      })
    },
    getBranches() {
      if (this.userLocation.lat && this.userLocation.long) {
        this.fetchBranchesByCoords();
      } else if (navigator && navigator.geolocation) {
        this.getLocation();
      }
    },
    getLocation() {
      if (!navigator || !navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          const { latitude, longitude } = coords;
          this.userLocation.lat = latitude;
          this.userLocation.long = longitude;
          this.fetchBranchesByCoords();
        },
        (err) => {
          console.log(err, 'error');
          this.warningToast(this.$t('permissionNotGranted'));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    },
    fetchBranchesByCoords() {
      const { lat, long } = this.userLocation;
      const query = `?lat=${lat}&long=${long}`;
      this.isLoading = true
      EPharmacyService.getBranches(query)
        .then((resp) => {
          const { status, data = {} } = resp.data || {};
          if (status) {
            const { branches: items = [], pickup_distance = 0 } = data || {};
            this.branches = items.map(i => ({ ...i, DISTANCE_KM: i.DISTANCE_KM.toFixed(2) }));
            this.pickupDistanceLimit = pickup_distance;
          }
        }).finally(() => {
          this.isLoading = false;
        })
    },
    goToSignIn() {
      this.$router.push({ name: 'Login' });
      this.$emit('close');
    },
    goToAddAddress() {
      if (this.isUserAuthenticated) {
        this.navigateTo(ROUTE_NAMES.SELECT_LOCATION_MAP);
        this.toggleOrderModeDialog();
      } else {
        this.toggleAuthDialog();
      }
    },
    onSelectMode(mode) {
      this.selectedMode = mode;
      if (this.selectedMode === DELIVERY_TYPES.HOME_DELIVERY) {
        if (!this.addresses.length && this.isUserAuthenticated) this.getUserAddresses();
        // this.userLocation = { lat: 0, long: 0 };
        this.selectedBranch = null;
      } else {
        if (!this.branches.length) this.getBranches();
        this.selectedAddress = null;
      }
    },
    onSelectAddress(address) {
      const { ID } = address;
      this.selectedAddress = ID;
    },
    onSelectBranch(branch) {
      const { ID } = branch;
      if (this.selectedBranch == ID) {
        this.selectedBranch = null;
      } else {
        this.selectedBranch = ID;
      }
    },
    handleCloseDialog() {
      const isShippingInfoValid = this.isShippingInfoValid();
      if (isShippingInfoValid) {
        this.toggleOrderModeDialog();
      } else {
        this.navigateBack();
      }
    },
    isPickupBranchWithinRange(branch) {
      return this.pickupDistanceLimit >= branch.DISTANCE_KM;
    },
    async onSubmit() {
      if (this.isValidForm()) {
        if (this.selectedMode == DELIVERY_TYPES.HOME_DELIVERY) {
          const address = this.addresses.find(a => a.ID == this.selectedAddress);
          const centralizedBranch = await this.getCentralizedBranches(address);
          if (centralizedBranch) {
            if (typeof centralizedBranch !== 'number') {
              this.setDeliveryBranch(centralizedBranch);
            } else {
              userService.removeDeliveryBranch();
            }
            this.setDeliveryAddress(address);
            this.setOrderMode(this.selectedMode);
            this.toggleOrderModeDialog();
          } else {
            this.warningToast(this.$t('deliveryNotAvailableInYourArea'));
          }
        } else {
          const { lat, long } = this.userLocation;
          if (lat && long) this.setUserLocation(this.userLocation);
          const branch = this.branches.find(b => b.ID == this.selectedBranch);
          if (branch) {
            if (this.isPickupBranchWithinRange(branch)) {
              this.setDeliveryBranch(branch);
              this.setOrderMode(this.selectedMode);
              this.toggleOrderModeDialog();
              userService.removeDeliveryAddress();
            } else {
              const title = this.$t('pickupDistanceLimitWarning', { distance: this.pickupDistanceLimit });
              this.confirmModal(title, this.$t('yes'), this.$t('no')).then((confirm) => {
                if (confirm.value) {
                  this.setDeliveryBranch(branch);
                  this.setOrderMode(this.selectedMode);
                  this.toggleOrderModeDialog();
                  userService.removeDeliveryAddress();
                }
              })
            }
          } else {
            this.setOrderMode(this.selectedMode);
            this.removeDeliveryBranch();
            this.toggleOrderModeDialog();
            userService.removeDeliveryAddress();
          }
        }

      }
    },
    async getCentralizedBranches(address) {
      try {
        this.isSubmissionLoading = true;
        const { LATITUDE: lat, LONGITUDE: long } = address;
        let query = `?lat=${lat}&long=${long}&isCentralized=1`;
        const response = await EPharmacyService.getBranches(query);
        const { status = false, data = {} } = response.data || {};
        if (status) {
          const { branches: items = [] } = data || {};
          console.log(items, 'items');
          // this.pickupDistanceLimit = pickup_distance;
          if (items.length) {
            if (items.length == 1) {
              const branch = items[0];
              console.log(branch, 'branch');
              console.log(items.length, 'got into 1');
              if (branch.IS_CENTRALIZED) {
                return branch;
              } else {
                return null;
              }
            } else {
              return items.length;
            }
          } else {
            return null;
          }
        }
      } catch (error) {
        console.log(error, 'error fetching centralized branch');
        return null;
      } finally {
        this.isSubmissionLoading = false;
      }
    },
    isValidForm() {
      if (this.selectedMode === DELIVERY_TYPES.HOME_DELIVERY) {
        return !!this.selectedAddress;
      } else {
        return true;
      }
    },
    showConfirmBtn() {
      return (this.isUserAuthenticated || this.selectedMode === DELIVERY_TYPES.PICKUP) && !this.isSubmissionLoading;
    }
  },
  computed: {
    isUserAuthenticated() {
      return userService.isAuthenticatedUser();
    },
    keepDialogShort() {
      if (this.selectedMode === DELIVERY_TYPES.HOME_DELIVERY) {
        return !this.addresses.length;
      } else {
        return !this.branches.length;
      }
    },
    deliveryTypes() {
      return DELIVERY_TYPES
    }
  },
  mounted() {
    const selectedMode = userService.getOrderMode();
    const deliveryAddress = userService.getDeliveryAddress();
    const deliveryBranch = userService.getDeliveryBranch();
    if (selectedMode) this.selectedMode = selectedMode;
    if (this.selectedMode === DELIVERY_TYPES.HOME_DELIVERY) {
      if (deliveryAddress) this.selectedAddress = deliveryAddress.ID;
      if (this.isUserAuthenticated) this.getUserAddresses();
    } else {
      if (deliveryBranch) this.selectedBranch = deliveryBranch.ID;
      this.getBranches();
    }
  },
};
</script>

<style scoped lang="scss">
$green: #6ab654;
$ink: #2b4e66;
$border: #e6eaee;
$soft: #f4f6f8;

.loader-section {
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

.options {
  display: grid;
  gap: 10px;

  .option {
    width: 100%;
    background: #fff;
    border: 2px solid $border;
    border-radius: 12px;
    min-height: 52px;
    display: flex;
    flex-direction: column;
    padding: 10px 12px;
    cursor: pointer;

    .upper-section {
      width: 100%;
      display: flex;
      justify-content: space-between;

      .right-section {
        .distance {
          font-size: 12px;
        }
      }
    }

    .lower-section {
      display: flex;
      justify-content: flex-start;
      padding-left: 1.8rem;

      .text {
        color: #6AB654;
      }
    }

    .left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .pin {
      width: 20px;
      height: 20px;
      display: inline-flex;
      color: #9ca3af;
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

    .text {
      color: #1f2937;
      font-size: 14px;
    }

    .check {
      color: $green;
      opacity: 0;
      width: 20px;
      height: 20px;
    }

    .check svg {
      width: 100%;
      height: 100%;
    }

    &.selected {
      border-color: $green;
      background: rgba($green, 0.06);

      .pin {
        color: $green;
      }

      .check {
        opacity: 1;
      }
    }

    &.add-new {
      border-style: dotted;
      background: $soft;

      .plus {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 1px solid #D1D5DC;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        color: #64748b;
      }

      .text {
        color: #374151;
      }
    }
  }
}

.shipping-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 1000;

  .dialog {
    width: 420px;
    height: 80vh;
    background: #fff;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0, 0, 0, .15);
    display: flex;
    flex-direction: column;

    &.short-dialog {
      height: 340px;
    }

    .auth-cta {
      margin: 1rem;
    }

    &__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 16px 16px 0 16px;
      flex-shrink: 0;

      .title-area {
        display: flex;
        flex-direction: column;

        h3 {
          font-size: 18px;
          color: #111;
          margin: 0;
        }

        .notes {
          display: block;
          font-size: 12px;
          color: #6b7280;
          margin-top: 6px;
        }
      }

      .icon-btn {
        background: transparent;
        border: 0;
        font-size: 22px;
        line-height: 1;
        color: #6b7280;
        cursor: pointer;
        padding: 4px 6px;
        display: inline-flex;
        align-items: center;
        justify-content: center;

        .close-icon {
          width: 18px;
          height: 18px;
          display: inline-block;
          color: #99A1AF;
          /* base */
          background-color: currentColor;
          -webkit-mask-image: url('~@/assets/images/header/white-cross.svg');
          mask-image: url('~@/assets/images/header/white-cross.svg');
          -webkit-mask-repeat: no-repeat;
          -webkit-mask-position: center;
          -webkit-mask-size: contain;
          mask-repeat: no-repeat;
          mask-position: center;
          mask-size: contain;
        }

        &:hover .close-icon {
          color: #64748b;
        }
      }
    }

    .method-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      padding: 16px;
      flex-shrink: 0;

      .method-card {
        border: 2px solid $border;
        border-radius: 14px;
        height: 88px;
        background: #fff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        cursor: pointer;

        .icon {
          width: 28px;
          height: 28px;
          display: inline-flex;
          color: #9ca3af;
          /* base color */
          background-color: currentColor;
          -webkit-mask-repeat: no-repeat;
          -webkit-mask-position: center;
          -webkit-mask-size: contain;
          mask-repeat: no-repeat;
          mask-position: center;
          mask-size: contain;

          &.home {
            -webkit-mask-image: url('~@/assets/images/shipping-images/home-delivery.svg.svg');
            mask-image: url('~@/assets/images/shipping-images/home-delivery.svg.svg');
          }

          &.store {
            -webkit-mask-image: url('~@/assets/images/shipping-images/store.svg.svg');
            mask-image: url('~@/assets/images/shipping-images/store.svg.svg');
          }
        }

        .label {
          font-size: 14px;
          color: #101828;
          font-weight: 600;
        }

        &.selected {
          border-color: $green;
          background: rgba($green, 0.06);

          .icon {
            color: $green;
          }

          .label {
            color: $green;
            font-weight: 600;
          }
        }
      }
    }

    .list-section {
      padding: 0 16px 16px 16px;
      overflow-y: auto;
      flex: 1;

      &__header {
        font-size: 14px;
        color: #111827;
        font-weight: 600;
        margin: 6px 0 10px 0;

        .with-tip {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .tip {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          margin-left: 6px;
          border: 1px solid #cbd5e1;
          color: #64748b;
          font-size: 11px;
          cursor: default;
        }
      }
    }

    &__footer {
      padding: 14px 16px;
      flex-shrink: 0;
      border-top: 1px solid $border;
      background: #fff;
    }

    .cta {
      width: 100%;
      height: 46px;
      border: 0;
      border-radius: 999px;
      background: $green;
      color: #fff;
      font-size: 15px;
      cursor: pointer;

      &:disabled {
        background: gray;
      }
    }
  }
}

@media (max-width: 480px) {
  .shipping-overlay .dialog {
    width: 94vw;
  }
}

/* Confirmation Popup Styles */
.confirmation-popup {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
  border-radius: 20px;

  .confirmation-content {
    background: white;
    padding: 24px;
    border-radius: 14px;
    width: 332px;
    height: 191px;

    h4 {
      margin: 0 0 18px 0;
      font-size: 18px;
      font-weight: 400;
      color: #0A0A0A;
    }

    p {
      margin: 0 0 24px 0;
      font-size: 12px;
      color: #1C1C27;
      font-weight: 400;
      line-height: 1.4;
    }

    .confirmation-buttons {
      display: flex;
      gap: 30px;
      // justify-start;

      .btn {
        width: 120px;
        border: none;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 400;
        cursor: pointer;
        transition: all 0.2s;

        &.btn-secondary {
          background: white !important;
          border: 1px solid #6AB654 !important;
          color: #6AB654 !important;

          &:hover {
            background: #e5e7eb;
          }
        }

        &.btn-primary {
          background: $green;
          color: white;

          &:hover {
            background: darken($green, 10%);
          }
        }
      }
    }
  }
}
</style>



<!-- <style scoped lang="scss">
$green: #6ab654;
$ink: #2b4e66;
$border: #e6eaee;
$soft: #f4f6f8;

.loader-section {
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

.options {
  display: grid;
  gap: 10px;

  .option {
    width: 100%;
    background: #fff;
    border: 2px solid $border;
    border-radius: 12px;
    min-height: 52px;
    display: flex;
    flex-direction: column;
    padding: 10px 12px;
    cursor: pointer;

    .upper-section {
      width: 100%;
      display: flex;
      justify-content: space-between;

      .right-section {
        .distance {
          font-size: 12px;
        }
      }
    }

    .lower-section {
      display: flex;
      justify-content: flex-start;
      padding-left: 1.8rem;

      .text {
        color: #6AB654;
      }
    }

    .left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .pin {
      width: 20px;
      height: 20px;
      display: inline-flex;
      color: #9ca3af;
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

    .text {
      color: #1f2937;
      font-size: 14px;
    }

    .check {
      color: $green;
      opacity: 0;
      width: 20px;
      height: 20px;
    }

    .check svg {
      width: 100%;
      height: 100%;
    }

    &.selected {
      border-color: $green;
      background: rgba($green, 0.06);

      .pin {
        color: $green;
      }

      .check {
        opacity: 1;
      }
    }

    &.add-new {
      border-style: dotted;
      background: $soft;

      .plus {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 1px solid #D1D5DC;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        color: #64748b;
      }

      .text {
        color: #374151;
      }
    }
  }
}

.shipping-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 1000;

  .dialog {
    width: 420px;
    height: 80vh;
    background: #fff;
    border-radius: 20px;
    overflow: auto;
    box-shadow: 0 10px 30px rgba(0, 0, 0, .15);

    &.short-dialog {
      height: 340px;
    }

    .auth-cta {
      margin: 1rem;
    }

    &__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 16px 16px 0 16px;

      .title-area {
        display: flex;
        flex-direction: column;

        h3 {
          font-size: 18px;
          color: #111;
          margin: 0;
        }

        .notes {
          display: block;
          font-size: 12px;
          color: #6b7280;
          margin-top: 6px;
        }
      }

      .icon-btn {
        background: transparent;
        border: 0;
        font-size: 22px;
        line-height: 1;
        color: #6b7280;
        cursor: pointer;
        padding: 4px 6px;
        display: inline-flex;
        align-items: center;
        justify-content: center;

        .close-icon {
          width: 18px;
          height: 18px;
          display: inline-block;
          color: #99A1AF;
          /* base */
          background-color: currentColor;
          -webkit-mask-image: url('~@/assets/images/header/white-cross.svg');
          mask-image: url('~@/assets/images/header/white-cross.svg');
          -webkit-mask-repeat: no-repeat;
          -webkit-mask-position: center;
          -webkit-mask-size: contain;
          mask-repeat: no-repeat;
          mask-position: center;
          mask-size: contain;
        }

        &:hover .close-icon {
          color: #64748b;
        }
      }
    }

    .method-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      padding: 16px;

      .method-card {
        border: 2px solid $border;
        border-radius: 14px;
        height: 88px;
        background: #fff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        cursor: pointer;

        .icon {
          width: 28px;
          height: 28px;
          display: inline-flex;
          color: #9ca3af;
          /* base color */
          background-color: currentColor;
          -webkit-mask-repeat: no-repeat;
          -webkit-mask-position: center;
          -webkit-mask-size: contain;
          mask-repeat: no-repeat;
          mask-position: center;
          mask-size: contain;

          &.home {
            -webkit-mask-image: url('~@/assets/images/shipping-images/home-delivery.svg.svg');
            mask-image: url('~@/assets/images/shipping-images/home-delivery.svg.svg');
          }

          &.store {
            -webkit-mask-image: url('~@/assets/images/shipping-images/store.svg.svg');
            mask-image: url('~@/assets/images/shipping-images/store.svg.svg');
          }
        }

        .label {
          font-size: 14px;
          color: #101828;
          font-weight: 600;
        }

        &.selected {
          border-color: $green;
          background: rgba($green, 0.06);

          .icon {
            color: $green;
          }

          .label {
            color: $green;
            font-weight: 600;
          }
        }
      }
    }

    .list-section {
      padding: 0 16px 16px 16px;

      &__header {
        font-size: 14px;
        color: #111827;
        font-weight: 600;
        margin: 6px 0 10px 0;

        .with-tip {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .tip {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          margin-left: 6px;
          border: 1px solid #cbd5e1;
          color: #64748b;
          font-size: 11px;
          cursor: default;
        }
      }
    }

    &__footer {
      /* border-top: 1px solid $border; */
      padding: 14px 16px;
      /* background: #fafafa; */
    }

    .cta {
      width: 100%;
      height: 46px;
      border: 0;
      border-radius: 999px;
      background: $green;
      color: #fff;
      font-size: 15px;
      cursor: pointer;

      &:disabled {
        background: gray;
      }
    }
  }
}

@media (max-width: 480px) {
  .shipping-overlay .dialog {
    width: 94vw;
  }
}

/* Confirmation Popup Styles */
.confirmation-popup {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
  border-radius: 20px;

  .confirmation-content {
    background: white;
    padding: 24px;
    border-radius: 14px;
    width: 332px;
    height: 191px;

    h4 {
      margin: 0 0 18px 0;
      font-size: 18px;
      font-weight: 400;
      color: #0A0A0A;
    }

    p {
      margin: 0 0 24px 0;
      font-size: 12px;
      color: #1C1C27;
      font-weight: 400;
      line-height: 1.4;
    }

    .confirmation-buttons {
      display: flex;
      gap: 30px;
      justify-content: start;

      .btn {
        width: 120px;
        border: none;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 400;
        cursor: pointer;
        transition: all 0.2s;

        &.btn-secondary {
          background: white !important;
          border: 1px solid #6AB654 !important;
          color: #6AB654 !important;

          &:hover {
            background: #e5e7eb;
          }
        }

        &.btn-primary {
          background: $green;
          color: white;

          &:hover {
            background: darken($green, 10%);
          }
        }
      }
    }
  }
}
</style> -->