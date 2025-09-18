<template>
  <div class="connect-container full-height-container d-flex iframe-loading">
    <iframe
      v-if="getUserLink"
      @load="iframeIsLoaded"
      :src="getUserLink"
      class="full-height-container mt-0 w-100"
      frameborder="0"
      allow="fullscreen"
    ></iframe>
  </div>
</template>

<script>
import { mapGetters } from "vuex";

export default {
  computed: {
    ...mapGetters("user", ["getUserLink"]),
  },
  methods: {
    iframeIsLoaded() {
      this.setLoadingState(false);
    },
  },
  mounted() {
    console.log("Mounting the page", this.getUserLink);
    if (!this.getUserLink) {
      console.log("Not Found", this.getUserLink);
      this.navigateTo("default");
    }
    this.setLoadingState(true);
  },
  beforeDestroy() {
    console.log("Not Found", this.getUserLink);
    this.navigateTo("default");
  },
};
</script>
