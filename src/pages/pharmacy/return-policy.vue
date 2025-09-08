<template>
  <div class="main">
    <div class="back-navigation" @click="goBack()">
      <div class="arrow-icon">
        <img src="../../assets/images/pharmacy/chevron_backward.svg" alt="">
      </div>
      <div class="navigation-text">
        <span>{{ $t('back') }}</span>
      </div>
    </div>
    <div class="return-policy" v-html="getLangSpecifiedString(policy.DESCRIPTION_EN, policy.DESCRIPTION_AR)"></div>
  </div>
</template>

<script>
import { EPharmacyService } from '../../services';

export default {
  name: 'ReturnPolicy',
  data() {
    return {
      policy: ''
    }
  },
  methods: {
    goBack() {
      this.$router.go(-1);
    },
    getOrderPolicies() {
      EPharmacyService.getOrderPolicies().then((resp) => {
        const { status = false, data = {} } = resp.data || {};
        if (status) {
          const returnPolicy = data.items.find(i => i.NAME_EN.toLowerCase() === 'Return Policy'.toLowerCase());
          if (returnPolicy) this.policy = returnPolicy;
        }
      })
    }

  },
  mounted() {
    this.getOrderPolicies()
  }
}
</script>

<style lang="scss" scoped>
.main {
  max-width: 950px;
  margin: auto;

  .back-navigation {
    display: flex;
    gap: 1em;
    align-items: center;
    cursor: pointer;

    .navigation-text {
      span {
        font-size: 24px;
        font-weight: 400;
        color: var(--theme-default);
      }
    }

    .arrow-icon {
      padding-top: .4em;
    }
  }

  .return-policy {
    padding: 20px;
    max-width: 800px;
    margin: auto;
    color: #000;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.6;

    h4 {
      font-weight: 400;
      font-size: 20px;
      color: #000000;
    }

    ul {
      list-style-type: disc;
      padding-left: 20px;
      font-size: 14px;
      margin: 10px 0;

      li {
        margin-bottom: 8px;
        font-weight: 400;
        font-size: 14px;

      }
    }

    p {
      margin-bottom: 12px;
      font-weight: 400;
      font-size: 14px;
    }
  }

}
</style>
