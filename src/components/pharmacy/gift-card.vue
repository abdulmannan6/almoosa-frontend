<template>
  <article class="gift-card" :class="{ 'gift-card--owned': owned }">
    <img
      class="gift-card__banner"
      src="../../assets/images/pharmacy/gift-card-tamporary-pic.png"
      alt=""
    >

    <div class="gift-card__content">
      <div class="gift-card__details">
        <h3>{{ title }}</h3>
        <div class="gift-card__amount">
          <img src="../../assets/images/pharmacy/riyal-green.svg" alt="SAR">
          <span>{{ amount }}</span>
        </div>
      </div>

      <div class="gift-card__actions">
        <span class="gift-card__status" v-if="owned">ACTIVE</span>
        <button class="gift-card__button" type="button" v-else>
          Buy Now
        </button>

        <div class="gift-card__owned-actions" v-if="owned">
          <span>**** {{ code }}</span>
          <button type="button" aria-label="Copy gift card code">
            <i class="fa fa-clone"></i>
          </button>
          <button type="button" aria-label="Download gift card">
            <i class="fa fa-download"></i>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<script>
export default {
  name: 'gift-card',
  props: {
    title: {
      type: String,
      default: 'Elite Footwear',
    },
    amount: {
      type: [String, Number],
      default: 100,
    },
    owned: {
      type: Boolean,
      default: false,
    },
    code: {
      type: String,
      default: '8842',
    },
  },
};
</script>

<style lang="scss" scoped>
.gift-card {
  min-height: 154px;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 18px 30px rgba(30, 68, 92, 0.15);
  overflow: hidden;
  padding: 1rem 1rem 1.5rem 1rem;

  &__banner {
    width: 100%;
    height: 120px;
    border-radius: 7px;
    object-fit: cover;
    display: block;
  }

  &__content {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding-top: 10px;
  }

  &__details {
    min-width: 0;

    h3 {
      margin: 0 0 8px;
      color: #1e445c;
      font-size: 16px;
      font-weight: 700;
      line-height: 1.2;
    }
  }

  &__amount {
    display: flex;
    align-items: center;
    gap: .4rem;
    color: #6ab654;
    font-size: 20px;
    font-weight: 700;
    line-height: 1;

    img {
      width: 18px;
      height: 19px;
      margin-top: .5rem;
    }
  }

  &__actions {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: space-between;
    gap: 10px;
  }

  &__status {
    min-width: 62px;
    height: 20px;
    border-radius: 100px;
    background: #6ab654;
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 700;
  }

  &__button {
    min-width: 90px;
    height: 28px;
    border: 0;
    border-radius: 100px;
    background: #6ab654;
    color: #ffffff;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
  }

  &__owned-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #9fb3bd;
    font-size: 11px;

    button {
      width: 24px;
      height: 24px;
      border: 0;
      border-radius: 6px;
      background: rgba(106, 182, 84, 0.16);
      color: #6ab654;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
  }
}

@media screen and (max-width: 520px) {
  .gift-card {
    &__content {
      flex-direction: column;
    }

    &__actions {
      align-items: stretch;
      flex-direction: row;
    }

    &__owned-actions {
      margin-left: auto;
    }
  }
}
</style>
