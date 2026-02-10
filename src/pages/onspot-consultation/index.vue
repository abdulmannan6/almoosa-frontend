<template>
  <router-view />
</template>
<script>
export default {
  mounted() {
    if (this.$socket && !this.$socket.connected) {
      this.$socket.connect();
    }
    this.$socket.on("connect", () => {
    });
  },
  beforeDestroy() {
    this.$socket.off("connect");
    this.$socket.off("connect_error");
    this.$socket.off("admins-availability-updated");
    this.$socket.off("call-connect");
    this.$socket.off("error-connecting");
    this.$socket.emit("remove-request-consultation");
  },
};
</script>
