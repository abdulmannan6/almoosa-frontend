<template>
  <router-view />
</template>
  <script>
import { mapActions } from "vuex";
export default {
  methods: {
    ...mapActions("chat", ["setSelectedMessageTeam"]),
  },
  beforeDestroy() {
    this.setSelectedMessageTeam(null);
  },
};
</script>