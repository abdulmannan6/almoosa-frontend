<template>
  <div class="doctor-list-container page-body-container standard-width">
    <back-navigation :title="$t('servicesPackages.title')" />
    <div class="row">
      <div class="col-sm-12" style="--numberOfTabs: 3">
        <!-- Promotion carousel (commented out)
        <div
          class="promotions-banner main-banner mt-4"
          v-if="promotionList && promotionList.length"
        >
          <div class="background-image">
            <div class="carousel-inner">
              <swiper
                class="swiper"
                :options="swiperOption"
                :slides-per-view="1"
              >
                <swiper-slide
                  v-for="promotion in promotionList"
                  :key="'promo-' + promotion.id"
                >
                  <div
                    class="login-dashboard-slide"
                    :style="
                      '--background-image-url:url(' +
                      getImageUrl(promotion.image) +
                      ')'
                    "
                    @click="viewPromotion(promotion)"
                  >
                    <div class="slide-hover-overlay">
                      <span class="slide-hover-text">{{ $t("servicesPackages.clickToViewDetails") }}</span>
                    </div>
                    <div class="login-dashboard-slide--content">
                      <span class="slide-title">{{
                        promotion[getLocaleKey("title")]
                      }}</span>
                      <div class="slide-promo-info" v-if="promotion.promo_code">
                        <div class="promo-code">
                          {{ $t("promotions.code") }}:{{ promotion.promo_code }}
                        </div>
                      </div>
                    </div>
                    <div class="promo-discount">
                      <template v-if="promotion.discount_type === 'percentage'">
                        {{ translateNumber(promotion.discount) }}%
                        {{ $t("off") }}
                      </template>
                      <template v-else>
                        <img
                          class="dark-symbol-sm"
                          :src="getImageUrl(light_symbol)"
                          alt="currency icon"
                        />
                        {{ translateNumber(promotion.discount) }}
                        {{ $t("off") }}
                      </template>
                    </div>
                  </div>
                </swiper-slide>
                <div class="swiper-pagination" slot="pagination"></div>
              </swiper>
            </div>
          </div>
        </div>
        -->
        <b-card header-tag="div" no-body class="ash-card card-top-navigation">
          <b-card-body>
            <b-tabs
              pills
              slot="header"
              class="tabbed-card"
              @activate-tab="setActiveTab"
            >
              <b-tab
                :title="$t('servicesPackages.tabPackages')"
                :active="activeTab == 0"
              >
                <b-tabs
                  pills
                  class="packages-pills"
                  @activate-tab="activePackagesPill = $event"
                >
                  <b-tab
                    :title="$t('servicesPackages.packageList')"
                    :active="activePackagesPill == 0"
                  >
                    <div class="doctor-card-container">
                      <template
                        v-if="
                          servicesPackagesContent &&
                          servicesPackagesContent.length
                        "
                      >
                        <div
                          class="doctor-card"
                          v-for="content in servicesPackagesContent"
                          :key="'doctor-card-' + content.id"
                        >
                          <div class="doctor-image">
                            <img
                              :src="getImageUrl(content.thumbnail)"
                              alt="doctor-image"
                            />
                          </div>
                          <div class="doctor-name">
                            {{ content[getLocaleKey("title")] }}
                          </div>
                          <div class="doctor-speciality">
                            {{ content[getLocaleKey("description")] }}
                          </div>
                          <div class="doctor-name direction-ltr mt-auto mb-3">
                            <img
                              class="dark-symbol-sm"
                              :src="getImageUrl(dark_symbol)"
                              alt=""
                            />
                            {{ translateNumber(content.price) }}
                          </div>
                          <button
                            class="btn btn-primary make-appointment"
                            @click="setSelectedContent(content)"
                          >
                            {{ $t("servicesPackages.viewDetails") }}
                          </button>
                        </div>
                      </template>
                      <template v-else>
                        <div class="no-data">{{ $t("noData") }}</div>
                      </template>
                    </div>
                  </b-tab>
                  <b-tab
                    :title="$t('servicesPackages.bookedPackages')"
                    :active="activePackagesPill == 1"
                  >
                    <div class="doctor-card-container">
                      <template
                        v-if="bookedPackagesList && bookedPackagesList.length"
                      >
                        <div
                          class="doctor-card"
                          v-for="content in bookedPackagesList"
                          :key="'doctor-card-' + content.id"
                          :class="{
                            partial: content.transaction_status != 'completed',
                          }"
                        >
                          <div class="doctor-image">
                            <img
                              :src="getImageUrl(content.package.thumbnail)"
                              alt="doctor-image"
                            />
                          </div>
                          <div class="doctor-name">
                            {{ content.package[getLocaleKey("title")] }}
                          </div>
                          <div class="doctor-speciality">
                            {{ content.package[getLocaleKey("description")] }}
                          </div>
                          <div class="doctor-name direction-ltr mt-auto">
                            <img
                              class="dark-symbol-sm"
                              :src="getImageUrl(dark_symbol)"
                              alt=""
                            />
                            {{
                              translateNumber(
                                content.transaction_status == "completed"
                                  ? content.amount
                                  : content.package.price
                              )
                            }}
                          </div>
                          <div class="doctor-speciality font-secondary">
                            {{
                              content.created_at
                                ? getLongDateAndTimeFromDateUtc(
                                    content.created_at
                                  )
                                : ""
                            }}
                          </div>
                          <button
                            class="btn btn-primary make-appointment"
                            @click="setSelectedContent(content, true)"
                          >
                            {{ $t("servicesPackages.viewDetails") }}
                          </button>
                          <div
                            class="card-side-banner"
                            v-if="content.transaction_status != 'completed'"
                          >
                            {{ $t("partialBooked") }}
                          </div>
                        </div>
                      </template>
                      <template v-else>
                        <div class="no-data">
                          {{ $t("noData") }}
                        </div>
                      </template>
                    </div>
                  </b-tab>
                </b-tabs>
              </b-tab>
              <b-tab
                :title="$t('servicesPackages.tabPromotionCodes')"
                :active="activeTab == 1"
              >
                <div class="doctor-card-container">
                  <template v-if="promotionList && promotionList.length">
                    <div
                      class="doctor-card promotion-code-card"
                      v-for="promotion in promotionList"
                      :key="'promo-card-' + promotion.id"
                    >
                      <div class="doctor-image">
                        <img
                          :src="getImageUrl(promotion.image)"
                          alt="promotion"
                        />
                      </div>
                      <div class="doctor-name">
                        {{ promotion[getLocaleKey("title")] }}
                      </div>
                      <div class="doctor-speciality mb-2">
                        <template v-if="promotion.promo_code">
                          <strong>
                            {{ $t("promotions.code") }}:
                            {{ promotion.promo_code }}
                          </strong>
                        </template>
                      </div>
                      <div class="doctor-speciality">
                        <template v-if="promotion[getLocaleKey('details')]">
                          {{ promotion[getLocaleKey("details")] }}
                        </template>
                      </div>
                      <div
                        class="doctor-name direction-ltr mt-auto mb-3 promo-discount-value"
                      >
                        <template
                          v-if="promotion.discount_type === 'percentage'"
                        >
                          {{ translateNumber(promotion.discount) }}%
                          {{ $t("off") }}
                        </template>
                        <template v-else>
                          <img
                            class="dark-symbol-sm"
                            :src="getImageUrl(dark_symbol)"
                            alt=""
                          />
                          {{ translateNumber(promotion.discount) }}
                          {{ $t("off") }}
                        </template>
                      </div>
                      <button
                        class="btn btn-primary make-appointment"
                        @click="viewPromotion(promotion)"
                      >
                        {{ $t("servicesPackages.viewDetails") }}
                      </button>
                    </div>
                  </template>
                  <template v-else>
                    <div class="no-data">{{ $t("noData") }}</div>
                  </template>
                </div>
              </b-tab>
              <!-- <b-tab
                :title="$t('servicesPackages.tabOffers')"
                :active="activeTab == 2"
              >
                <div class="coming-soon-container">
                  <span class="coming-soon-text">{{
                    $t("servicesPackages.offersComingSoon")
                  }}</span>
                </div>
              </b-tab> -->
            </b-tabs>
          </b-card-body>
        </b-card>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions } from "vuex";
import {
  servicesPackagesService,
  systemConfigService,
  promotionService,
} from "../../services";
import { swiper, swiperSlide } from "vue-awesome-swiper";
import "swiper/dist/css/swiper.css";

export default {
  components: {
    swiper,
    swiperSlide,
  },
  data() {
    return {
      servicesPackagesContent: null,
      activeTab: 0,
      activePackagesPill: 0,
      bookedPackagesList: null,
      promotionList: null,
      light_symbol: {},
      default_symbol: {},
      dark_symbol: {},
      swiperOption: {
        pagination: {
          el: ".swiper-pagination",
          clickable: true,
        },
      },
    };
  },
  mounted() {
    this.initializeData();
    this.fetchBookedPackages();
    this.fetchCurrency();
    this.fetchPromotionsList();
  },
  methods: {
    ...mapActions("servicesPackages", ["setSelectedPackage"]),
    ...mapActions("promotion", ["setSelectedPromotion", "setPromotionsList"]),
    setSelectedContent(content, is_booked = false) {
      this.setSelectedPackage(content);
      this.navigateTo(
        "Services Packages Details" + (is_booked ? " Booked" : ""),
        {
          method: is_booked ? "booked" : "available",
        }
      );
    },
    setActiveTab(tab) {
      this.activeTab = tab;
    },
    initializeData() {
      servicesPackagesService.fetchPackages().then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.servicesPackagesContent = [...data];
          } else {
            this.failureToast(response.data.messsage);
          }
        },
        (error) => {
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        }
      );
    },
    fetchCurrency() {
      systemConfigService.fetchConfig("?title=APPLICATION_CONFIG").then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.systemConfig = { ...data[0] };

            let config = JSON.parse(this.systemConfig.value);

            if (config && config.currency) {
              this.light_symbol = config.currency.light_symbol;
              this.dark_symbol = config.currency.dark_symbol;
              this.default_symbol = config.currency.default_symbol;
            }
          } else {
            this.failureToast(response.data.message);
          }
        },
        (error) => {
          if (!this.isAPIAborted(error)) {
            this.failureToast(error.response.data.message);
          }
        }
      );
    },
    fetchBookedPackages() {
      servicesPackagesService.fetchBookedPackages().then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.bookedPackagesList = [...data];
          } else {
            this.failureToast(response.data.messsage);
          }
        },
        (error) => {
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        }
      );
    },
    fetchPromotionsList() {
      promotionService.fetchPromotions("?only_active=true").then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.promotionList = [...data];
            this.setPromotionsList(this.promotionList);
          } else {
            this.failureToast(response.data.messsage);
          }
        },
        (error) => {
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        }
      );
    },
    viewPromotion(promotion) {
      this.setSelectedPromotion(promotion);
      this.navigateTo("Promotion Details");
    },
  },
};
</script>

<style lang="scss" scoped>
.doctor-list-container {
  .doctor-card-container {
    margin-top: 0;
    .doctor-card {
      border: none;
      margin-bottom: 0;
      background-color: var(--theme-tertiary);
      position: relative;
      .make-appointment {
        font-size: 1.25em;
        padding-block: 0.5em;
        margin-top: 1rem;
      }
      .doctor-image {
        height: 13.75rem;
        background: url(../../assets/images/loader.gif);
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        display: flex;
        align-items: center;
        img {
          height: 100%;
          width: 100%;
          object-fit: cover;
        }
      }
      .doctor-speciality {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }
  @media (max-width: 575px) and (min-width: 376px) {
    .card .card-body {
      padding: 2rem 0.5rem;
    }
    .doctor-card-container {
      gap: 1rem;
      .doctor-card {
        width: calc(50% - 0.5rem);
      }
    }
  }
}
.danger-icon {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  color: #ff0000;
  font-size: 1.5rem;
}
.dark-symbol-sm {
  max-width: 1.4rem;
  max-height: 1.4rem;
}

/* Promotion carousel CSS (commented out)
::v-deep .swiper-pagination-bullet-active {
  background: var(--theme-default) !important;
}

::v-deep .swiper-pagination-bullet {
  aspect-ratio: 1;
  height: 0.938rem;
  width: auto;
  background: white;
  opacity: 1;
}
*/

/* Inner pills (Packages List, Booked Packages) stay above cards, not as main tabs */
.packages-pills {
  margin-top: 0;
  ::v-deep .nav-pills {
    position: relative;
    top: auto;
    right: auto;
    width: auto;
    margin-bottom: 1rem;
    gap: 0.25rem;
    li a {
      width: auto;
      min-width: 6rem;
      height: auto;
      min-height: 2.5rem;
      padding: 0.5rem 1rem;
      font-size: 1rem;
      border-radius: 0.875rem;
    }
  }
}

.coming-soon-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 22rem;
  padding: 2rem;
  background: #fff;
  .coming-soon-text {
    font-size: 1.75rem;
    color: #34495e;
    font-weight: 500;
    letter-spacing: 0.02em;
    font-family: inherit;
  }
}

/* Promotion carousel CSS (commented out)
.rtl .swiper-pagination {
  text-align: center;
}
.rtl .promo-discount {
  right: unset !important;
  left: 1rem;
}
.promotions-banner {
  margin-bottom: 5rem;
  cursor: pointer;
  .background-image {
    z-index: 0;
  }
  .swiper-container {
    border-radius: 1.25rem;
  }
  .login-dashboard-slide {
    --background-image-url: url("../../assets/images/loader.gif");
    position: relative;
    display: flex;
    align-items: center;
    padding: 1.5rem 2rem 2rem;
    background: var(--background-image-url);
    background-position: center;
    background-repeat: no-repeat;
    background-size: contain;
    width: 100%;
    min-height: 6rem;
    aspect-ratio: 17 / 4;
    z-index: 0;
    @media (max-width: 660px) {
      padding: 0.75rem 1rem 1rem;
    }
    &::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, #2b4e6663, transparent);
      background-position: center;
      background-repeat: repeat;
      background-size: contain;
      width: 100%;
      aspect-ratio: 15 / 4;
      filter: blur(10px);
      z-index: -1;
    }

    .slide-hover-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #00000021;
      opacity: 0;
      transition: opacity 0.3s ease;
      z-index: 1;
      border-radius: inherit;
    }
    &:hover .slide-hover-overlay {
      opacity: 1;
    }
    .slide-hover-text {
      color: white;
      font-size: 1.5rem;
      text-shadow: 0 1px 3px rgba(20, 20, 20, 0.6);
      display: flex;
      align-items: center;
      padding: 0.5rem 1rem;
      @media (max-width: 768px) {
        font-size: 1.15rem;
      }
    }

    .promo-discount {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: var(--theme-secondary);
      height: fit-content;
      padding: 0.5rem 1rem;
      color: white;
      border-radius: 10px;
      font-size: 1rem;
      .dark-symbol-sm {
        max-width: 1.2rem;
        max-height: 1.2rem;
      }
    }
    .rtl &--content {
      direction: rtl;
      width: 100%;
    }
    &--content {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      color: white;
      font-weight: bold;
      height: fit-content;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
      .slide-title {
        font-size: 2.563rem;
        line-height: 3.063rem;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        @media (max-width: 768px) {
          font-size: 2rem;
          line-height: 2rem;
        }
      }
      .slide-promo-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 1.25rem;
        line-height: 1.5rem;
        @media (max-width: 768px) {
          font-size: 1rem;
        }
        .promo-code {
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          font-family: monospace;
        }
      }
    }
  }
}
*/
</style>