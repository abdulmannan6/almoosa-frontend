<template>
  <div class="order-summary shimmer-card">
    <!-- Header -->
    <div class="shimmer-header shimmer"></div>

    <div class="shimmer-body">
      <div class="shimmer-row" v-for="n in 4" :key="n">
        <div class="shimmer-label shimmer"></div>
        <div class="shimmer-value shimmer"></div>
      </div>
    </div>

    <!-- Total -->
    <div class="shimmer-total shimmer"></div>
  </div>
</template>

<script>
export default {
  name: "OrderSummaryShimmer"
};
</script>

<style scoped>
.order-summary {
  width: 100%;
  max-width: 420px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e0e0e0;
  background: #f7f7f7;
}

/* Header */
.shimmer-header {
  height: 60px;
  background: #244b63;
}

/* Body */
.shimmer-body {
  padding: 20px;
  background: #ffffff;
}

.shimmer-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 18px;
}

.shimmer-label {
  width: 50%;
  height: 14px;
  border-radius: 4px;
}

.shimmer-value {
  width: 70px;
  height: 14px;
  border-radius: 4px;
}

/* Total */
.shimmer-total {
  height: 55px;
  background: #6bb24f;
}

/* SHIMMER EFFECT */
.shimmer {
  position: relative;
  background: #e0e0e0;
  overflow: hidden;
}

.shimmer::after {
  content: "";
  position: absolute;
  top: 0;
  left: -150px;
  height: 100%;
  width: 150px;
  background: linear-gradient(
    90deg,
    rgba(255,255,255,0) 0%,
    rgba(255,255,255,0.6) 50%,
    rgba(255,255,255,0) 100%
  );
  animation: shimmer 1.3s infinite;
}

@keyframes shimmer {
  0% {
    left: -150px;
  }
  100% {
    left: 100%;
  }
}
</style>
