<template>
  <div
    class="find-specialist-container only-back-container page-body-container standard-width"
  >
    <back-navigation :backLink="backRoute" />
    <div
      class="specialist-section find-specialist-container-section block-section pb-3"
      style="position: relative"
    >
      <div class="heading-section">
        <div class="heading-icon">
          <img src="../../assets/images/speciality.svg" alt="speciality-icon" />
        </div>
        <div class="heading-text">
          <div class="heading-title">
            {{ $t("queueSystem.deparmtents") }}
          </div>
          <div class="heading-subTitle">
            {{ $t("queueSystem.findSpecialist") }}
          </div>
        </div>
      </div>
      <div class="search-box">
        <div class="search-icon">
          <i class="fa fa-search" aria-hidden="true"></i>
        </div>
        <div class="search-input">
          <b-form-input
            :placeholder="$t('queueSystem.searchDepartment')"
            id="type-search"
            type="search"
            v-model="searchQuery"
            :formatter="alphabetsOnly"
          ></b-form-input>
        </div>
      </div>
      <div class="body-section">
        <div class="specialities-container">
          <div
            class="speciality"
            :class="{
              active:
                selectedDepartment && selectedDepartment.id === department.id,
            }"
            v-for="department in filteredDepartments"
            :key="'find-speciality-' + department.id"
            @click="selectDepartment(department)"
          >
            <div class="speciality-image">
              <img :src="getImageUrl(department.icon)" alt="icon" />
            </div>
            <div class="speciality-label">
              {{ department[getLocaleKey("title")] }}
            </div>
          </div>
          <div class="loading pt-0 no-data" v-if="departments == null">
            {{ $t("loading") }}
          </div>
          <div class="no-data pt-0" v-else-if="!filteredDepartments.length">
            {{ $t("noRecord") }}
          </div>
        </div>
      </div>
      <div
        class="datetime-section find-specialist-container-section block-section"
      >
        <button @click="findSpecialist" class="btn btn-secondary">
          {{ $t("modules.Find Specialist") }}
        </button>
      </div>
    </div>
  </div>
</template>
<script>
import { mapActions, mapGetters } from "vuex";
import {
  appointmentService,
  systemConfigService,
  userService,
} from "../../services";

export default {
  data() {
    return {
      departments: [], // Add this line to hold department data
      searchQuery: "",
      selectedDepartment: null,
      backRoute: "default",
    };
  },
  computed: {
    filteredDepartments() {
      if (!this.searchQuery) return this.departments;
      return this.departments.filter((dept) =>
        dept.title.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    },
    ...mapGetters("appointment", ["getBookingSelectedSpeciality"]),
  },
  mounted() {
    this.fetchDepartment();
  },
  methods: {
    ...mapActions("appointment", ["setBookingSpeciality"]),
    fetchDepartment() {
      appointmentService.getDepartmentsV1().then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.departments = data;
            console.log("Fetch Department Data is", data);
          } else {
            this.failureToast(response.data.message);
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
    selectDepartment(department) {
      this.selectedDepartment = department;
      console.log("Selected Department is:", department);
    },
    findSpecialist() {
      if (!this.selectedDepartment) {
        this.failureToast(this.$t("queueSystem.selectDepartment"));
        return;
      }
      this.setBookingSpeciality(this.selectedDepartment);
      console.log("Selected Doctor:", this.getBookingSelectedSpeciality.id);
      //
      this.navigateTo("Queue Doctors");
    },
  },
};
</script>
