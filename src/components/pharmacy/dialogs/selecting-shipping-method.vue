<template>
  <div class="shipping-overlay">
    <div class="dialog" :class="{ 'dialog-height': !isUserAuthenticated }">
      <div class="dialog__header">
        <div class="title-area">
          <h3>{{ $t('selectMethodTitle') }}</h3>
          <span class="notes">{{ $t('methodNote') }}</span>
        </div>
        <button class="icon-btn" aria-label="close" @click="handleCloseDialog">
          <span class="close-icon" aria-hidden="true"></span>
        </button>
      </div>

      <!-- Branch Change Confirmation Popup -->
      <div v-if="showBranchChangeConfirmation" class="confirmation-popup">
        <div class="confirmation-content">
          <h4>{{ $t('branchChangeConfirmation') }}</h4>
          <p>{{ $t('branchChangeMessage') }}</p>
          <div class="confirmation-buttons">
            <button class="btn btn-secondary" @click="handleStayWithCurrentBranch">
              {{ $t('cancel') }}
            </button>
            <button class="btn btn-primary" @click="handleConfirmBranchChange">
              {{ $t('change') }}
            </button>
          </div>
        </div>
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

      <div v-if="!isUserAuthenticated && selectedMode === deliveryTypes.PICKUP" class="auth-cta">
        <button class="cta" type="button" @click="goToSignIn">
          {{ $t('signInToViewBranches') }}
        </button>
      </div>
       <div v-if="!isUserAuthenticated && selectedMode === deliveryTypes.HOME_DELIVERY" class="auth-cta">
        <button class="cta" type="button" @click="goToSignIn">
          {{ $t('signinToViewAddress') }}
        </button>
      </div>

      <div class="list-section" v-if="isUserAuthenticated && !isLoading ">
        <div class="list-section__header">
          <span v-if="selectedMode === deliveryTypes.HOME_DELIVERY">{{ $t('selectDeliveryAddress') }}</span>
          <span v-else class="with-tip">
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
            <span class="check" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M20 6L9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2" />
              </svg>
            </span>
          </button>

          <button type="button" class="option add-new" @click="goToAddAddress()">
            <span class="left">
              <span class="text">{{ $t('addNewAddress') }}</span>
            </span>
          </button>
        </div>
        <div class="options" v-else>
          <button v-for="(item, index) in branches" :key="index" type="button" class="option"
            :class="{ selected: selectedBranch == item.ID }" @click="onSelectBranch(item)">
            <span class="left">
              <span class="pin" aria-hidden="true"></span>
              <span class="text">
                {{ getLangSpecifiedString(item.NAME_EN, item.NAME_AR) }}
              </span>
            </span>
            <span class="check" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M20 6L9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      <div class="loader-section" v-if="isLoading">
        <span class="loader"></span>
      </div>

      <div class="dialog__footer" v-if="isUserAuthenticated">
        <button class="cta" type="button" :disabled="!isValidForm()" @click="onSubmit">
          {{ selectedMode === deliveryTypes.PICKUP ? $t('continue') : $t('confirm') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { DELIVERY_TYPES } from '../../../constants/epharmacy';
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
      showBranchChangeConfirmation: false,
      pendingBranchChange: null,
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
          this.warningToast('permissionNotGranted');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    },
    fetchBranchesByCoords() {
      const { lat, long } = this.userLocation;
      const query = new URLSearchParams({ lat, long }).toString();
      this.isLoading = true
      EPharmacyService.getBranches(query)
        .then((resp) => {
          const { status, data = {} } = resp.data || {};
          if (status) {
            const { items = [] } = data || {};
            this.branches = items;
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
      this.$router.push({ name: 'Select Location Map' });
      this.$emit('close');
    },
    onSelectMode(mode) {
      this.selectedMode = mode;
      if (this.selectedMode === DELIVERY_TYPES.HOME_DELIVERY) {
        if (!this.addresses.length && this.isUserAuthenticated) this.getUserAddresses();
        this.userLocation = { lat: 0, long: 0 };
        this.selectedBranch = null;
      } else {
        if (!this.branches.length && this.isUserAuthenticated) this.getBranches();
        this.selectedAddress = null;
      }
    },
    onSelectAddress(address) {
      const { ID } = address;
      this.selectedAddress = ID;
    },
    onSelectBranch(branch) {
      const { ID } = branch;
      
      // Check if user is changing from an already selected branch
      // Only show confirmation if there's a current branch AND it's different from the selected one
      if (this.selectedBranch && this.selectedBranch !== ID) {
        // Show confirmation popup
        this.pendingBranchChange = branch;
        this.showBranchChangeConfirmation = true;
      } else {
        // First time selection or same branch - no confirmation needed
        this.selectedBranch = ID;
      }
    },
    handleStayWithCurrentBranch() {
      // Hide popup and keep current branch
      this.showBranchChangeConfirmation = false;
      this.pendingBranchChange = null;
    },
    handleConfirmBranchChange() {
      // Clear cart and change branch
      this.clearCart();
      if (this.pendingBranchChange) {
        this.selectedBranch = this.pendingBranchChange.ID;
      }
      this.showBranchChangeConfirmation = false;
      this.pendingBranchChange = null;
    },
    handleCloseDialog() {
      // Check if user has made valid selections
      const orderMode = userService.getOrderMode();
      const deliveryAddress = userService.getDeliveryAddress();
      const deliveryBranch = userService.getDeliveryBranch();
      
      // Allow closing only if shipping method is properly configured
      if (orderMode && 
          ((orderMode === DELIVERY_TYPES.HOME_DELIVERY && deliveryAddress) || 
           (orderMode === DELIVERY_TYPES.PICKUP && deliveryBranch))) {
        this.toggleOrderModeDialog();
      } else {
        // Show warning that selection is mandatory
        this.warningToast('selectShippingMethod');
      }
    },
    async onSubmit() {
      if (this.isValidForm()) {
        if (this.selectedMode == DELIVERY_TYPES.HOME_DELIVERY) {
          const address = this.addresses.find(a => a.ID == this.selectedAddress);
          const isCentralized = await this.fetchCentralizedStatus(address);
          const updatedAddress = {
            ...address,
            IS_CENTRALIZED: typeof isCentralized === 'number' ? isCentralized : 0,
          };
          this.setDeliveryAddress(updatedAddress);
        } else {
          const { lat, long } = this.userLocation;
          console.log(this.userLocation, 'this.user location')
          if (lat && long) this.setUserLocation(this.userLocation);
          const branch = this.branches.find(b => b.ID == this.selectedBranch);
          if (branch) this.setDeliveryBranch(branch);
        }

        this.setOrderMode(this.selectedMode);
        this.toggleOrderModeDialog();
        if (this.$route.name !== 'Add To Cart') {
          this.$router.push({ name: 'Add To Cart' });
        }
      }
    },
    async fetchCentralizedStatus(address) {
      if (!address || !address.LATITUDE || !address.LONGITUDE) {
        return null;
      }

      const query = new URLSearchParams({
        lat: address.LATITUDE,
        long: address.LONGITUDE,
      }).toString();

      try {
        const response = await EPharmacyService.getBranches(query);
        const { status, data = {} } = response.data || {};
        if (status) {
          const { items = [] } = data;
          const centralizedBranch = items.find(
            (item) => Number(item.IS_CENTRALIZED) === 1
          );

          if (centralizedBranch) {
            return Number(centralizedBranch.IS_CENTRALIZED);
          }
        }
      } catch (error) {
        console.error('Error while fetching centralized branch', error);
      }

      return null;
    },
    isValidForm() {
      if (this.selectedMode === DELIVERY_TYPES.HOME_DELIVERY) {
        return !!this.selectedAddress;
      } else {
        return true;
      }
    }
  },
  computed: {
    isUserAuthenticated() {
      return userService.isAuthenticatedUser();
    },
    deliveryTypes() {
      return DELIVERY_TYPES
    }
  },
  mounted() {
    if (this.isUserAuthenticated) {
      const selectedMode = userService.getOrderMode();
      const deliveryAddress = userService.getDeliveryAddress();
      const deliveryBranch = userService.getDeliveryBranch();
      if (selectedMode) this.selectedMode = selectedMode;
      if (this.selectedMode === DELIVERY_TYPES.HOME_DELIVERY) {
        if (deliveryAddress) this.selectedAddress = deliveryAddress.ID;
        this.getUserAddresses();
      } else {
        if (deliveryBranch) this.selectedBranch = deliveryBranch.ID;
        this.getBranches();
      }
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
        &.dialog-height {
       height: 270px;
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
          align-items: center;
          justify-content: space-between;
          padding: 10px 12px;
          cursor: pointer;

          .left {
            display: inline-flex;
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
    }

    &__footer {
      border-top: 1px solid $border;
      padding: 14px 16px;
      background: #fafafa;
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
          background:white !important;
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