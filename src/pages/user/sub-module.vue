<template>
  <div class="timeline-details-container page-body-container standard-width">
    <back-navigation :title="$t('modules.submodules')" />
    <div class="row">
      <div class="col-lg-6">
        <div class="accordion mt-4" role="tablist">
          <b-card
            no-body
            class="transparent mb-2"
            v-for="(item, index) in visibleSubModules"
            :key="'child-' + index"
          >
            <b-card-header
              header-tag="header"
              class="p-1 accordion-tab"
              role="tab"
            >
              <a
                block
                v-b-toggle="'accordion-9999'"
                class="btn btn-tertiary"
                @click="navigateToChild(item)"
              >
                {{ item.title }}
                <div class="icon"></div>
              </a>
            </b-card-header>
          </b-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";

export default {
  data() {
    return {};
  },

  mounted() {
    if (!this.getSubModules || this.getSubModules.length === 0) {
      console.warn("No submodules found — redirecting...");
      this.navigateTo("default");
    }
  },
  computed: {
    ...mapGetters("user", ["getSubModules"]),
    visibleSubModules() {
      return (this.getSubModules || []).filter((sub) => sub.is_visible);
    },
  },

  methods: {
    ...mapActions("user", ["setUserLink"]),

    navigateToChild(item) {
      this.setUserLink(item.url);
      console.log(item);
      this.$router.push({ name: "Module Iframe" });
    },
  },
};
</script>

<style lang="scss" scoped>
.accordion {
  .card {
    &:has(.not-collapsed) {
      .accordion-tab {
        .btn {
          background-color: var(--theme-secondary) !important;
          border-color: var(--theme-secondary) !important;
          color: var(--theme-tertiary);
          font-family: "DiodrumArabicSemiBold";
          .icon {
            transform: rotateZ(90deg);
          }
        }
      }
    }
    .card-header {
      .btn {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem;
        gap: 1rem;
        border-radius: 12px;
        font-family: "DiodrumArabicSemiBold";
        cursor: default;

        > div {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
      }
    }
    .accordion-tab {
      border-bottom: none;
      .btn {
        background-color: var(--theme-tertiary) !important;
        border-color: var(--theme-tertiary) !important;
        color: var(--theme-secondary);
        &.btn-primary {
          background-color: var(--theme-default) !important;
          border-color: var(--theme-default) !important;
          color: var(--white);
        }
        font-family: "DiodrumArabicMedium";
        cursor: pointer;
        .icon {
          &::before {
            content: "\F054";
          }
          transition: 0.2s transform;
          display: inline-block;
          font: normal normal normal 14px/1 FontAwesome;
          font-size: 0.75em;
          text-rendering: auto;
          -webkit-font-smoothing: antialiased;
        }
      }
    }
    .card-body {
      padding-block: 1rem;
      padding-inline: 1rem;
      .card-text {
        .heading {
          font-size: 1rem;
          color: var(--theme-default);
        }
        .description {
          font-size: 1rem;
          color: black;
          line-height: 1.2em;
          margin-bottom: 0.5em;
        }
      }
    }
  }
}
</style>
