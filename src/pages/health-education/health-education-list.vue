<template>
  <div class="doctor-list-container page-body-container standard-width">
    <back-navigation :title="$t('healthEducation.title')" />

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

    <!-- SEARCH MODE: show all matching results from entire hierarchy -->
    <div v-if="hasSearchQuery" class="doctor-card-container">
      <template v-if="searchResults && searchResults.length">
        <!-- Folders/Sub-folders from search -->
        <div
          v-for="item in searchResults.filter(r => r.type === 'folder' || r.type === 'subfolder')"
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

        <!-- Articles from search -->
        <div
          v-for="item in searchResults.filter(r => r.type === 'article')"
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

    <!-- ROOT LEVEL: show top folders (when no search) -->
    <div v-else-if="!currentFolder" class="doctor-card-container">
      <template v-if="healthEducationContent && healthEducationContent.length">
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
      </template>
      <template v-else>
        <div class="no-data">{{ $t("healthEducation.noData") }}</div>
      </template>
    </div>

    <!-- INSIDE A FOLDER: show that folder card + its sub-folders and articles as cards (when no search) -->
    <div v-else class="doctor-card-container">
      <!-- Selected folder card (same design, click to go back to all folders) -->
      <div class="doctor-card current-folder-card" @click="goBackLevel">
        <div class="doctor-image">
          <img :src="getImageUrl(currentFolder.icon)" alt="folder-image" />
        </div>
        <div class="type-badge-row">
          <span class="type-badge">
            {{ $t("healthEducation.folder") }}
          </span>
        </div>
        <div class="doctor-name">
          {{ currentFolder[getLocaleKey("name")] }}
        </div>
        <div class="doctor-speciality">
          {{ $t("healthEducation.articles") }} :
          {{
            currentFolder.articles && currentFolder.articles.length
              ? currentFolder.articles.length
              : 0
          }}
          ,
          {{ $t("healthEducation.subFolders") }} :
          {{
            currentFolder.sub_folders && currentFolder.sub_folders.length
              ? currentFolder.sub_folders.length
              : 0
          }}
        </div>
        <!-- keep same button but disabled, just for design -->
        <button class="btn btn-primary make-appointment" disabled>
          {{ getFolderButtonLabel(currentFolder) }}
        </button>
      </div>

      <!-- Children (sub-folders + articles) as cards -->
      <div class="doctor-card-container folder-children">
        <!-- Sub-folder cards (filtered by search) -->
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

        <!-- Article cards (filtered by search) -->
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
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions } from "vuex";
import { healthEducationService } from "../../services";
export default {
  data() {
    return {
      healthEducationContent: null,
      currentFolder: null,
      articleSearch: "",
    };
  },
  computed: {
    hasSearchQuery() {
      return (this.articleSearch || "").trim().length > 0;
    },
    searchResults() {
      if (!this.hasSearchQuery || !this.healthEducationContent) return [];
      const q = (this.articleSearch || "").toLowerCase().trim();
      const results = [];

      // Recursive function to search through folders, sub-folders, and articles
      const searchRecursive = (folders, parentIcon = null) => {
        if (!folders || !Array.isArray(folders)) return;

        folders.forEach((folder) => {
          const folderName = (
            folder.name ||
            folder.name_ar ||
            ""
          ).toLowerCase();
          const folderIcon = folder.icon || parentIcon;

          // Check if folder name matches
          if (folderName.includes(q)) {
            results.push({
              ...folder,
              type: parentIcon ? "subfolder" : "folder",
            });
          }

          // Search articles in this folder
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

          // Recursively search sub-folders
          if (folder.sub_folders && Array.isArray(folder.sub_folders)) {
            searchRecursive(folder.sub_folders, folderIcon);
          }
        });
      };

      searchRecursive(this.healthEducationContent);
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
  },
  mounted() {
    this.initializeData();
  },
  methods: {
    ...mapActions("healthEducation", ["setSelectedHealthEducation"]),
    getTypeLabel(type) {
      // Map type to correct translation key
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
    openFolder(folder) {
      this.currentFolder = folder;
      // Clear search when opening a folder so we can see its contents
      this.articleSearch = "";
      window.scrollTo(0, 0);
    },
    goBackLevel() {
      // Go back to initial state: show all top-level folders again
      this.currentFolder = null;
      this.articleSearch = ""; // Clear search when going back
      window.scrollTo(0, 0);
    },
    openArticle(article) {
      if (!article || !article.id) {
        return;
      }
      this.setSelectedHealthEducation(article);
      this.navigateTo(
        "Health Education Details" + (this.getIsGuest ? " Guest" : ""),
        {
          id: article.id,
        }
      );
    },
    initializeData() {
      healthEducationService.fetchFolders().then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.healthEducationContent = [...data];
            console.log("Folders are:", this.healthEducationContent);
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
.doctor-list-container .doctor-card-container .folder-children {
  flex-wrap: nowrap;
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

  &.current-folder-card {
    cursor: pointer;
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