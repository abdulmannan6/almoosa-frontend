<template>
  <router-view />
</template>
  <script>
import { mapActions } from "vuex";
export default {
  methods: {
    ...mapActions("sleepReport", ["setSelectedSleepReport"]),
  },
  beforeDestroy() {
    this.setSelectedSleepReport(null);
  },
};
</script>