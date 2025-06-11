<template>
  <router-view />
</template>
  <script>
import { mapActions } from "vuex";
export default {
  methods: {
    ...mapActions("cathlabReport", ["setSelectedCathlabReportSession"]),

  },
  beforeDestroy() {
    this.setSelectedCathlabReport(null);
  },
};
</script>