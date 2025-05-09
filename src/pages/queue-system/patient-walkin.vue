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
      <div
        class="location-section find-specialist-container-section block-section"
      >
        <div class="heading-section">
          <div class="heading-icon">
            <location-svg />
          </div>
          <div class="heading-text">
            <div class="heading-title">
              {{ $t("findSpecialist.chooseLocation") }}
            </div>
          </div>
        </div>
        <div class="body-section">
          <div class="location-card-container">
            <div
              class="location-card"
              :class="{
                active: selectedClinic.id == clinic.id,
              }"
              v-for="clinic in clinics"
              :key="'find-specialist-clinic-' + clinic.id"
              @click="setSelectedClinic(clinic)"
            >
              <div class="location-card-details">
                <div class="location-card-details-image">
                  <img :src="getImageUrl(clinic.image)" alt="clinic-image" />
                </div>
                <div class="location-card-details-info">
                  <div class="location-card-details-info-name">
                    {{ clinic[getLocaleKey("title")] }}
                  </div>
                  <div class="location-card-details-info-address">
                    {{ clinic[getLocaleKey("address")] }}
                  </div>
                  <div class="location-card-details-info-timing">
                    {{ clinic[getLocaleKey("timing")] }}
                  </div>
                </div>
              </div>
              <div class="location-card-map" v-if="false">
                <img
                  :src="getImageUrl(clinic.map_image)"
                  alt="clinic-map-image"
                />
              </div>
            </div>
            <div class="loading pt-0 no-data" v-if="clinics == null">
              {{ $t("loading") }}
            </div>
            <div class="no-data pt-0" v-else-if="!clinics || !clinics.length">
              {{ $t("noData") }}
            </div>
          </div>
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
          <div class="no-data pt-0" v-else-if="!departments.length">
            {{ $t("selectAnyDepartment") }}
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
      clinics: [],
      selectedClinic: {},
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
    this.fetchClinics();
  },
  methods: {
    ...mapActions("appointment", ["setBookingSpeciality" , "setBookingClinic"]),
    fetchClinics() {
      appointmentService.getQueueClinics().then(
        (response) => {
          if (response.data.status) {
            this.clinics = response.data.data.items;
            console.log("fetching clinics", this.clinics);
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

    fetchDepartment(clinicId) {
      let query = `?clinic_id=${clinicId}`;

      appointmentService.getDepartmentsV1(query).then(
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
    setSelectedClinic(clinic) {
      this.selectedClinic = clinic;
      console.log("Selected clinic is:", clinic);
      this.setBookingClinic(this.selectedClinic);
      this.fetchDepartment(clinic.id);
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
