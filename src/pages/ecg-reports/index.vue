<template>
  <router-view />
</template>
  <script>
import { mapActions } from "vuex";
export default {
  methods: {
    ...mapActions("ecgReport", ["setSelectedEcgReport"]),
  },
  beforeDestroy() {
    this.setSelectedEcgReport(null);
  },
};
</script>