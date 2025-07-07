<template>
  <router-view />
</template>
  <script>
import { mapActions } from "vuex";
export default {
  methods: {
    ...mapActions("echocardiogramReport", ["setSelectedEchocardiogramReport"]),
  },
  beforeDestroy() {
    this.setSelectedEchocardiogramReport(null);
  },
};
</script>