
export const ROLES = {
    EPHARMACY_SUPER_ADMIN: 13,
    RIDER: 14,
    PHARMACY: 15,
    PHARMACY_STAFF: 16
}

export const CHAT_TYPES = {
    REJECTED: 'rejected',
    PRE_ORDER: 'pre_order',
}

export const ORDER_STATUSES = {
    // pending payment
    PENDING_PAYMENT: 'pending_payment',
    // open orders
    OPEN_ORDER: 'open',
    // pickup order enum
    READY_FOR_PICKUP: 'ready_for_pickup',
    UNDER_PROCESS: 'under_process',
    PREPARING: 'preparing',
    // delivery orders enum
    ON_THE_WAY: 'on_the_way',
    ARRIVED: 'arrived',
    DELIVERED: 'delivered',
    RIDER_ASSIGNED: 'rider_assigned',
    ORDER_PICKED: 'order_picked',
    RETURNED: 'returned',
    CANCELLED: 'cancelled',
    REJECTED: 'rejected',
    PICKED: 'picked'
}

export const ORDER_MODES = {
    REGULAR_PICKUP: 'regular_pickup',
    NORMAL_DELIVERY: 'normal_delivery',
    PICKUP_NOW: 'pickup_now',
    FAST_DELIVERY: 'fast_delivery'
}

export const DELIVERY_TYPES = {
    PICKUP: 'pickup',
    HOME_DELIVERY: 'home_delivery'
}

export const ORDER_TYPES = {
    PRE_ORDER: 'pre_order'
}

export const HOME_TITLE_TYPES = {
    MANUAL: 'manual',
    SYSTEM_GENERATED: 'system_generated'
}

export const DELIVERY_ORDER_LOGS = {
    ORDER_PLACED: 'order_placed',
    ORDER_CONFIRMED: 'order_confirmed',
    ORDER_PROCESSED: 'order_processed',
    READY_TO_SHIP: 'ready_to_ship',
    OUT_TO_DELIVERY: 'out_to_delivery'
}

export const PICKUP_ORDER_LOGS = {
    ORDER_PLACED: 'order_placed',
    ORDER_CONFIRMED: 'order_confirmed',
    ORDER_PROCESSED: 'order_processed',
    DELIVERED: 'delivered'
}

export const OFFER_TYPES = {
    BUY_1_GET_1: 'BUY_1_GET_1',
    BUY_2_GET_1: 'BUY_2_GET_1',
    BUY_3_GET_1: 'BUY_3_GET_1',
    BUY_2_GET_2: 'BUY_2_GET_2',
    FLAT_DISCOUNT: 'FLAT_DISCOUNT',
    BUNDLE_DISCOUNT: 'BUNDLE_DISCOUNT',
    VALUE_BASED_DISCOUNT: 'VALUE_BASED_DISCOUNT',
}

export const ORDER_ACTIONS = {
    ORDER_PLACED: 'order_placed',
    ORDER_CONFIRMED: 'order_confirmed',
    ORDER_PROCESSED: 'order_processed',
    READY_FOR_PICKUP: 'ready_for_pickup',
    READY_TO_SHIP: 'ready_to_ship',
    OUT_FOR_DELIVERY: 'out_for_delivery',
    DELIVERED: 'delivered',
    RIDER_CHANGED: 'rider-changed'
};

export const SLOT_TYPES = {
    REGULAR_PICKUP: 'regular_pickup',
    NORMAL_DELIVERY: 'normal_delivery'
}

export const APP_LANGUAGES = {
    ENGLISH: 'en',
    ARABIC: 'ar'
}

export const CUSTOM_EVENTS = {
    RESET_CANCELLATION: 'reset-cancellation',
    FOREGROUND_MESSAGE: 'foreground-message'
}

export const ROUTE_NAMES = {
    ADD_TO_CART: 'Add To Cart',
    SELECT_LOCATION_MAP: 'Select Location Map',
    MAP_ORDER: "Map Order",
    DELIVERY_METHOD: 'Delivery Method',
    PHARMACY_DASHBOARD: 'Pharmacy Dashboard',
    CATEGORIZED_PRODUCTS: 'Categorized Products',
    PRODUCT_SEARCH: 'Products Search',
    OFFERS_LISTING: 'Offers Listing',
    GIFT_CARDS_LISTING: 'Gift Cards Listing',
    SEND_GIFT_CARD: 'Send Gift Card',
    GIFT_CARD_PAYMENT_METHODS: 'Purchase Gift Card',
    SKIN_CARE_CHECKUP: 'Skin Care Checkup'
}

export const BRANCH_STOCK_STATUSES = {
    OUT_OF_STOCK: 'out of stock',
    PARTIALLY_AVAILABLE: 'partially available',
    AVAILABLE: 'available'
}

export const GMAP_MARKER_COLORS = {
    RED: 'red',
    GREEN: 'green',
    YELLOW: 'yellow'
}

export const ROUTE_ACTIONS = {
    OPEN_SHIPPING_DIALOG: 'OPEN_SHIPPING_DIALOG'
}


export const SUPPORT_TYPES = {
    COMPLAIN: 'complain',
    ORDER: 'order'
}

export const PAYMENT_GATEWAYS = {
    COD: 'cod',
    HYPERPAY: 'hyperpay',
    TAMARA: 'tamara',
    COP: 'cop'
}

/** Numeric min qty for coupon when API sends COUPON_MIN_PRODUCT_QUANTITY; otherwise null. */
export function getCouponMinProductQuantityForDisplay(product) {
    if (!product) return null;
    const min = product.COUPON_MIN_PRODUCT_QUANTITY;
    if (min == null || min === '') return null;
    const n = Number(min);
    return Number.isNaN(n) ? null : n;
}

/** Listing / PDP: coupon is available on product (not already used). */
export function isProductCouponApplicableForListing(product) {
    if (!product || product.COUPON_IS_ALREADY_USED) return false;
    return product.COUPON_ID != null && product.COUPON_ID !== '';
}


export const COUPON_LIMIT_TYPES = {
    QUANTITY: 'QUANTITY',
    AMOUNT: 'AMOUNT'
}


export const ORDER_FLOWS = {
    NORMAL: 'normal',
    SKIN_CHECKUP: 'skin_checkup'
}