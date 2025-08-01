<template>
  <div>
    <div class="page-wrapper" :class="layoutobj">
      <div class="page-header">
        <Header />
      </div>
      <div class="page-body-wrapper">
        <div class="bg-overlay"></div>
        <div class="page-body">
          <div class="categories-container">
            <!-- <div class="categories-wrapper w200">
            <div class="particular-category" v-for="(category,index) of categories" :key="index" @click="goToCategoryProducts(category)">
              <div class="icon"> -->
            <!-- <img :src="category.icon" alt=""> -->
            <!-- <component :is="category.icon"/>
              </div>
              <div class="category-title">
                {{ $t(category.title) }}
              </div>
            </div>
          </div> -->
          </div>
          <!-- <transition name="fadeIn" enter-active-class="animated fadeIn">
            <div @click="switchLanguage" class="language-switcher">
          {{ layoutType == "ltr" ? "ع" : "En" }}
        </div>
            <router-view class="view"></router-view>
          </transition> -->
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
import AuthRequired from "./dialogs/auth-required.vue";

export default {
  name: "pharmacy-body",
  // props:['sidebar_toggle_var'],
  components: {
    Header,
    Sidebar,
    Footer,
    TapTop,
    AuthRequired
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
    ...mapGetters("user", ["getUserInfo"]),
    layoutobject: {
      get: function () {
        return JSON.parse(
          JSON.stringify(
            layoutClasses.find(
              (item) => Object.keys(item).pop() === this.layout.settings.layout
            )
          )
        )[this.layout.settings.layout];
      },
      set: function () {
        this.layoutobj = layoutClasses.find(
          (item) => Object.keys(item).pop() === this.layout.settings.layout
        );
        this.layoutobj = JSON.parse(JSON.stringify(this.layoutobj))[
          this.layout.settings.layout
        ];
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
    this.layoutobj = JSON.parse(JSON.stringify(this.layoutobj))[
      this.layout.settings.layout
    ];
    this.$store.dispatch("menu/setNavLinkActive", { path: this.$route.path });
    this.checkTermsAndConditions();
  },
  mounted() {
    const currentLayout = userService.getSelectedLayout();
    if (currentLayout) {
      this.layoutType = currentLayout;
    }
    this.updateLayout();
  },
  methods: {
    async updateLayout(layoutType) {
      console.log(layoutType, 'layout type')
      if (layoutType) this.layoutType = layoutType;
      this.$store.dispatch("layout/setLayoutType", this.layoutType);
      this.$i18n.locale = this.layoutType == "rtl" ? "ar" : "en";
      userService.setSelectedLayout(this.layoutType);
      if (userService.isAuthenticatedUser())
        await userService.changeLanguage(this.$i18n.locale);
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


    ...mapActions("user", ["setUserInfo"]),
    checkTermsAndConditions() {
      let userInfo = userService.currentUser();
      this.setUserInfo(userInfo);
      if (!userInfo.is_privacy_agreed && !this.isDoctor) {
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
        this.layoutobj = JSON.parse(JSON.stringify(this.layoutobj))[
          this.layout.settings.layout
        ];
      }
    },
    // sidebar_toggle(value) {
    //   this.sidebar_toggle_var = !value;
    // },
    // mobiletoggle_toggle(value) {
    //   this.mobileheader_toggle_var = value;
    // },
    handleResize() {
      this.$store.dispatch("menu/resizetoggle");
    },
    // removeoverlay() {
    //   this.$store.state.menu.activeoverlay = false;
    //   if (window.innerWidth < 991) {
    //     this.$store.state.menu.togglesidebar = false;
    //   }
    //   this.menuItems.filter((menuItem) => {
    //     menuItem.active = false;
    //   });
    // },
    goToCategoryProducts(category) {
      this.$router.push({ name: 'Categorized Products', query: { ...category } })
    }
  },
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
