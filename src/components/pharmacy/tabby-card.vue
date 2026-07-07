<!-- components/TabbyPromoSnippet.vue -->
<template>
  <div class="tabby-wrapper">
    <div :key="renderKey" :id="containerId"></div>
  </div>
</template>

<script>
const TABBY_PROMO_SCRIPT = 'https://checkout.tabby.ai/tabby-promo.js';

export default {
  name: 'TabbyPromoSnippet',
  props: {
    price: {
      type: [Number, String],
      required: true,
    },
    currency: {
      type: String,
      default: 'SAR',
    },
    lang: {
      type: String,
      default: 'en',
    },
    source: {
      type: String,
      default: 'cart', // product | cart
    },
    // publicKey: {
    //   type: String,
    //   default: process.env.TABBY_PUBLIC_KEY,
    // },
    // merchantCode: {
    //   type: String,
    //   default: process.env.TABBY_MERCHANT_CODE,
    // },
  },

  data() {
    return {
      containerId: `tabby-promo-${this._uid}`,
      renderKey: 0,
      renderTimer: null,
      publicKey: process.env.VUE_APP_TABBY_PUBLIC_KEY,
      merchantCode: process.env.VUE_APP_TABBY_MERCHANT_CODE
    };
  },

  mounted() {
    this.loadTabbyScript();
  },

  beforeDestroy() {
    clearTimeout(this.renderTimer);
  },

  watch: {
    price() {
      this.scheduleRender();
    },
    currency() {
      this.scheduleRender();
    },
    lang() {
      this.scheduleRender();
    },
    source() {
      this.scheduleRender();
    },
  },

  methods: {
    loadTabbyScript() {
      if (window.TabbyPromo) {
        this.renderPromo();
        return;
      }

      const existingScript = document.querySelector(
        `script[src="${TABBY_PROMO_SCRIPT}"]`
      );

      if (existingScript) {
        existingScript.addEventListener('load', this.renderPromo);
        return;
      }

      const script = document.createElement('script');
      script.src = TABBY_PROMO_SCRIPT;
      script.async = true;
      script.onload = this.renderPromo;

      document.body.appendChild(script);
    },

    scheduleRender() {
      clearTimeout(this.renderTimer);

      this.renderTimer = setTimeout(() => {
        this.renderKey += 1;

        this.$nextTick(() => {
          this.renderPromo();
        });
      }, 300);
    },

    renderPromo() {
      if (!window.TabbyPromo) return;

      const price = Number(this.price);

      if (!price || price <= 0) return;

      const container = document.getElementById(this.containerId);

      if (!container) return;

      container.innerHTML = '';

      console.log(this.publicKey, 'public key');
      console.log(this.merchantCode, 'merchant code');

      new window.TabbyPromo({
        selector: `#${this.containerId}`,
        currency: this.currency,
        price: price.toFixed(2),
        lang: this.lang === 'ar' ? 'ar' : 'en',
        source: this.source,
        publicKey: this.publicKey,
        merchantCode: this.merchantCode,
      });
    },
  },
};
</script>

<style scoped>
.tabby-wrapper {
  margin-top: 16px;
  margin-bottom: 16px;
}
</style>
