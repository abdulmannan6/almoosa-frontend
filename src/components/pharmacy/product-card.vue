<template>
  <div class="product-card">
    <div class="product-card-header">
      <div class="offer-label-wrapper">
        <div
          class="offer-label"
          v-if="
            product.PRODUCT_IS_NO_STOCK && !product.PRODUCT_IS_PRE_ORDER_ITEM
          "
        >
          {{ $t("sold-out") }}
        </div>
        <div
          class="offer-label limited-stock"
          v-else-if="
            product.PRODUCT_IS_LIMITED_STOCK && !product.PRODUCT_IS_NO_STOCK
          "
        >
          {{ $t("limited-stock") }}
        </div>
        <div
          class="offer-label"
          v-if="product.PRODUCT_IS_PRE_ORDER_ITEM"
          :class="{ 'pre-order': product.PRODUCT_IS_PRE_ORDER_ITEM }"
        >
          {{ $t("pre-order") }}
        </div>
      </div>
      <div class="fav-icon" @click="toggleFavorite">
        <img
          src="../../assets/images/pharmacy/empty-gray-heart.svg"
          alt=""
          v-if="!product.IS_FAVORITE"
        />
        <img
          src="../../assets/images/pharmacy/green-filled-heart.svg"
          alt=""
          v-else
        />
      </div>
    </div>
    <div class="product-image-wrapper" @click="goToProductDetail()">
      <div class="product-image">
        <img
          :src="
            product.IMAGE
              ? getPharmacyImageUrl(product.IMAGE)
              : require('../../assets/images/pharmacy/product-placeholder.png')
          "
          alt=""
        />
      </div>
    </div>
    <div class="product-detail">
      <div class="remaining-quantity">
        <span
          v-if="
            product.PRODUCT_IS_LIMITED_STOCK && !product.PRODUCT_IS_NO_STOCK
          "
          >{{ $t("remaining-quantity") }} {{ product.STOCK_QUANTITY }}</span
        >
      </div>
      <div class="product-title w300">
        <span>{{
          getTitle(
            getLangSpecifiedString(
              product.VIEWPRODUCT_MEDICINE_NAME,
              product.VIEWPRODUCT_ARABIC_NAME
            )
          )
        }}</span>
      </div>
      <div class="prescription-req">
        <span v-if="product.PRODUCT_PRESCRIPTION_REQUIRED">{{
          $t("prescription-needed")
        }}</span>
      </div>
      <div class="bottom-section">
        <div class="notify-availability-btn" v-if="product.PRODUCT_IS_NO_STOCK">
          <button
            @click="toggleNotifyAvailability()"
            :class="{ notify: product.NOTIFY_WHEN_AVAILABLE }"
          >
            {{ $t("notify-when-available") }}
          </button>
        </div>
        <div class="price-section" v-else>
          <div class="price">
            {{ $t("SAR") }} {{ formatProductPrice(product.STOCK_SELLING_PRICE) }}
          </div>
          <div
            class="add-button"
            @click="handleAddToCart()"
            v-if="!product.PRODUCT_IS_PRE_ORDER_ITEM"
          >
            <img src="../../assets/images/pharmacy/add_circle.svg" alt="" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { EPharmacyService, userService } from "../../services";
export default {
  name: "productCard",
  data() {
    return {
      hasCartBeenUpdatedBySubscriber: false,
    };
  },
  props: {
    product: {
      type: Object,
      required: true,
    },
  },
  methods: {
    ...mapActions("pharmacy", ["setCart", "addCartProduct"]),
    getTitle(title) {
      if (typeof title === "string") {
        return title.length > 30 ? title.slice(0, 25) + "..." : title;
      } else {
        return "-";
      }
    },
    goToAddToCart() {
      this.navigateTo("Add To Cart");
    },
    canIncreaseProductQuantity() {
      const { OFFER_PRODUCT_BUY_PRODUCT_QUANTITY, STOCK_QUANTITY } = this.product;
      const wantAmountToIncrease = OFFER_PRODUCT_BUY_PRODUCT_QUANTITY || 1;
      return wantAmountToIncrease <= STOCK_QUANTITY;
    },
    handleAddToCart() {
      if (this.canIncreaseProductQuantity()) {
        let quantityToBeAdded = 1;
        if (this.product.OFFER_ID) {
          quantityToBeAdded = this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
        }
        this.product.CART_COUNT += quantityToBeAdded;
        this.product.STOCK_QUANTITY -= quantityToBeAdded;
        const { PRODUCT_ID } = this.product;
        const body = { PRODUCT_ID, QUANTITY: 1 };
        if (this.isOfferDetailPage) {
          body["OFFER_ID"] = this.product.OFFER_ID;
        }
        EPharmacyService.addToCart(body).then((resp) => {
          const status = resp.data.status;
          if (status) {
            const { count = 0, GUEST_ID = null, CART } = resp.data.data;
            this.setCart(count);
            const product = {
              CART_ID: CART.ID,
              CART_QUANTITY: CART.QUANTITY,
              STOCK_SELLING_PRICE: CART.ORIGINAL_PRICE,
              OFFER_ID: CART.OFFER ? CART.OFFER.ID : null,
              PRODUCT_ID: this.product.PRODUCT_ID
            }
            this.addCartProduct(product);
            if (GUEST_ID) {
              userService.setGuestId(GUEST_ID);
            }
          } else {
            this.product.CART_COUNT -= quantityToBeAdded;
            this.product.STOCK_QUANTITY += quantityToBeAdded;
          }
        }).catch(() => {
            this.product.CART_COUNT -= quantityToBeAdded;
            this.product.STOCK_QUANTITY += quantityToBeAdded;
        })

      } else {
        this.warningToast(this.$t("productStockFull"));
      }
    },
    goToProductDetail() {
      const query = { id: this.product.PRODUCT_ID };
      if (this.isOfferDetailPage) {
        query["offerId"] = this.product.OFFER_ID;
        query["OFFER_PRODUCT_BUY_PRODUCT_QUANTITY"] =
          this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
        query['FREE_PRODUCT_IS_NO_STOCK'] = this.product.FREE_PRODUCT_IS_NO_STOCK;
      }
      this.$router.push({ name: "Product Detail", query });
    },
    toggleNotifyAvailability() {
      if (this.isUserAuthenticated) {
        this.product.NOTIFY_WHEN_AVAILABLE =
          this.product.NOTIFY_WHEN_AVAILABLE == 1 ? 0 : 1;
        this.notifyWhenAvailable();
      } else {
        this.toggleAuthDialog();
      }
    },
    onChangeFavorite(isFavorite) {
      this.$emit("onChangeFavorite", isFavorite);
    },
    toggleFavorite() {
      if (this.isUserAuthenticated) {
        this.product = {
          ...this.product,
          IS_FAVORITE: !this.product.IS_FAVORITE,
        };
        EPharmacyService.toggleFavoriteProduct(this.product.PRODUCT_ID).then(
          (resp) => {
            const status = resp.data.status;
            const message = resp.data.message;
            if (status) {
              this.successToast(this.$t(message));
              if (this.product.IS_FAVORITE) {
                this.onChangeFavorite(true);
              } else {
                this.onChangeFavorite(false);
              }
            } else {
              this.product = {
                ...this.product,
                IS_FAVORITE: !this.product.IS_FAVORITE,
              };
            }
          }
        );
      } else {
        this.toggleAuthDialog();
      }
    },
    notifyWhenAvailable() {
      if (this.isUserAuthenticated) {
        EPharmacyService.notifyWhenAvailable(this.product.PRODUCT_ID).then(
          (resp) => {
            const { status = false, message = "" } = resp.data;
            if (status) {
              this.successToast(message);
            }
          }
        );
      } else {
        this.toggleAuthDialog();
      }
    },
    handleStockChange() {
      const find = this.cartProducts.find(
        (p) => p.PRODUCT_ID == this.product.PRODUCT_ID
      );
      if (find) {
        if (this.product.OFFER_ID) {
          this.product.CART_COUNT =
            find.CART_QUANTITY *
            this.product.OFFER_PRODUCT_BUY_PRODUCT_QUANTITY;
        } else {
          this.product.CART_COUNT = find.CART_QUANTITY;
        }
        this.product.STOCK_QUANTITY -= this.product.CART_COUNT;
        // if (!this.product.STOCK_QUANTITY) this.product.PRODUCT_IS_NO_STOCK = 1;
      }
    },
  },
  computed: {
    ...mapGetters("pharmacy", ["cartProducts"]),
    isOfferDetailPage() {
      return window.location.pathname === "/pharmacy/offer-detail";
    },
  },
  watch: {
    cartProducts(){
      if(!this.hasCartBeenUpdatedBySubscriber) this.handleStockChange();
      this.hasCartBeenUpdatedBySubscriber = true;
    }
  },
  mounted() {
    this.handleStockChange();
    this.product = {...this.product, PRODUCT_IS_NO_STOCK: this.product.PRODUCT_IS_NO_STOCK || this.product.FREE_PRODUCT_IS_NO_STOCK};
  },
};
</script>

<style lang="scss" scoped>
.product-card {
  border-radius: 15px;
  padding-bottom: 0.8em;
  border: 1px solid #e2e8f0;
  height: 290px;
  width: 193px;

  @media screen and(max-width:407px) {
    width: 200px;
  }

  .fav-icon {
    padding-block-start: 0.5em;
    cursor: pointer;
  }

  .product-card-header {
    width: 100%;
    display: flex;
    justify-content: space-between;
    padding-inline-end: 0.8em;

    .offer-label-wrapper {
      .offer-label {
        background: #b90000;
        border-start-start-radius: 15px;
        border-end-end-radius: 15px;
        color: white;
        text-transform: uppercase;
        font-size: 12px;
        font-weight: 400;
        padding-block: 0.5em;
        padding-inline: 1em;

        &.pre-order {
          background: var(--theme-default);
        }

        &.limited-stock {
          background: #ff6b02;
        }
      }
    }
  }

  .product-image-wrapper {
    width: 100%;
    height: 110px;
    display: flex;
    justify-content: center;

    .product-image {
      width: 70%;
      height: 100%;
      padding-block-start: 1em;
      cursor: pointer;

      img {
        width: 100%;
        max-height: 100%;
        object-fit: contain;
      }
    }
  }

  .product-detail {
    width: 100%;
    padding: 0 1em;
    display: flex;
    flex-direction: column;
    gap: 0.5em;

    .remaining-quantity,
    .prescription-req {
      text-transform: uppercase;
      font-size: 12px;
      font-weight: 400;
      height: 8px;
    }

    .remaining-quantity {
      color: #ff6b02;
    }

    .prescription-req {
      color: var(--theme-default);
    }

    .product-title {
      height: 48px;
      font-size: 14px;
      /* font-weight: 400; */
      text-transform: uppercase;
      color: #1e445c;
      /* line-height: 1px; */
    }

    .bottom-section {
      padding-top: 1em;
      display: flex;
      flex-direction: column;
      gap: 0.5em;

      .notify-availability-btn {
        button {
          width: 100%;
          height: 25px;
          border-radius: 200px;
          color: var(--theme-default);
          font-size: 10px;
          font-weight: 400;
          border: 1px solid var(--theme-default);
          background: transparent;

          &.notify {
            background: var(--theme-default);
            color: white;
          }
        }
      }

      .price-section {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;

        .price {
          font-size: 16px;
          font-weight: 400;
          color: var(--theme-default);
        }

        .add-button {
          img {
            cursor: pointer;
          }
        }
      }
    }
  }
}
</style>
