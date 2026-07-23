import { apiPath } from "../constants/apiPath";
import { axios } from "./axios";

export const EPharmacyService = {
  homePageListing,
  getCategories,
  getBrands,
  getFavoriteProducts,
  toggleFavoriteProduct,
  getSymptoms,
  getRelatedProducts,
  getFrequentlyBoughtTogether,
  getProducts,
  getProductById,
  getCart,
  addToCart,
  updateCart,
  removeFromCart,
  clearCart,
  validateCoupon,
  getCmsSettings,
  createOrder,
  notifyWhenAvailable,
  getMyOrders,
  getOrderById,
  cancelUserOrder,
  createUserAddress,
  updateUserAddress,
  getUserAddressById,
  getUserAddresses,
  deleteUserAddress,
  getRiderById,
  getSupportTicketMessages,
  getSupportTickets,
  sendTicketMessage,
  createSupportTicket,
  deleteSupportTicket,
  getOffers,
  getOfferById,
  getOfferProducts,
  getUserWalletAmount,
  getAnnouncements,
  getMyDistanceFromPharmacy,
  getPharmacySchedule,
  getPharmacyAvailability,
  updatePharmacySchedule,
  getOrderChat,
  sendOrderMessage,
  getOrderChatUnreadCount,
  markOrderChatAsRead,
  reorderProducts,
  getOrderPolicies,
  getUserOrderById,
  getOrderSlots,
  viewProductDetail,
  fireViewCartEvent,
  fireAddShippingInfoEvent,
  fireBeginCartEvent,
  fireAddPaymentInfoEvent,
  getBranches,
  getBranchesCart,
  createProductReview,
  getProductReviews,
  hyperpayPaymentVerify,
  applyCoupon,
  removeCoupon,
  getCartCoupon,
  getAISuggestions,
  getGiftCards,
  getMyGiftCards,
  purchaseDigitalGiftCard,
  purchaseEGiftCard,
  updateGiftCardDeliveryDate,
  getPaymentMethods,
  analyzeSkinByImage,
  redeemGiftCard,
  viewGiftCardBySerialNumber,
  getCardTemplates,
  getGiftCardPrices,
}



function getRiderById(id) {
  return axios({
    method: apiPath.ePharmacy.getRiderById(id).method,
    url: apiPath.ePharmacy.getRiderById(id).url
  })
}
function homePageListing(query = '') {
  return axios({
    method: apiPath.ePharmacy.homePageListing(query).method,
    url: apiPath.ePharmacy.homePageListing(query).url,
  })
}

function getProducts(query) {
  return axios({
    method: apiPath.ePharmacy.getProducts(query).method,
    url: apiPath.ePharmacy.getProducts(query).url
  })
}
function getCategories(query = '') {
  return axios({
    method: apiPath.ePharmacy.getCategories(query).method,
    url: apiPath.ePharmacy.getCategories(query).url,
  })
}

function getOrderSlots(type, query) {
  return axios({
    method: apiPath.ePharmacy.getOrderSlots(type, query).method,
    url: apiPath.ePharmacy.getOrderSlots(type, query).url,
  })
}

function getSymptoms(query = '') {
  return axios({
    method: apiPath.ePharmacy.getSymptoms(query).method,
    url: apiPath.ePharmacy.getSymptoms(query).url,
  })
}

function getBrands(query = '') {
  return axios({
    method: apiPath.ePharmacy.getBrands(query).method,
    url: apiPath.ePharmacy.getBrands(query).url
  })
}

function getPharmacySchedule(query) {
  return axios({
    method: apiPath.ePharmacy.getPharmacySchedule(query).method,
    url: apiPath.ePharmacy.getPharmacySchedule(query).url,
  })
}

function getPharmacyAvailability(query) {
  return axios({
    method: apiPath.ePharmacy.getPharmacyAvailability(query).method,
    url: apiPath.ePharmacy.getPharmacyAvailability(query).url,
  })
}

function updatePharmacySchedule(data) {
  return axios({
    method: apiPath.ePharmacy.updatePharmacySchedule().method,
    url: apiPath.ePharmacy.updatePharmacySchedule().url,
    data
  })
}

function getProductById(id, query = '') {
  return axios({
    method: apiPath.ePharmacy.getProductById(id, query).method,
    url: apiPath.ePharmacy.getProductById(id, query).url
  })
}

function getRelatedProducts(id, query = '') {
  return axios({
    method: apiPath.ePharmacy.getRelatedProducts(id, query).method,
    url: apiPath.ePharmacy.getRelatedProducts(id, query).url
  })
}

function getFrequentlyBoughtTogether(id, query = '') {
  return axios({
    method: apiPath.ePharmacy.getFrequentlyBoughtTogether(id, query).method,
    url: apiPath.ePharmacy.getFrequentlyBoughtTogether(id, query).url
  })
}


function toggleFavoriteProduct(id) {
  return axios({
    method: apiPath.ePharmacy.toggleFavoriteProduct(id).method,
    url: apiPath.ePharmacy.toggleFavoriteProduct(id).url
  })
}

function getFavoriteProducts(query = '') {
  return axios({
    method: apiPath.ePharmacy.getFavoriteProducts(query).method,
    url: apiPath.ePharmacy.getFavoriteProducts(query).url
  })
}

function addToCart(data) {
  return axios({
    method: apiPath.ePharmacy.addToCart().method,
    url: apiPath.ePharmacy.addToCart().url,
    data
  })
}

function reorderProducts(orderId, query = '') {
  return axios({
    method: apiPath.ePharmacy.reorderProducts(orderId, query).method,
    url: apiPath.ePharmacy.reorderProducts(orderId, query).url,
    data: {}
  })
}

function updateCart(id, data) {
  return axios({
    method: apiPath.ePharmacy.updateCart(id).method,
    url: apiPath.ePharmacy.updateCart(id).url,
    data
  })
}

function removeFromCart(id, data) {
  return axios({
    method: apiPath.ePharmacy.removeFromCart(id).method,
    url: apiPath.ePharmacy.removeFromCart(id).url,
    data
  })
}

function clearCart() {
  return axios({
    method: apiPath.ePharmacy.clearCart().method,
    url: apiPath.ePharmacy.clearCart().url
  })
}

function getCart(query = '') {
  return axios({
    method: apiPath.ePharmacy.getCart(query).method,
    url: apiPath.ePharmacy.getCart(query).url
  })
}

function getMyDistanceFromPharmacy(data) {
  return axios({
    method: apiPath.ePharmacy.getMyDistanceFromPharmacy().method,
    url: apiPath.ePharmacy.getMyDistanceFromPharmacy().url,
    data
  })
}

function validateCoupon(code, query) {
  return axios({
    method: apiPath.ePharmacy.validateCoupon(code, query).method,
    url: apiPath.ePharmacy.validateCoupon(code, query).url
  })
}

function viewProductDetail(data) {
  return axios({
    method: apiPath.ePharmacy.viewProductDetail().method,
    url: apiPath.ePharmacy.viewProductDetail().url,
    data
  })
}

function getCmsSettings(query = '') {
  return axios({
    method: apiPath.ePharmacy.getCmsSettings(query).method,
    url: apiPath.ePharmacy.getCmsSettings(query).url
  })
}

function createOrder(data) {
  return axios({
    method: apiPath.ePharmacy.createOrder().method,
    url: apiPath.ePharmacy.createOrder().url,
    data
  })
}

function createSupportTicket(data) {
  return axios({
    method: apiPath.ePharmacy.createSupportTicket().method,
    url: apiPath.ePharmacy.createSupportTicket().url,
    data
  })
}

function getOffers(query) {
  return axios({
    method: apiPath.ePharmacy.getOffers(query).method,
    url: apiPath.ePharmacy.getOffers(query).url,
  })
}

function getAnnouncements(query = '') {
  return axios({
    method: apiPath.ePharmacy.getAnnouncements(query).method,
    url: apiPath.ePharmacy.getAnnouncements(query).url,
  })
}

function deleteSupportTicket(id) {
  return axios({
    method: apiPath.ePharmacy.deleteSupportTicket(id).method,
    url: apiPath.ePharmacy.deleteSupportTicket(id).url,
  })
}

function notifyWhenAvailable(productId) {
  return axios({
    method: apiPath.ePharmacy.notifyWhenAvailable(productId).method,
    url: apiPath.ePharmacy.notifyWhenAvailable(productId).url,
  })
}

function getMyOrders(query) {
  return axios({
    method: apiPath.ePharmacy.getMyOrders(query).method,
    url: apiPath.ePharmacy.getMyOrders(query).url,
  })
}

function getOrderById(id) {
  return axios({
    method: apiPath.ePharmacy.getOrderById(id).method,
    url: apiPath.ePharmacy.getOrderById(id).url,
  })
}

function getOfferById(id) {
  return axios({
    method: apiPath.ePharmacy.getOfferById(id).method,
    url: apiPath.ePharmacy.getOfferById(id).url,
  })
}

function getOrderChatUnreadCount() {
  return axios({
    method: apiPath.ePharmacy.getOrderChatUnreadCount().method,
    url: apiPath.ePharmacy.getOrderChatUnreadCount().url,
  })
}

function getOfferProducts(id, query = '') {
  return axios({
    method: apiPath.ePharmacy.getOfferProducts(id, query).method,
    url: apiPath.ePharmacy.getOfferProducts(id, query).url,
  })
}

function cancelUserOrder(id, data) {
  return axios({
    method: apiPath.ePharmacy.cancelUserOrder(id).method,
    url: apiPath.ePharmacy.cancelUserOrder(id).url,
    data
  })
}

function markOrderChatAsRead(id, type) {
  return axios({
    method: apiPath.ePharmacy.markOrderChatAsRead(id, type).method,
    url: apiPath.ePharmacy.markOrderChatAsRead(id, type).url,
    data: {}
  })
}

function createUserAddress(data) {
  return axios({
    method: apiPath.ePharmacy.createUserAddress().method,
    url: apiPath.ePharmacy.createUserAddress().url,
    data
  })
}

function updateUserAddress(id, data) {
  return axios({
    method: apiPath.ePharmacy.updateUserAddress(id).method,
    url: apiPath.ePharmacy.updateUserAddress(id).url,
    data
  })
}

function getUserAddresses(query = '') {
  return axios({
    method: apiPath.ePharmacy.getUserAddresses(query).method,
    url: apiPath.ePharmacy.getUserAddresses(query).url,
  })
}

function getUserAddressById(query) {
  return axios({
    method: apiPath.ePharmacy.getUserAddressById(query).method,
    url: apiPath.ePharmacy.getUserAddressById(query).url,
  })
}

function deleteUserAddress(query) {
  return axios({
    method: apiPath.ePharmacy.deleteUserAddress(query).method,
    url: apiPath.ePharmacy.deleteUserAddress(query).url,
  })
}

function getSupportTickets(query) {
  return axios({
    method: apiPath.ePharmacy.getSupportTickets(query).method,
    url: apiPath.ePharmacy.getSupportTickets(query).url,
  })
}
function getSupportTicketMessages(id, query) {
  return axios({
    method: apiPath.ePharmacy.getSupportTicketMessages(id, query).method,
    url: apiPath.ePharmacy.getSupportTicketMessages(id, query).url,
  })
}

function sendTicketMessage(id, data) {
  return axios({
    method: apiPath.ePharmacy.sendTicketMessage(id).method,
    url: apiPath.ePharmacy.sendTicketMessage(id).url,
    data
  })
}

function getUserWalletAmount() {
  return axios({
    method: apiPath.ePharmacy.getUserWalletAmount().method,
    url: apiPath.ePharmacy.getUserWalletAmount().url,
  })
}
function getOrderChat(id, type = 'rejected') {
  return axios({
    method: apiPath.ePharmacy.getOrderChat(id, type).method,
    url: apiPath.ePharmacy.getOrderChat(id, type).url,
  })
}
function sendOrderMessage(id, data) {
  return axios({
    method: apiPath.ePharmacy.sendOrderMessage(id).method,
    url: apiPath.ePharmacy.sendOrderMessage(id).url,
    data
  })
}
function getOrderPolicies(query = '') {
  return axios({
    method: apiPath.ePharmacy.getOrderPolicies(query).method,
    url: apiPath.ePharmacy.getOrderPolicies(query).url,
  });
}

function getUserOrderById(orderId) {
  return axios({
    method: apiPath.ePharmacy.getUserOrderById(orderId).method,
    url: apiPath.ePharmacy.getUserOrderById(orderId).url,
  });
}

function fireViewCartEvent(data) {
  return axios({
    method: apiPath.ePharmacy.fireViewCartEvent().method,
    url: apiPath.ePharmacy.fireViewCartEvent().url,
    data
  });
}

function fireBeginCartEvent(data) {
  return axios({
    method: apiPath.ePharmacy.fireBeginCartEvent().method,
    url: apiPath.ePharmacy.fireBeginCartEvent().url,
    data
  });
}

function fireAddShippingInfoEvent(data) {
  return axios({
    method: apiPath.ePharmacy.fireAddShippingInfoEvent().method,
    url: apiPath.ePharmacy.fireAddShippingInfoEvent().url,
    data
  });
}

function fireAddPaymentInfoEvent(data) {
  return axios({
    method: apiPath.ePharmacy.fireAddPaymentInfoEvent().method,
    url: apiPath.ePharmacy.fireAddPaymentInfoEvent().url,
    data
  });
}

function getBranches(query = '') {
  return axios({
    method: apiPath.ePharmacy.getBranches(query).method,
    url: apiPath.ePharmacy.getBranches(query).url,
  });
}

function getBranchesCart(branchId) {
  return axios({
    method: apiPath.ePharmacy.getBranchesCart(branchId).method,
    url: apiPath.ePharmacy.getBranchesCart(branchId).url,
  })
}

function createProductReview(data) {
  return axios({
    method: apiPath.ePharmacy.createProductReview().method,
    url: apiPath.ePharmacy.createProductReview().url,
    data
  })
}

function getProductReviews(productId, query = '') {
  return axios({
    method: apiPath.ePharmacy.getProductReviews(productId, query).method,
    url: apiPath.ePharmacy.getProductReviews(productId, query).url,
  })
}

function hyperpayPaymentVerify(data) {
  return axios({
    method: apiPath.ePharmacy.hyperpayPaymentVerify().method,
    url: apiPath.ePharmacy.hyperpayPaymentVerify().url,
    data
  });
}

function applyCoupon(data) {
  return axios({
    method: apiPath.ePharmacy.applyCoupon().method,
    url: apiPath.ePharmacy.applyCoupon().url,
    data
  });
}

function removeCoupon(data) {
  return axios({
    method: apiPath.ePharmacy.removeCoupon().method,
    url: apiPath.ePharmacy.removeCoupon().url,
    data
  });
}

function getCartCoupon(query = ''){
    return axios({
    method: apiPath.ePharmacy.getCartCoupon(query).method,
    url: apiPath.ePharmacy.getCartCoupon(query).url,
  });
}

function getAISuggestions( query = '') {
  return axios({
    method: apiPath.ePharmacy.getAISuggestions(query).method,
    url: apiPath.ePharmacy.getAISuggestions(query).url,
  })
}

function getGiftCards(query = '') {
  return axios({
    method: apiPath.ePharmacy.getGiftCards(query).method,
    url: apiPath.ePharmacy.getGiftCards(query).url,
  })
}

function getMyGiftCards(query = '') {
  return axios({
    method: apiPath.ePharmacy.getMyGiftCards(query).method,
    url: apiPath.ePharmacy.getMyGiftCards(query).url,
  })
}

function purchaseDigitalGiftCard(data) {
  return axios({
    method: apiPath.ePharmacy.purchaseDigitalGiftCard().method,
    url: apiPath.ePharmacy.purchaseDigitalGiftCard().url,
    data
  })
}

function purchaseEGiftCard(data) {
  return axios({
    method: apiPath.ePharmacy.purchaseEGiftCard().method,
    url: apiPath.ePharmacy.purchaseEGiftCard().url,
    data
  })
}

function updateGiftCardDeliveryDate(id, data) {
  return axios({
    method: apiPath.ePharmacy.updateGiftCardDeliveryDate(id).method,
    url: apiPath.ePharmacy.updateGiftCardDeliveryDate(id).url,
    data
  })
}

function getPaymentMethods(query = ''){
  return axios({
    method: apiPath.ePharmacy.getPaymentMethods(query).method,
    url: apiPath.ePharmacy.getPaymentMethods(query).url,
  });
}

function analyzeSkinByImage(data){
  return axios({
    method: apiPath.ePharmacy.analyzeSkinByImage().method,
    url: apiPath.ePharmacy.analyzeSkinByImage().url,
    data
  });
}

function redeemGiftCard(data){
  return axios({
    method: apiPath.ePharmacy.redeemGiftCard().method,
    url: apiPath.ePharmacy.redeemGiftCard().url,
    data
  });
}

function viewGiftCardBySerialNumber(data) {
  return axios({
    method: apiPath.ePharmacy.viewGiftCardBySerialNumber().method,
    url: apiPath.ePharmacy.viewGiftCardBySerialNumber().url,
    data,
  });
}

function getCardTemplates(query = '') {
  return axios({
    method: apiPath.ePharmacy.getCardTemplates(query).method,
    url: apiPath.ePharmacy.getCardTemplates(query).url,
  });
}

function getGiftCardPrices(query = '') {
  return axios({
    method: apiPath.ePharmacy.getGiftCardPrices(query).method,
    url: apiPath.ePharmacy.getGiftCardPrices(query).url,
  });
}

