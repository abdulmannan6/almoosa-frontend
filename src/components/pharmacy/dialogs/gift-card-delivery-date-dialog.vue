<template>
  <div class="gift-card-delivery-overlay" @click.self="$emit('close')">
    <section class="gift-card-delivery-dialog" role="dialog" aria-modal="true">
      <button class="gift-card-delivery-dialog__close" type="button" aria-label="Close" @click="$emit('close')">
        <span></span>
        <span></span>
      </button>

      <form @submit.prevent="updateGiftCardDeliveryDate">
        <section class="gift-card-delivery-dialog__section">
          <h2>{{ $t('delivery-date') }}</h2>

          <div class="gift-card-delivery-dialog__radio-group">
            <label>
              <input type="radio" value="now" v-model="deliveryMode">
              <span>{{ $t('send-egift-now') }}</span>
            </label>
            <label>
              <input type="radio" value="future" v-model="deliveryMode">
              <span>{{ $t('send-egift-future') }}</span>
            </label>
          </div>
        </section>

        <section class="gift-card-delivery-dialog__section" v-if="deliveryMode === 'future'">
          <h3>{{ $t('choose-a-date') }}</h3>

          <div class="gift-card-date-options">
            <button
              type="button"
              v-for="option in deliveryDateOptions"
              :key="option.value"
              class="gift-card-date-option"
              :class="{ active: deliveryDate === option.value }"
              @click="selectDeliveryDate(option.value)"
            >
              <span class="gift-card-date-option__label">{{ option.label }}</span>
              <span class="gift-card-date-option__date">{{ option.dateLabel }}</span>
              <span class="gift-card-date-option__radio"></span>
            </button>
          </div>

          <span class="validation-error" v-if="errors.deliveryDate">{{ $t('field-required') }}</span>

          <div class="delivery-time-row" v-if="deliveryDate && deliveryTimeSlots.length">
            <button class="delivery-time-arrow prev" type="button" @click="scrollDeliveryTimes(-1)">
              <span></span>
            </button>
            <div class="delivery-time-slots">
              <button
                type="button"
                v-for="slot in visibleDeliveryTimeSlots"
                :key="slot.value"
                class="delivery-time-slot"
                :class="{ active: deliveryTime === slot.value }"
                @click="deliveryTime = slot.value"
              >
                {{ slot.label }}
              </button>
            </div>
            <button class="delivery-time-arrow next" type="button" @click="scrollDeliveryTimes(1)">
              <span></span>
            </button>
          </div>

          <div class="no-slots-found" v-else-if="deliveryDate">
            {{ $t('noSlotsFound') }}
          </div>

          <span class="validation-error" v-if="errors.deliveryTime">{{ $t('field-required') }}</span>
        </section>

        <button class="gift-card-delivery-dialog__submit" type="submit" :disabled="isUpdating">
          <i v-if="isUpdating" class="fa fa-spinner fa-spin"></i>
          <span v-else>{{ $t('update-gift-card') }}</span>
        </button>
      </form>
    </section>
  </div>
</template>

<script>
import { EPharmacyService } from '../../../services/e-pharmacy.service';

export default {
  name: 'gift-card-delivery-date-dialog',
  props: {
    giftCard: { type: Object, default: () => ({}) },
  },
  data() {
    return {
      deliveryMode: 'future',
      deliveryDate: '',
      deliveryTime: '',
      deliveryTimeStartIndex: 0,
      isUpdating: false,
      errors: {
        deliveryDate: false,
        deliveryTime: false,
      },
    };
  },
  computed: {
    purchasedGiftCardId() {
      return this.giftCard.PURCHASED_GIFT_CARD_ID
        || this.giftCard.PURCHASE_ID
        || this.giftCard.PURCHASED_ID
        || this.giftCard.ID;
    },
    deliveryDateOptions() {
      const today = new Date();

      return [0, 1, 2].map((dayOffset) => {
        const date = new Date(today);
        date.setDate(today.getDate() + dayOffset);

        return {
          label: dayOffset === 0
            ? this.$t('today')
            : dayOffset === 1
              ? this.$t('tomorrow')
              : date.toLocaleDateString('en-US', { weekday: 'long' }),
          dateLabel: date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
          value: this.formatDateValue(date),
        };
      });
    },
    deliveryTimeSlots() {
      if (!this.deliveryDate) return [];

      const todayValue = this.formatDateValue(new Date());
      const now = new Date();
      const startHour = this.deliveryDate === todayValue
        ? now.getHours() + (now.getMinutes() || now.getSeconds() || now.getMilliseconds() ? 1 : 0)
        : 0;

      return Array.from({ length: Math.max(24 - startHour, 0) }, (_, index) => {
        const hour = startHour + index;

        return {
          label: this.formatHourSlotLabel(hour),
          value: `${String(hour).padStart(2, '0')}:00`,
        };
      });
    },
    visibleDeliveryTimeSlots() {
      return this.deliveryTimeSlots.slice(this.deliveryTimeStartIndex, this.deliveryTimeStartIndex + 4);
    },
    selectedDeliveryDateTime() {
      if (this.deliveryMode === 'now') return null;
      if (!this.deliveryDate || !this.deliveryTime) return '';

      return `${this.deliveryDate} ${this.deliveryTime}:00`;
    },
  },
  watch: {
    giftCard: {
      immediate: true,
      handler() {
        this.setInitialDeliveryDate();
      },
    },
    deliveryMode() {
      this.errors.deliveryDate = false;
      this.errors.deliveryTime = false;
    },
  },
  methods: {
    setInitialDeliveryDate() {
      const rawDeliveryDate = this.giftCard.DELIVERY_DATE
        || this.giftCard.deliveryDate
        || this.giftCard.delivery_date
        || this.giftCard.SCHEDULE_DATE
        || this.giftCard.SCHEDULED_DATE
        || this.giftCard.scheduledDate
        || this.giftCard.scheduled_date
        || '';

      if (!rawDeliveryDate) {
        this.deliveryMode = 'now';
        this.deliveryDate = '';
        this.deliveryTime = '';
        return;
      }

      const parsedDate = new Date(rawDeliveryDate);
      if (Number.isNaN(parsedDate.getTime())) {
        this.deliveryMode = 'future';
        this.deliveryDate = '';
        this.deliveryTime = '';
        return;
      }

      this.deliveryMode = 'future';
      this.deliveryDate = this.formatDateValue(parsedDate);
      this.deliveryTime = `${String(parsedDate.getHours()).padStart(2, '0')}:00`;
      this.deliveryTimeStartIndex = Math.max(this.deliveryTimeSlots.findIndex(slot => slot.value === this.deliveryTime), 0);
    },
    formatDateValue(date) {
      const pad = value => String(value).padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    },
    formatHourSlotLabel(hour) {
      const normalizedHour = hour % 24;
      const period = normalizedHour >= 12 ? 'PM' : 'AM';
      const displayHour = normalizedHour % 12 || 12;

      return `${displayHour}:00 ${period}`;
    },
    selectDeliveryDate(value) {
      this.deliveryDate = value;
      this.deliveryTime = '';
      this.deliveryTimeStartIndex = 0;
      this.errors.deliveryDate = false;
      this.errors.deliveryTime = false;
    },
    scrollDeliveryTimes(direction) {
      const maxStartIndex = Math.max(this.deliveryTimeSlots.length - 4, 0);
      const nextIndex = this.deliveryTimeStartIndex + direction;

      this.deliveryTimeStartIndex = Math.min(Math.max(nextIndex, 0), maxStartIndex);
    },
    validateDeliveryDate() {
      this.errors.deliveryDate = this.deliveryMode === 'future' && !this.deliveryDate;
      this.errors.deliveryTime = this.deliveryMode === 'future' && !this.deliveryTime;

      return !this.errors.deliveryDate && !this.errors.deliveryTime;
    },
    getApiErrorMessage(err) {
      return err && err.response && err.response.data && err.response.data.message;
    },
    updateGiftCardDeliveryDate() {
      if (!this.validateDeliveryDate()) return;

      if (!this.purchasedGiftCardId) {
        this.failureToast(this.$t('error.somethingWentWrong'));
        return;
      }

      this.isUpdating = true;
      EPharmacyService.updateGiftCardDeliveryDate(this.purchasedGiftCardId, {
        DELIVERY_DATE: this.selectedDeliveryDateTime,
      }).then((resp) => {
        const { status = false, message = '' } = resp.data || {};
        if (!status) {
          throw new Error(message || this.$t('error.somethingWentWrong'));
        }

        this.successToast(message || this.$t('gift-card-delivery-date-updated'));
        this.$emit('updated');
      }).catch((err) => {
        this.failureToast(this.getApiErrorMessage(err) || (err && err.message) || this.$t('error.somethingWentWrong'));
      }).finally(() => {
        this.isUpdating = false;
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.gift-card-delivery-overlay {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(0, 0, 0, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.gift-card-delivery-dialog {
  width: 100%;
  max-width: 1020px;
  max-height: calc(100vh - 48px);
  border-radius: 22px;
  background: #ffffff;
  padding: 56px 50px 46px;
  position: relative;
  overflow-y: auto;

  &__close {
    position: absolute;
    top: 24px;
    right: 32px;
    width: 30px;
    height: 30px;
    border: 0;
    background: transparent;
    cursor: pointer;
    padding: 0;

    span {
      position: absolute;
      top: 14px;
      left: 3px;
      width: 24px;
      height: 3px;
      border-radius: 8px;
      background: #1e445c;

      &:first-child {
        transform: rotate(45deg);
      }

      &:last-child {
        transform: rotate(-45deg);
      }
    }
  }

  &__section {
    border-bottom: 1px solid #e7eef2;
    padding-bottom: 26px;
    margin-bottom: 40px;

    &:last-of-type {
      border-bottom: 0;
      padding-bottom: 0;
    }

    h2,
    h3 {
      margin: 0 0 24px;
      color: #1e445c;
      font-weight: 800;
      line-height: 1.15;
    }

    h2 {
      font-size: 26px;
    }

    h3 {
      font-size: 28px;
    }
  }

  &__radio-group {
    display: flex;
    flex-direction: column;
    gap: 20px;

    label {
      width: max-content;
      display: inline-flex;
      align-items: center;
      gap: 14px;
      color: #1e445c;
      font-size: 22px;
      font-weight: 500;
      cursor: pointer;
    }

    input {
      appearance: none;
      width: 26px;
      height: 26px;
      border: 1px solid #1e445c;
      border-radius: 50%;
      background: #ffffff;
      display: inline-grid;
      place-items: center;

      &:checked {
        border-color: #6ab654;
        background: #6ab654;

        &::after {
          content: "";
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #ffffff;
        }
      }
    }
  }

  &__submit {
    width: 480px;
    max-width: 100%;
    min-height: 82px;
    border: 2px solid #6ab654;
    border-radius: 100px;
    background: #ffffff;
    color: #6ab654;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 56px auto 0;
    font-size: 24px;
    font-weight: 800;
    cursor: pointer;

    &:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
  }
}

.gift-card-date-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 200px));
  gap: 20px;
  margin-bottom: 48px;
}

.gift-card-date-option {
  min-height: 100px;
  border: 1px solid #d8e2ea;
  border-radius: 22px;
  background: #ffffff;
  color: #1e445c;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 8px;
  padding: 20px 58px 20px 22px;
  position: relative;
  cursor: pointer;

  &.active {
    border: 2px solid #6ab654;
  }

  &__label {
    font-size: 22px;
    font-weight: 800;
  }

  &__date {
    color: #6b7f90;
    font-size: 18px;
    font-weight: 500;
  }

  &__radio {
    position: absolute;
    top: 22px;
    right: 22px;
    width: 24px;
    height: 24px;
    border: 2px solid #c9d7e2;
    border-radius: 50%;
    background: #ffffff;
  }

  &.active &__radio {
    border-color: #6ab654;
    background: #6ab654;

    &::after {
      content: "";
      position: absolute;
      top: 5px;
      left: 5px;
      width: 10px;
      height: 6px;
      border-left: 2px solid #ffffff;
      border-bottom: 2px solid #ffffff;
      transform: rotate(-45deg);
    }
  }
}

.delivery-time-row {
  display: grid;
  grid-template-columns: 50px 1fr 50px;
  align-items: center;
  gap: 20px;
}

.delivery-time-slots {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.delivery-time-slot {
  min-height: 62px;
  border: 1px solid #d8e2ea;
  border-radius: 20px;
  background: #ffffff;
  color: #1e445c;
  font-size: 20px;
  font-weight: 500;
  cursor: pointer;

  &.active {
    border-color: #6ab654;
    background: rgba(106, 182, 84, 0.1);
    color: #4a9632;
  }
}

.delivery-time-arrow {
  width: 50px;
  height: 50px;
  border: 0;
  border-radius: 50%;
  background: #6ab654;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  span {
    width: 14px;
    height: 14px;
    border-top: 4px solid #ffffff;
    border-right: 4px solid #ffffff;
    display: block;
  }

  &.prev span {
    transform: rotate(-135deg);
    margin-left: 5px;
  }

  &.next span {
    transform: rotate(45deg);
    margin-right: 5px;
  }
}

.validation-error {
  display: block;
  color: #ff3333;
  font-size: 13px;
  font-weight: 700;
  margin-top: 10px;
}

.no-slots-found {
  color: #6b7f90;
  font-size: 16px;
  font-weight: 700;
}

@media screen and (max-width: 768px) {
  .gift-card-delivery-dialog {
    padding: 54px 22px 34px;
  }

  .gift-card-date-options,
  .delivery-time-slots {
    grid-template-columns: 1fr;
  }

  .delivery-time-row {
    grid-template-columns: 42px 1fr 42px;
    gap: 10px;
  }

  .delivery-time-arrow {
    width: 42px;
    height: 42px;
  }
}
</style>
