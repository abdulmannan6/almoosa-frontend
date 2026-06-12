<!-- components/TabbyPromoSnippet.vue -->
<template>
  <div class="tabby-wrapper">
    <div :id="containerId"></div>
  </div>
</template>

<script>
import {userService} from '../../services/user.service.js';
export default {
  name: 'TabbyCard',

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
    publicKey: {
      type: String,
      default: process.env.VUE_APP_TABBY_PUBLIC_KEY,
    },
    merchantCode: {
      type: String,
      default: process.env.VUE_APP_TABBY_MERCHANT_CODE,
    },
  },

  data() {
    return {
      containerId: `tabby-promo-${this._uid}`,
    };
  },

  mounted() {
    this.loadTabbyScript();
  },

  watch: {
    price() {
      this.reloadPromo();
    },
    lang() {
      this.reloadPromo();
    },
    currency() {
      this.reloadPromo();
    },
  },

  methods: {
    loadTabbyScript() {
      if (window.TabbyPromo) {
        this.renderPromo();
        return;
      }

      const existingScript = document.querySelector(
        'script[src="https://checkout.tabby.ai/tabby-promo.js"]'
      );

      if (existingScript) {
        existingScript.addEventListener('load', this.renderPromo);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.tabby.ai/tabby-promo.js';
      script.async = true;
      script.onload = this.renderPromo;

      document.body.appendChild(script);
    },

    reloadPromo() {
      this.$nextTick(() => {
        const el = document.getElementById(this.containerId);
        if (el) el.innerHTML = '';

        this.loadTabbyScript();
      });
    },

    renderPromo() {
      if (!window.TabbyPromo || !this.price) return;

      new window.TabbyPromo({
        selector: `#${this.containerId}`,
        currency: 'SAR',
        price: Number(this.price).toFixed(2),
        lang: userService.getStoredLang(),
        publicKey: process.env.TABBY_PUBLIC_KEY,
        merchantCode: process.env.TABBY_MERCHANT_CODE,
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