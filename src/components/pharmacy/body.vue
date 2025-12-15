<template>
  <div>
    <div class="page-wrapper" :class="layoutobj">
      <div class="page-header">
        <Header />
        <template v-if="runCustomLoader()">
          <LineLoader />
        </template>
      </div>
      <div class="page-body-wrapper">
        <div class="bg-overlay"></div>
        <div class="page-body">
          <div class="categories-container"></div>
          <div class="page-container">
            <div @click="updateLayout(layoutType === 'ltr' ? 'rtl' : 'ltr')" class="language-switcher">
              {{ layoutType == "ltr" ? "ع" : "En" }}
            </div>
            <router-view></router-view>
          </div>
        </div>
        <Footer />
        <template v-if="openAuthDialog">
          <AuthRequired />
        </template>
        <template v-if="openOrderModeDialog">
          <SelectingShippingMethod />
        </template>
        <template v-if="openStockComparisonDialog">
          <BranchesStockComparison />
        </template>
      </div>
      <TapTop />
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters, mapState } from "vuex";
import { layoutClasses } from "../../constants/layout";
import Header from "./header";
import Sidebar from "../sidebar.vue";
import Footer from "../footer";
import TapTop from "../taptop";
import { userService } from "../../services";
import SelectingShippingMethod from "./dialogs/selecting-shipping-method.vue";
import LineLoader from "./line-loader.vue";
import AuthRequired from "./dialogs/auth-required.vue";
import { ROUTE_ACTIONS, ROUTE_NAMES } from "../../constants/epharmacy";
import BranchesStockComparison from "./dialogs/branches-stock-comparison.vue";

export default {
  name: "pharmacy-body",
  components: {
    Header,
    Sidebar,
    Footer,
    TapTop,
    SelectingShippingMethod,
    LineLoader,
    AuthRequired,
    BranchesStockComparison
  },
  data() {
    return {
      mobileheader_toggle_var: false,
      sidebar_toggle_var: false,
      horizontal_Sidebar: true,
      resized: false,
      layoutType: "ltr",
      layoutobj: {},
      categories: [
        { title: 'personal-care', icon: 'personal-care-svg' },
        { title: 'treatment-and-medicine', icon: 'treatment-and-medicine-svg' },
        { title: 'vitamins', icon: 'vitamins-svg' },
        { title: 'health-and-wellness', icon: 'healthcare-svg' },
        { title: 'beauty-care', icon: 'beauty-svg' },
        { title: 'mother-and-baby', icon: 'pregnant-svg' }
      ]
    };
  },
  computed: {
    ...mapState({
      menuItems: (state) => state.menu.data,
      layout: (state) => state.layout.layout,
      togglesidebar: (state) => state.menu.togglesidebar,
      activeoverlay: (state) => state.menu.activeoverlay,
    }),
    ...mapGetters("user", ["getUserInfo", 'getLoading']),
    ...mapGetters("pharmacy", ['orderMode', 'userLocation', 'deliveryBranch', 'deliveryAddress', 'openOrderModeDialog', 'openStockComparisonDialog']),
    layoutobject: {
      get: function () {
        const foundLayout = layoutClasses.find(
          (item) => Object.keys(item).pop() === this.layout.settings.layout
        );
        if (foundLayout) {
          return JSON.parse(
            JSON.stringify(foundLayout)
          )[this.layout.settings.layout];
        }
        return 'compact-wrapper'; // Fallback
      },
      set: function () {
        this.layoutobj = layoutClasses.find(
          (item) => Object.keys(item).pop() === this.layout.settings.layout
        );
        if (this.layoutobj) {
          this.layoutobj = JSON.parse(JSON.stringify(this.layoutobj))[
            this.layout.settings.layout
          ];
        } else {
          this.layoutobj = 'compact-wrapper'; // Fallback
        }
        return this.layoutobj;
      },
    },
  },
  watch: {
    $route(route) {
      this.menuItems.filter((items) => {
        if (items.path === this.$route.path)
          this.$store.dispatch("menu/setActiveRoute", items);
        if (!items.children) return false;
        items.children.filter((subItems) => {
          if (subItems.path === this.$route.path)
            this.$store.dispatch("menu/setActiveRoute", subItems);
          if (!subItems.children) return false;
          subItems.children.filter((subSubItems) => {
            if (subSubItems.path === this.$route.path)
              this.$store.dispatch("menu/setActiveRoute", subSubItems);
          });
        });
      });
      this.layoutobj = layoutClasses.find(
        (item) => Object.keys(item).pop() === this.layout.settings.layout
      );
      this.setLayoutObject();
      this.$store.dispatch("menu/setNavLinkActive", { path: route.path });
      this.checkTermsAndConditions();
      this.validateShippingInfo();
      this.handleRouteActions();
    },
    sidebar_toggle_var: function () {
      this.resized =
        this.width <= 991 ? !this.sidebar_toggle_var : this.sidebar_toggle_var;
    },
  },
  created() {
    window.addEventListener("resize", this.handleResize);
    this.handleResize();
    this.resized = this.sidebar_toggle_var;
    this.$store.dispatch("layout/set");
    this.layout.settings.layout = this.$route.query.layout
      ? this.$route.query.layout
      : "Dubai";
    this.layoutobj = layoutClasses.find(
      (item) => Object.keys(item).pop() === this.layout.settings.layout
    );
    if (this.layoutobj) {
      this.layoutobj = JSON.parse(JSON.stringify(this.layoutobj))[
        this.layout.settings.layout
      ];
    } else {
      // Fallback to default layout if not found
      this.layoutobj = 'compact-wrapper';
    }
    this.$store.dispatch("menu/setNavLinkActive", { path: this.$route.path });
    this.checkTermsAndConditions();
  },
  mounted() {
    const currentLayout = userService.getSelectedLayout();
    if (currentLayout) {
      this.layoutType = currentLayout;
    }
    this.updateLayout();
    this.validateShippingInfo();
  },
  methods: {
    ...mapActions("user", ["setUserInfo"]),
    async updateLayout(layoutType) {
      if (layoutType) this.layoutType = layoutType;
      this.$store.dispatch("layout/setLayoutType", this.layoutType);
      this.$i18n.locale = this.layoutType == "rtl" ? "ar" : "en";
      userService.setSelectedLayout(this.layoutType);
      if (userService.isAuthenticatedUser())
        await userService.changeLanguage(this.$i18n.locale);
    },
    handleRouteActions(){
      const {query} = this.$route;
      if(query.action === ROUTE_ACTIONS.OPEN_SHIPPING_DIALOG){
        if(!this.openOrderModeDialog) this.toggleOrderModeDialog();
      }
    },
    runCustomLoader() {
      return this.showCustomLoader && !this.getLoading
    },

    switchLanguage() {
      const layout = null
      if (layout) {
        this.layoutType = layout;
      } else {
        this.layoutType = this.layoutType == "ltr" ? "rtl" : "ltr";
      }
      this.$store.dispatch("layout/setLayoutType", this.layoutType);
      this.$i18n.locale = this.layoutType == "rtl" ? "ar" : "en";
    },
    checkTermsAndConditions() {
      let userInfo = userService.currentUser();
      this.setUserInfo(userInfo);
      if (userInfo && !userInfo.is_privacy_agreed && !this.isDoctor) {
        this.navigateTo("Terms and Condition");
      }
    },
    setLayoutObject() {
      if (
        (window.innerWidth < 991 &&
          this.layout.settings.layout === "LosAngeles") ||
        (window.innerWidth < 991 &&
          this.layout.settings.layout === "Singapore") ||
        (window.innerWidth < 991 && this.layout.settings.layout === "Barcelona")
      ) {
        if (this.layoutobj) {
          const newlayout = JSON.parse(
            JSON.stringify(this.layoutobj).replace(
              "horizontal-wrapper",
              "compact-wrapper"
            )
          );
          this.layoutobj = JSON.parse(JSON.stringify(newlayout))[
            this.layout.settings.layout
          ];
        } else {
          this.layoutobj = 'compact-wrapper';
        }
      } else {
        if (this.layoutobj) {
          this.layoutobj = JSON.parse(JSON.stringify(this.layoutobj))[
            this.layout.settings.layout
          ];
        } else {
          this.layoutobj = 'compact-wrapper';
        }
      }
    },
    handleResize() {
      this.$store.dispatch("menu/resizetoggle");
    },
    goToCategoryProducts(category) {
      this.$router.push({ name: 'Categorized Products', query: { ...category } })
    },
    validateShippingInfo(){
      const triggerRoutes = [
        ROUTE_NAMES.PHARMACY_DASHBOARD
      ]
      if(triggerRoutes.includes(this.$route.name)){
        const isShippingInfoValid = this.isShippingInfoValid();
        if(!isShippingInfoValid) this.toggleOrderModeDialog();
      }
    },
    listenForPopState(){
      window.addEventListener('popstate', (event) => {
        console.log(event, 'eent')
      })
    }
  },
  beforeDestroy(){
    if(this.openOrderModeDialog){
      this.toggleOrderModeDialog();
    }
  }
};
</script>

<style lang="scss" scoped>
.categories-container {
  width: 100%;
  display: flex;
  justify-content: center;
  padding-top: 1em;

  .categories-wrapper {
    margin: auto;
    display: flex;
    gap: 1em;

    .particular-category {
      padding: .6em 1em;
      display: flex;
      gap: .5em;
      align-items: center;
      background: rgba(248, 248, 248, 1);
      border-radius: 200px;
      cursor: pointer;

      &:hover {
        background: var(--theme-default);

        .category-title {
          color: white;
        }

        .icon svg /deep/ path {
          stroke: white;
          fill: white;
        }
      }

      .icon {
        width: 28px;
        height: 28px;

        svg {
          width: 28px;
          height: 28px;
        }
      }

      .category-title {
        font-size: 16px;
        font-weight: 400;
        color: #1E445C;
      }
    }
  }
}

.language-switcher {
  position: absolute;
  right: -5px;
  top: -0.5rem;
  background: var(--theme-default);
  padding: 1rem;
  border-radius: 5px;
  color: var(--light);
  cursor: pointer;
}

.page-header {
  display: flex !important;
  flex-direction: column;
}

.page-body {
  padding-bottom: 6rem !important;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  @media screen and (max-width: 575.98px) {
    margin-bottom: 5em;
  }

  .page-container {
    @media screen and (max-width: 1300px) {
      padding-left: 1.5em;
      padding-right: 1.5em;
    }

    @media screen and (max-width: 420px) {
      padding-left: 1em;
      padding-right: 1em;
    }
  }
}
</style>
