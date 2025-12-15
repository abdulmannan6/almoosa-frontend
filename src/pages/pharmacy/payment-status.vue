<template>
  <div class="connect-container full-height-container d-flex iframe-loading">
    <div class="loading-container d-flex align-items-center justify-content-center">
      <div class="spinner-border" role="status">
        <span class="sr-only">Processing payment...</span>
      </div>
    </div>
  </div>
</template>

<script>
import { EPharmacyService } from "../../services/e-pharmacy.service";

export default {
  mounted() {
    this.setLoadingState(true);
    this.processPaymentStatus();
  },
  methods: {
    async processPaymentStatus() {
      const resourcePath = this.$route.query.resourcePath;
      const id = this.$route.query.id;
      console.log(resourcePath,'resourcePath');
      console.log(id,'id');      
      const response = await EPharmacyService.hyperpayPaymentVerify({
        resourcePath: resourcePath, 
      });
      console.log(response,'response');
      // Check payment status
      // if (resultCode) {
      //   // Success codes: 000.000.000, 000.100.110, 000.100.111, 000.100.112
      //   if (resultCode.startsWith('000.')) {
      //     this.$router.push({ name: 'Pharmacy Payment Success' });
      //   } else {
      //     // Failed or cancelled
      //     if (resultCode === '800.100.153' || resultCode === '800.100.154') {
      //       this.$router.push({ name: 'Pharmacy Payment Cancel' });
      //     } else {
      //       this.$router.push({ name: 'Pharmacy Payment Failure' });
      //     }
      //   }
      // } else if (id && resourcePath) {
      //   // If we have id and resourcePath but no resultCode, check order status from backend
      //   if (orderId) {
      //     try {
      //       const response = await EPharmacyService.getUserOrderById(orderId);
      //       if (response.data && response.data.data) {
      //         const order = response.data.data;
      //         // Check if order payment status indicates success
      //         // Assuming backend updates order status after payment verification
      //         if (order.STATUS && order.STATUS !== 'pending_payment') {
      //           // Order status changed, payment likely processed
      //           this.$router.push({ name: 'Pharmacy Payment Success' });
      //         } else {
      //           // Still pending, wait a bit and check again
      //           setTimeout(() => {
      //             this.checkOrderStatus(orderId);
      //           }, 2000);
      //         }
      //       } else {
      //         // Could not get order, assume failure
      //         this.$router.push({ name: 'Pharmacy Payment Failure' });
      //       }
      //     } catch (error) {
      //       // Error checking order, assume failure
      //       this.$router.push({ name: 'Pharmacy Payment Failure' });
      //     }
      //   } else {
      //     // Have id and resourcePath but no order_id
      //     // Wait a moment for backend to process, then redirect to success
      //     // Backend callback should handle verification
      //     setTimeout(() => {
      //       this.$router.push({ name: 'Pharmacy Payment Success' });
      //     }, 2000);
      //   }
      // } else if (orderId) {
      //   // If we have order_id but no id/resourcePath, check order status
      //   try {
      //     const response = await EPharmacyService.getUserOrderById(orderId);
      //     if (response.data && response.data.data) {
      //       const order = response.data.data;
      //       if (order.STATUS && order.STATUS !== 'pending_payment') {
      //         this.$router.push({ name: 'Pharmacy Payment Success' });
      //       } else {
      //         setTimeout(() => {
      //           this.checkOrderStatus(orderId);
      //         }, 2000);
      //       }
      //     } else {
      //       this.$router.push({ name: 'Pharmacy Payment Failure' });
      //     }
      //   } catch (error) {
      //     this.$router.push({ name: 'Pharmacy Payment Failure' });
      //   }
      // } else {
      //   // No result code, no resourcePath/id, no order_id - assume failure
      //   this.$router.push({ name: 'Pharmacy Payment Failure' });
      // }
    },
    // async checkOrderStatus(orderId) {
    //   try {
    //     const response = await EPharmacyService.getUserOrderById(orderId);
    //     if (response.data && response.data.data) {
    //       const order = response.data.data;
    //       if (order.STATUS && order.STATUS !== 'pending_payment') {
    //         this.$router.push({ name: 'Pharmacy Payment Success' });
    //       } else {
    //         // Still pending, redirect to failure
    //         this.$router.push({ name: 'Pharmacy Payment Failure' });
    //       }
    //     } else {
    //       this.$router.push({ name: 'Pharmacy Payment Failure' });
    //     }
    //   } catch (error) {
    //     this.$router.push({ name: 'Pharmacy Payment Failure' });
    //   }
    // },
  },
};
</script>

<style lang="scss" scoped>
.loading-container {
  min-height: 400px;
}
</style>

