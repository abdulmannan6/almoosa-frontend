<template>
  <div class="doctor-list-container page-body-container standard-width">
    <he-back-navigation
      :title="$t('healthEducation.title')"
      @back="handleBack"
    />

    <!-- Breadcrumbs (folder hierarchy) -->
    <div v-if="currentFolder" class="he-breadcrumbs-wrap">
      <div class="he-breadcrumbs" role="navigation" aria-label="Breadcrumb">
        <span class="he-breadcrumb-item" @click="goToRoot">
          <span class="he-breadcrumb-text">{{
            $t("healthEducation.title")
          }}</span>
          <span class="he-breadcrumb-sep">&gt;</span>
        </span>
        <span
          v-for="(bc, idx) in breadcrumbs"
          :key="'bc-' + bc.id + '-' + idx"
          class="he-breadcrumb-item"
          :class="{ active: idx === breadcrumbs.length - 1 }"
          @click="onBreadcrumbClick(idx)"
        >
          <span class="he-breadcrumb-text">{{ bc.label }}</span>
          <span v-if="idx < breadcrumbs.length - 1" class="he-breadcrumb-sep">
            &gt;
          </span>
        </span>
      </div>
    </div>

    <div class="search-box" :class="{ 'top-padding': !getIsGuest }">
      <div class="search-icon">
        <i class="fa fa-search" aria-hidden="true"></i>
      </div>
      <div class="search-input">
        <b-form-input
          :placeholder="$t('healthEducation.search')"
          id="type-search"
          type="search"
          v-model="articleSearch"
          debounce="1000"
        ></b-form-input>
      </div>
    </div>

    <div v-if="hasSearchQuery" class="doctor-card-container">
      <template v-if="searchResults && searchResults.length">
        <div
          v-for="item in searchResults.filter(
            (r) => r.type === 'folder' || r.type === 'subfolder'
          )"
          :key="'search-folder-' + item.id"
          class="doctor-card"
        >
          <div class="doctor-image">
            <img :src="getImageUrl(item.icon)" alt="folder-image" />
          </div>
          <div class="type-badge-row">
            <span class="type-badge">
              {{ getTypeLabel(item.type) }}
            </span>
          </div>
          <div class="doctor-name">
            {{ item[getLocaleKey("name")] }}
          </div>
          <div class="doctor-speciality">
            {{ $t("healthEducation.articles") }} :
            {{
              item.articles && item.articles.length ? item.articles.length : 0
            }}
            ,
            {{ $t("healthEducation.subFolders") }} :
            {{
              item.sub_folders && item.sub_folders.length
                ? item.sub_folders.length
                : 0
            }}
          </div>
          <button
            class="btn btn-primary make-appointment"
            @click="openFolder(item)"
          >
            {{ getFolderButtonLabel(item) }}
          </button>
        </div>

        <div
          v-for="item in searchResults.filter((r) => r.type === 'article')"
          :key="'search-article-' + item.id"
          class="doctor-card"
        >
          <div class="doctor-image">
            <img
              :src="getImageUrl(item.thumbnail || item.parentIcon)"
              alt="article-image"
            />
          </div>
          <div class="type-badge-row">
            <span class="type-badge">
              {{ $t("healthEducation.article") }}
            </span>
          </div>
          <div class="doctor-name">
            {{ item[getLocaleKey("title", "", "Ar")] }}
          </div>
          <button
            class="btn btn-primary make-appointment"
            @click="openArticle(item)"
          >
            {{ $t("healthEducation.view") }}
          </button>
        </div>
      </template>
      <template v-else>
        <div class="no-data">{{ $t("healthEducation.noData") }}</div>
      </template>
    </div>

    <div v-else-if="!currentFolder" class="doctor-card-container">
      <template
        v-if="
          (healthEducationContent && healthEducationContent.length) ||
          (rootArticles && rootArticles.length)
        "
      >
        <div
          class="doctor-card"
          v-for="content in healthEducationContent"
          :key="'doctor-card-' + content.id"
        >
          <div class="doctor-image">
            <img :src="getImageUrl(content.icon)" alt="folder-image" />
          </div>
          <div class="type-badge-row">
            <span class="type-badge">
              {{ $t("healthEducation.folder") }}
            </span>
          </div>
          <div class="doctor-name">
            {{ content[getLocaleKey("name")] }}
          </div>
          <div class="doctor-speciality">
            {{ $t("healthEducation.articles") }} :
            {{
              content.articles && content.articles.length
                ? content.articles.length
                : 0
            }}
            ,
            {{ $t("healthEducation.subFolders") }} :
            {{
              content.sub_folders && content.sub_folders.length
                ? content.sub_folders.length
                : 0
            }}
          </div>
          <button
            class="btn btn-primary make-appointment"
            @click="openFolder(content)"
          >
            {{ getFolderButtonLabel(content) }}
          </button>
        </div>

        <div
          class="doctor-card"
          v-for="article in rootArticles"
          :key="'root-article-' + article.id"
        >
          <div class="doctor-image">
            <img :src="getImageUrl(article.thumbnail)" alt="article-image" />
          </div>
          <div class="type-badge-row">
            <span class="type-badge">
              {{ $t("healthEducation.article") }}
            </span>
          </div>
          <div class="doctor-name">
            {{ article[getLocaleKey("title", "", "Ar")] }}
          </div>
          <button
            class="btn btn-primary make-appointment"
            @click="openArticle(article)"
          >
            {{ $t("healthEducation.view") }}
          </button>
        </div>
      </template>
      <template v-else>
        <div class="no-data">{{ $t("healthEducation.noData") }}</div>
      </template>
    </div>

    <div v-else class="doctor-card-container">
      <div
        v-for="sub in filteredSubFolders"
        :key="'subfolder-card-' + sub.id"
        class="doctor-card"
      >
        <div class="doctor-image">
          <img
            :src="getImageUrl(sub.icon || currentFolder.icon)"
            alt="folder-image"
          />
        </div>
        <div class="type-badge-row">
          <span class="type-badge">
            {{ $t("healthEducation.subFolder") }}
          </span>
        </div>
        <div class="doctor-name">
          {{ sub[getLocaleKey("name")] }}
        </div>
        <div class="doctor-speciality">
          {{ $t("healthEducation.articles") }} :
          {{ sub.articles && sub.articles.length ? sub.articles.length : 0 }}
          ,
          {{ $t("healthEducation.subFolders") }} :
          {{
            sub.sub_folders && sub.sub_folders.length
              ? sub.sub_folders.length
              : 0
          }}
        </div>
        <button
          class="btn btn-primary make-appointment"
          @click="openFolder(sub)"
        >
          {{ getFolderButtonLabel(sub) }}
        </button>
      </div>

      <div
        v-for="article in filteredArticles"
        :key="'article-card-' + article.id"
        class="doctor-card"
      >
        <div class="doctor-image">
          <img
            :src="getImageUrl(article.thumbnail || currentFolder.icon)"
            alt="article-image"
          />
        </div>
        <div class="type-badge-row">
          <span class="type-badge">
            {{ $t("healthEducation.article") }}
          </span>
        </div>
        <div class="doctor-name">
          {{ article[getLocaleKey("title", "", "Ar")] }}
        </div>
        <button
          class="btn btn-primary make-appointment"
          @click="openArticle(article)"
        >
          {{ $t("healthEducation.view") }}
        </button>
      </div>

      <div
        v-if="!filteredSubFolders.length && !filteredArticles.length"
        class="no-data"
      >
        {{ $t("healthEducation.noData") }}
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions } from "vuex";
import { healthEducationService } from "../../services";
import HeBackNavigation from "../../components/health-education/he-back-navigation.vue";

const PATH_QUERY_KEY = "path";

export default {
  components: {
    HeBackNavigation,
  },
  data() {
    return {
      healthEducationContent: null,
      rootArticles: [],
      folderPathIds: [],
      currentFolder: null,
      articleSearch: "",
    };
  },
  computed: {
    hasSearchQuery() {
      return (this.articleSearch || "").trim().length > 0;
    },
    searchResults() {
      if (!this.hasSearchQuery) return [];
      const q = (this.articleSearch || "").toLowerCase().trim();
      const results = [];
      if (this.rootArticles && Array.isArray(this.rootArticles)) {
        this.rootArticles.forEach((article) => {
          const articleTitle = (
            article.title ||
            article.titleAr ||
            article.name ||
            ""
          ).toLowerCase();
          if (articleTitle.includes(q)) {
            results.push({
              ...article,
              type: "article",
              parentIcon: article.thumbnail,
            });
          }
        });
      }

      const searchRecursive = (folders, parentIcon = null) => {
        if (!folders || !Array.isArray(folders)) return;

        folders.forEach((folder) => {
          const folderName = (
            folder.name ||
            folder.name_ar ||
            ""
          ).toLowerCase();
          const folderIcon = folder.icon || parentIcon;

          if (folderName.includes(q)) {
            results.push({
              ...folder,
              type: parentIcon ? "subfolder" : "folder",
            });
          }

          if (folder.articles && Array.isArray(folder.articles)) {
            folder.articles.forEach((article) => {
              const articleTitle = (
                article.title ||
                article.titleAr ||
                article.name ||
                ""
              ).toLowerCase();
              if (articleTitle.includes(q)) {
                results.push({
                  ...article,
                  type: "article",
                  parentIcon: folderIcon,
                });
              }
            });
          }

          if (folder.sub_folders && Array.isArray(folder.sub_folders)) {
            searchRecursive(folder.sub_folders, folderIcon);
          }
        });
      };

      if (this.healthEducationContent) {
        searchRecursive(this.healthEducationContent);
      }
      return results;
    },
    filteredSubFolders() {
      if (!this.currentFolder || !this.currentFolder.sub_folders) return [];
      const q = (this.articleSearch || "").toLowerCase().trim();
      if (!q) return this.currentFolder.sub_folders;

      return this.currentFolder.sub_folders.filter((sub) => {
        const name = (sub.name || sub.name_ar || "").toLowerCase();
        return name.includes(q);
      });
    },
    filteredArticles() {
      if (!this.currentFolder || !this.currentFolder.articles) return [];
      const q = (this.articleSearch || "").toLowerCase().trim();
      if (!q) return this.currentFolder.articles;

      return this.currentFolder.articles.filter((article) => {
        const title = (
          article.title ||
          article.titleAr ||
          article.name ||
          ""
        ).toLowerCase();
        return title.includes(q);
      });
    },
    breadcrumbs() {
      if (this.hasSearchQuery) return [];
      if (!this.healthEducationContent) return [];
      const ids = this.parsePathQuery();
      if (!ids.length) return [];

      const items = [];
      let list = this.healthEducationContent;
      for (const id of ids) {
        if (!list || !Array.isArray(list)) break;
        const folder = list.find((f) => f && f.id === id);
        if (!folder) break;
        items.push({
          id: folder.id,
          label:
            folder[this.getLocaleKey("name")] ||
            folder.name ||
            folder.name_ar ||
            "",
        });
        list = folder.sub_folders;
      }
      return items.filter((x) => x.label);
    },
  },
  mounted() {
    this.initializeData();
  },
  watch: {
    "$route.query": {
      handler() {
        if (this.healthEducationContent) {
          this.applyRouteFolderState();
        }
      },
      deep: true,
    },
  },
  methods: {
    ...mapActions("healthEducation", ["setSelectedHealthEducation"]),
    handleBack() {
      if (!this.hasSearchQuery) {
        const ids = this.parsePathQuery();
        if (ids && ids.length) {
          this.goBackLevel();
          return;
        }
      }
      this.$router.back();
    },
    getTypeLabel(type) {
      const typeMap = {
        folder: "healthEducation.folder",
        subfolder: "healthEducation.subFolder",
        article: "healthEducation.article",
      };
      return this.$t(typeMap[type] || "healthEducation.folder");
    },
    getFolderButtonLabel(folder) {
      const hasArticles =
        folder.articles &&
        Array.isArray(folder.articles) &&
        folder.articles.length;
      const hasSubFolders =
        folder.sub_folders &&
        Array.isArray(folder.sub_folders) &&
        folder.sub_folders.length;

      if (hasArticles && !hasSubFolders) {
        return this.$t("healthEducation.viewArticles");
      }
      if (!hasArticles && hasSubFolders) {
        return this.$t("healthEducation.viewSubFolders");
      }
      return this.$t("healthEducation.viewDetails");
    },
    parsePathQuery() {
      const raw =
        (this.$route.query && this.$route.query[PATH_QUERY_KEY]) || "";
      const str = Array.isArray(raw) ? raw[0] : raw;
      if (!str) return [];
      return (str + "")
        .split(",")
        .map((x) => parseInt((x || "").trim(), 10))
        .filter((n) => Number.isFinite(n) && n > 0);
    },
    pathToQueryValue(ids) {
      if (!ids || !ids.length) return undefined;
      return ids.join(",");
    },
    findFolderByPathIds(ids) {
      if (!ids || !ids.length) return null;
      let list = this.healthEducationContent;
      let current = null;
      for (const id of ids) {
        if (!list || !Array.isArray(list)) return null;
        current = list.find((f) => f && f.id === id);
        if (!current) return null;
        list = current.sub_folders;
      }
      return current || null;
    },
    applyRouteFolderState() {
      // Search mode is global; keep it separate from folder navigation.
      if (this.hasSearchQuery) return;

      const ids = this.parsePathQuery();
      this.folderPathIds = ids;
      this.currentFolder = this.findFolderByPathIds(ids);
    },
    onBreadcrumbClick(idx) {
      if (this.hasSearchQuery) return;
      // Current (last) breadcrumb is just a label, no navigation.
      if (idx === this.breadcrumbs.length - 1) return;

      const currentIds = this.parsePathQuery();
      const stepsBack = currentIds.length - (idx + 1);

      if (stepsBack > 0) {
        this.$router.go(-stepsBack);
      }
    },
    openFolder(folder) {
      if (!folder || !folder.id) return;

      // If user is in global search mode, keep existing behavior (no reliable path reconstruction).
      if (this.hasSearchQuery) {
        this.currentFolder = folder;
        this.articleSearch = "";
        return;
      }

      const currentIds = this.parsePathQuery();
      const nextIds = [...currentIds, folder.id];

      const query = { ...this.$route.query };
      if (nextIds.length)
        query[PATH_QUERY_KEY] = this.pathToQueryValue(nextIds);
      else delete query[PATH_QUERY_KEY];

      this.$router.push({ name: this.$route.name, query });
    },
    goBackLevel() {
      // One level up (maintain hierarchy)
      if (this.hasSearchQuery) {
        // If they were navigating inside search-mode folder preview, go back to root list.
        this.currentFolder = null;
        this.articleSearch = "";
        return;
      }

      const currentIds = this.parsePathQuery();
      const parentIds = currentIds.slice(0, -1);

      const query = { ...this.$route.query };
      if (parentIds.length)
        query[PATH_QUERY_KEY] = this.pathToQueryValue(parentIds);
      else delete query[PATH_QUERY_KEY];

      this.$router.push({ name: this.$route.name, query });
    },
    goToRoot() {
      const currentIds = this.parsePathQuery();
      if (currentIds.length > 0) {
        this.$router.go(-currentIds.length);
      }
    },
    openArticle(article) {
      if (!article || !article.id) {
        return;
      }
      this.setSelectedHealthEducation(article);

      const currentIds = this.hasSearchQuery ? [] : this.parsePathQuery();
      const name =
        "Health Education Details" + (this.getIsGuest ? " Guest" : "");
      const query = {};
      const pathVal = this.pathToQueryValue(currentIds);
      if (pathVal) query[PATH_QUERY_KEY] = pathVal;

      this.$router.push({ name, params: { id: article.id }, query });
    },
    initializeData() {
      healthEducationService.fetchFolders().then(
        (response) => {
          if (response.data.status) {
            const data = response.data.data;
            if (data.folders !== undefined) {
              this.healthEducationContent = data.folders || [];
              this.rootArticles = data.articles || [];
            } else if (data.items) {
              this.healthEducationContent = data.items;
              this.rootArticles = [];
            }
            this.applyRouteFolderState();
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
  },
};
</script>

<style lang="scss" scoped>
.he-breadcrumbs-wrap {
  display: flex;
  justify-content: flex-start;
  margin: 0.5rem 0 1rem;
}
.he-breadcrumbs {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem;
  border-radius: 5px;
  background: #f3f4f6; // light gray bar like screenshot
  border: 1px solid #d9dde6;
  color: #3b455a;
  user-select: none;

  // Keep it centered and pretty on wide screens,
  // but allow scrolling on small screens.
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}

@media (min-width: 992px) {
  .he-breadcrumbs {
    max-width: 900px;
  }
}
.he-breadcrumb-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
  font-size: 0.9rem;
  white-space: nowrap;
  padding: 0.1rem 0.15rem;
  border-radius: 4px;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background: rgba(0, 0, 0, 0.04);
  }

  &.active {
    cursor: default;
    font-weight: 700;
    background: transparent;
    pointer-events: none;
  }
}
.he-breadcrumb-text {
  text-decoration: none;
  line-height: 1;
}
.he-breadcrumb-sep {
  display: inline-flex;
  align-items: center;
  opacity: 0.6;
  font-size: 0.85rem;
  padding: 0 0.15rem;
}

.doctor-card {
  border: none;
  background-color: var(--theme-tertiary);
  .make-appointment {
    font-size: 1.25em;
    padding-block: 0.5em;
    margin-top: auto;
  }
  .doctor-image {
    height: 13.75rem;
    background: url(../../assets/images/loader.gif);
    background-size: contain;
    background-position: center;
    background-repeat: no-repeat;
    img {
      height: 100%;
      width: 100%;
      object-fit: cover;
    }
  }

  .type-badge-row {
    margin-bottom: 0.25rem;
    .type-badge {
      font-size: 0.75rem;
      padding: 0.125rem 0.5rem;
      border-radius: 999px;
      background-color: rgba(0, 0, 0, 0.05);
      color: #555;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
  }

  .folder-contents {
    font-size: 0.95rem;

    .folder-section-title {
      font-weight: 600;
      margin-bottom: 0.25rem;
    }

    ul {
      list-style: disc;
      padding-inline-start: 1.25rem;
      margin-bottom: 0.75rem;
    }

    a {
      cursor: pointer;
      color: var(--theme-primary);
      text-decoration: underline;
    }

    .subfolder-card {
      padding: 0.5rem 0;
      border-top: 1px solid rgba(0, 0, 0, 0.06);

      &:first-of-type {
        border-top: none;
      }

      .subfolder-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.25rem;

        .subfolder-name {
          font-weight: 600;
        }

        .subfolder-counts {
          font-size: 0.85rem;
          opacity: 0.8;
        }
      }
    }
  }
}
</style>