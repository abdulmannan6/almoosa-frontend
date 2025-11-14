<template>
  <div class="shipping-overlay">
    <div class="dialog">
      <div class="dialog__header">
        <div class="title-area">
          <h3>{{ $t('selectMethodTitle') }}</h3>
          <span class="notes">{{ $t('methodNote') }}</span>
        </div>
        <button class="icon-btn" @click="$emit('close')" aria-label="close">
          <span class="close-icon" aria-hidden="true"></span>
        </button>
      </div>

      <div class="method-grid">
        <button type="button" class="method-card" :class="{ selected: selectedMethod === 'home' }"
          @click="selectMethod('home')">
          <span class="icon home" aria-hidden="true"></span>
          <span class="label">{{ $t('homeDelivery') }}</span>
        </button>

        <button type="button" class="method-card" :class="{ selected: selectedMethod === 'store' }"
          @click="selectMethod('store')">
          <span class="icon store" aria-hidden="true"></span>
          <span class="label">{{ $t('storePickup') }}</span>
        </button>
      </div>

      <div v-if="!isUserAuthenticated" class="auth-cta">
        <button class="cta" type="button" @click="goToSignIn">
          {{ $t('signInToViewBranches') }}
        </button>
      </div>

      <div class="list-section" v-if="isUserAuthenticated">
        <div class="list-section__header">
          <span v-if="selectedMethod === 'home'">{{ $t('selectDeliveryAddress') }}</span>
          <span v-else class="with-tip">
            {{ $t('selectBranchOptional') }}
            <span v-if="branches.length < 1" style="color: crimson;">{{ $t('noBranchesInCurrentLocation') }}</span>
          </span>
        </div>

        <div class="options">
          <button v-for="(item, idx) in activeList" :key="selectedMethod === 'home' ? (item.ID || idx) : idx" type="button" class="option"
            :class="{ selected: idx === activeIndex }" @click="selectItem(idx)">
            <span class="left">
              <span class="pin" aria-hidden="true"></span>
              <span class="text" v-if="selectedMethod === 'home'">
                {{ item.ADDRESS_NAME }} - {{ item.ADDRESS }}
              </span>
              <span class="text" v-else>
                {{ $i18n && $i18n.locale === 'ar' ? (item.NAME_AR || item.NAME_EN) : (item.NAME_EN || item.NAME_AR) }}
              </span>
            </span>
            <span class="check" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M20 6L9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2" />
              </svg>
            </span>
          </button>

          <button v-if="selectedMethod === 'home'" type="button" class="option add-new" @click="goToAddAddress()">
            <span class="left" >
              <span class="text">{{ $t('addNewAddress') }}</span>
            </span>
          </button>
        </div>

        <!-- Store pickup: loading/error helpers for geolocation -->
        <!-- <div v-if="selectedMethod === 'store' && fetchingBranches" class="info-text" aria-live="polite">
          Loading nearby branches...
        </div>
        <div v-if="selectedMethod === 'store' && locationError" class="info-text">
          <div class="mb8">{{ locationError }}</div>
          <button class="cta" type="button" @click="getLocation">Retry location</button>
        </div> -->
      </div>

      <div class="dialog__footer" v-if="isUserAuthenticated">
        <button class="cta" type="button" @click="confirm">
          {{ selectedMethod === 'store' ? $t('continue') : $t('confirm') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { EPharmacyService, userService } from '../../../services';
export default {
  name: 'SelectingShippingMethod',
  emits: ['close', 'confirm', 'add-address', 'select-method', 'select-address', 'select-branch'],
  data() {
    return {
      selectedMethod: 'home',
      addresses: [],
      branches: [],
      selectedAddressIndex: 0,
      selectedBranchIndex: 0,
      selectedDeliveryAddress: null,
      lat: null,
      long: null,
      fetchingBranches: false,
      locationError: null,
    };
  },
  computed: {
    isUserAuthenticated() {
      return userService.isAuthenticatedUser();
    },
    activeList() {
      return this.selectedMethod === 'home' ? this.addresses : this.branches;
    },
    activeIndex() {
      return this.selectedMethod === 'home' ? this.selectedAddressIndex : this.selectedBranchIndex;
    },
  },
  watch: {
    isUserAuthenticated(val) {
      if (val && this.selectedMethod === 'home' && (!this.addresses || this.addresses.length === 0)) {
        this.getUserAddresses();
      }
    }
  },
  mounted() {
    if (this.isUserAuthenticated && this.selectedMethod === 'home') {
      this.getUserAddresses();
    }
    // Initialize from stored delivery address if any
    this.selectedDeliveryAddress = userService.getDeliveryAddress();
  },
  methods: {
    getUserAddresses() {
      EPharmacyService.getUserAddresses().then((resp) => {
        const { status } = resp.data || {};
        if (status) {
          const { items = [] } = resp.data.data || {};
          this.addresses = items;
          // If a delivery address is already stored, preselect it
          if (this.selectedDeliveryAddress) {
            const idx = this.addresses.findIndex(a => a.ID === this.selectedDeliveryAddress.ID);
            if (idx !== -1) {
              this.selectedAddressIndex = idx;
            }
          }
        }
      })
    },

    // this is method for getting branches when i click on store
    // use current geolocation ONLY
    getBranches() {
      this.locationError = null;
      if (this.lat && this.long) {
        this.fetchBranchesByCoords(this.lat, this.long);
        return;
      }
      if (navigator && navigator.geolocation) {
        this.getLocation();
      }
    },
    getLocation() {
      if (!navigator || !navigator.geolocation) return;
      this.fetchingBranches = true;
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          this.lat = coords.latitude;
          this.long = coords.longitude;
          this.fetchBranchesByCoords(this.lat, this.long);
        },
        (err) => {
          this.fetchingBranches = false;
          this.locationError = (err && err.message) ? err.message : 'Location permission denied or unavailable';
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    },
    fetchBranchesByCoords(lat, longVal) {
      const query = new URLSearchParams({ lat, long: longVal }).toString();
      this.fetchingBranches = true;
      EPharmacyService.getBranches(query)
        .then((resp) => {
          const { status } = resp.data || {};
          if (status) {
            const { items = [] } = resp.data.data || {};
            this.branches = items;
          }
        })
        .catch(() => {
          this.locationError = 'Failed to load branches';
        })
        .finally(() => {
          this.fetchingBranches = false;
        })
    },
    selectItem(idx) {
      if (this.selectedMethod === 'home') {
        this.selectedAddressIndex = idx;
        const addr = this.addresses[idx];
        this.selectedDeliveryAddress = addr;
        this.$emit('select-address', addr);
      } else {
        this.selectedBranchIndex = idx;
        this.$emit('select-branch', this.branches[idx]);
      }
    },
    goToSignIn() {
      this.$router.push({ name: 'Login' });
      this.$emit('close');
    },
     goToAddAddress() {
      this.$router.push({ name: 'Select Location Map' });
      this.$emit('close');
    },
    selectMethod(m) {
      this.selectedMethod = m;
      this.$emit('select-method', m);
      if (m === 'home' && this.isUserAuthenticated && (!this.addresses || this.addresses.length === 0)) {
        this.getUserAddresses();
      }
      if (m === 'store') {
        this.getBranches();
      }
    },
    
    confirm() {
      const payload = {
        method: this.selectedMethod,
        value: this.selectedMethod === 'home' ? this.addresses[this.selectedAddressIndex] : this.branches[this.selectedBranchIndex],
      };
      // Persist selected delivery address like my-account behavior
      if (payload.method === 'home' && payload.value) {
        userService.setDeliveryAddress(payload.value);
      }
      this.$emit('confirm', payload);
    },
  },
};
</script>

<style scoped lang="scss">
$green: #6ab654;
$ink: #2b4e66;
$border: #e6eaee;
$soft: #f4f6f8;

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
    background: #fff;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0, 0, 0, .15);
   .auth-cta{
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
          color: #99A1AF; /* base */
          background-color: currentColor;
          -webkit-mask-image: url('~@/assets/images/header/white-cross.svg');
          mask-image: url('~@/assets/images/header/white-cross.svg');
          -webkit-mask-repeat: no-repeat; -webkit-mask-position: center; -webkit-mask-size: contain;
          mask-repeat: no-repeat; mask-position: center; mask-size: contain;
        }

        &:hover .close-icon { color: #64748b; }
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
    }
  }
}

@media (max-width: 480px) {
  .shipping-overlay .dialog {
    width: 94vw;
  }
}
</style>