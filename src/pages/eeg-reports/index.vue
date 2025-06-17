<template>
  <router-view />
</template>
  <script>
import { mapActions } from "vuex";
export default {
  methods: {
    ...mapActions("eegReport", ["setSelectedEegReport"]),
  },
  beforeDestroy() {
    this.setSelectedEegReport(null);
  },
};
</script>