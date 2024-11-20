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
          {{ $t("queueSystem.regenerateTicket") }}
        </button>
      </div>
    </div>
  </div>
</template>
<script>
import { mapActions, mapGetters } from "vuex";
import { systemConfigService, userService } from "../../services";

export default {
  data() {
    return {
      departments: [], // Add this line to hold department data
      searchQuery: "",
      selectedDepartment: null,
      backRoute: "Ticket List",
    };
  },
  computed: {
    filteredDepartments() {
      if (!this.searchQuery) return this.departments;
      return this.departments.filter((dept) =>
        dept.title.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    },
    ...mapGetters("appointment", [
      "getDoctorsList",
      "getBookingClinic",
      "getBookingSpeciality",
      "getBookingSubSpeciality",
      "getBookingSelectedSpeciality",
      "getBookingMethod",
      "getBookingDate",
      "getBookingDoctor",
      "getTicketData",
    ]),
  },
  mounted() {
    console.log(
      "getting ticket data in checkin flow",
      this.getTicketData.token
    );
    if (!this.getTicketData) {
      this.navigateTo("Ticket List");
    }
    this.fetchQueueSystem();
  },
  methods: {
    ...mapActions("appointment", [
      "setBookingDoctor",
      "setBookingStartTime",
      "setBookingEndTime",
      "setBookingAmount",
      "setDoctorsList",
      "setBookingDate",
      "setBookingNearestDate",
      "setBookingMethod",
      "setBookingSpeciality",
      "setTicketData",
    ]),
    fetchQueueSystem() {
      systemConfigService.fetchQueue("?title=QUEUE_SYSTEM_CONFIG").then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            console.log("Data in patient queue system is", data);
            this.systemConfig = { ...data[0] };
            let config = JSON.parse(this.systemConfig.value);
            if (config && config.checkin_departments) {
              console.log(
                "Departments from config is",
                config.checkin_departments
              );
              this.departments = config.checkin_departments;
            }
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

    // findSpecialist() {
    //   if (!this.selectedDepartment) {
    //     this.failureToast(this.$t("queueSystem.selectDepartment"));
    //     return;
    //   }
    //   this.setBookingSpeciality(this.selectedDepartment);
    //   console.log("Selected Doctor:", this.getBookingSelectedSpeciality.id);
    //   //
    //   this.navigateTo("Queue Doctors");
    // },

    findSpecialist() {
      let payload = {
        token: this.getTicketData.token,
        department_id: this.selectedDepartment,
      };
      // this.navigateTo("Ticket List");

      console.log("check-in payload is", payload);
      if (!this.selectedDepartment) {
        this.failureToast(this.$t("queueSystem.selectDepartment"));
        return;
      }
      return;
      appointmentService.makeCheckinV1(payload).then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data;
            console.log(" walk-in ticket data in response", data);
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
  },
};
</script>
