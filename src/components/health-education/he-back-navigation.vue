<template>
  <div class="back-navigation">
    <div class="back-icon" @click="goBack">
      <img src="../../assets/images/back.svg" alt="back-img" />
    </div>
    <div class="text" v-if="title">
      <div class="component-icon" v-if="icon"><component :is="icon" /></div>
      <div>
        {{ title }}
        <div v-if="subTitle" class="sub-text w200">{{ subTitle }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    title: { default: "" },
    subTitle: { default: "" },
    icon: { default: "" },
    backLink: {
      default: "default",
    },
  },
  methods: {
    goBack() {
      if (!this.backLink || this.backLink === "default") {
        this.$router.back();
        return;
      }

      if (typeof this.backLink === "object") {
        const { replace, preferBack, ...location } = this.backLink || {};

        if (preferBack) {
          const fromName = this.$route && this.$route.name;
          this.$router.back();
          setTimeout(() => {
            const stillSame = this.$route && this.$route.name === fromName;
            if (!stillSame) return;
            if (replace) this.$router.replace(location);
            else this.$router.push(location);
          }, 60);
          return;
        }

        if (replace) this.$router.replace(location);
        else this.$router.push(location);
        return;
      }

      this.navigateTo(this.backLink);
    },
  },
};
</script>

<style lang="scss" scoped>
.back-navigation {
  display: flex;
  align-items: center;
  gap: 1.625rem;
  z-index: 5;
  .text {
    font-size: 1.75rem;
    display: flex;
  }
  .sub-text {
    color: #8696b8;
    font-size: 1rem;
  }
  .back-icon {
    cursor: pointer;
    width: 2rem;
    margin-top: 0.25rem;
    img {
      width: 100%;
    }
  }
  .component-icon {
    margin-inline-end: 1rem;
  }
}
</style>


