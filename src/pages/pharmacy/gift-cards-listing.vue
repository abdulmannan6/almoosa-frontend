<template>
  <main class="gift-cards-listing">
    <section class="wallet-card">
      <div class="wallet-card__content">
        <p>WALLET AMOUNT</p>
        <div class="wallet-card__amount">
          <img src="../../assets/images/pharmacy/riyal-green.svg" alt="SAR">
          <span>100</span>
        </div>
      </div>

      <button class="wallet-card__icon" type="button" aria-label="Wallet">
        <img src="../../assets/images/pharmacy/gift-card-blue-bg-wallet-icon.svg" alt="">
      </button>

      <form class="wallet-card__form">
        <label for="vault-code">ENTER VAULT CODE</label>
        <div>
          <input id="vault-code" type="text" placeholder="XXXX-XXXX-XXXX">
          <button type="button">Redeem</button>
        </div>
      </form>
    </section>

    <section class="gift-card-section">
      <div class="gift-card-section__header">
        <h2>Your Collection</h2>
      </div>

      <div class="gift-card-grid">
        <GiftCard title="Nike Store" amount="100" owned code="8842" />
        <GiftCard title="Nike Store" amount="100" owned code="8842" />
      </div>

      <button class="view-all" type="button">View All</button>
    </section>

    <section class="gift-card-section">
      <div class="gift-card-section__header">
        <h2>Available Gift Card</h2>
      </div>

      <div class="gift-card-grid">
        <GiftCard title="Elite Footwear" amount="100" />
        <GiftCard title="Elite Footwear" amount="300" />
        <GiftCard title="Elite Footwear" amount="400" />
        <GiftCard title="Elite Footwear" amount="500" />
      </div>

      <button class="view-all" type="button">View All</button>
    </section>
  </main>
</template>

<script>
import GiftCard from '../../components/pharmacy/gift-card.vue';

export default {
  name: 'gift-cards-listing',
  components: {
    GiftCard,
  },
};
</script>

<style lang="scss" scoped>
.gift-cards-listing {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem 0 3rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.wallet-card {
  min-height: 236px;
  border-radius: 18px;
  background: #1e445c;
  box-shadow: 0 16px 28px rgba(30, 68, 92, 0.2);
  padding: 32px 48px 34px;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 28px 36px;
  color: #ffffff;

  &__content {
    p {
      margin: 0 0 12px;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0;
    }
  }

  &__amount {
    display: flex;
    align-items: center;
    gap: 14px;
    color: #6ab654;
    font-size: 58px;
    font-weight: 700;
    line-height: 1;

    img {
      width: 50px;
      height: 54px;
    }
  }

  &__icon {
    align-self: center;
    width: 74px;
    height: 64px;
    border: 0;
    background: transparent;
    cursor: pointer;
    padding: 0;

    img {
      width: 100%;
      height: 100%;
      display: block;
    }
  }

  &__form {
    grid-column: 1 / -1;

    label {
      display: block;
      margin-bottom: 10px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0;
    }

    div {
      display: grid;
      grid-template-columns: 1fr 132px;
      gap: 48px;
    }

    input {
      width: 100%;
      height: 56px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 100px;
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      padding: 0 28px;
      outline: none;

      &::placeholder {
        color: rgba(255, 255, 255, 0.32);
      }
    }

    button {
      height: 56px;
      border: 0;
      border-radius: 100px;
      background: #6ab654;
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
  }
}

.gift-card-section {
  display: flex;
  flex-direction: column;
  gap: 18px;

  &__header {

    h2 {
      margin: 0;
      color: #1e445c;
      font-size: 24px;
      font-weight: 700;
    }
  }
}

.gift-card-grid {
  // display: grid;
  // grid-template-columns: repeat(2, minmax(0, 1fr));
  // gap: 28px 34px;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(24rem, 1fr));
    gap: 1.5rem;
}

.view-all {
  align-self: center;
  border: 0;
  background: transparent;
  color: #6ab654;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

@media screen and (max-width: 768px) {
  .wallet-card {
    padding: 28px;

    &__form {
      div {
        grid-template-columns: 1fr;
        gap: 14px;
      }
    }
  }

  .gift-card-grid {
    grid-template-columns: 1fr;
  }
}

@media screen and (max-width: 520px) {
  .gift-cards-listing {
    padding-top: 1rem;
  }

  .wallet-card {
    grid-template-columns: 1fr;
    border-radius: 14px;
    padding: 24px;

    &__icon {
      display: none;
    }

    &__content {
      p {
        font-size: 16px;
      }
    }

    &__amount {
      font-size: 44px;

      img {
        width: 38px;
        height: 41px;
      }
    }
  }

  .gift-card-section {
    &__header {
      padding: 0;

      h2 {
        font-size: 20px;
      }
    }
  }
}
</style>
