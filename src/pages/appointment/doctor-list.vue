<template>
  <div class="doctor-list-container page-body-container standard-width">
    <back-navigation
      :backLink="
        isBookingFlow
          ? 'Find Specialist' + (getIsGuest ? ' Guest' : '')
          : 'default'
      "
      :title="$t('doctorList.physicianList')"
    />
    <div class="search-box" :class="{ 'top-padding': !getIsGuest }">
      <div class="search-icon">
        <i class="fa fa-search" aria-hidden="true"></i>
      </div>
      <div class="search-input">
        <b-form-input
          :placeholder="$t('doctorList.search')"
          id="type-search"
          type="search"
          v-model="searchDoctorQuery"
          :formatter="alphabetsOnly"
          debounce="1000"
        ></b-form-input>
      </div>
    </div>
    <div class="doctor-card-container">
      <div class="no-data" v-if="filteredDoctors == null">
        {{ $t("loading") }}
      </div>
      <template v-else-if="!filteredDoctors.length">
        <div class="no-data">
          {{ $t(!searchDoctorQuery ? "noRecord" : "doctorList.noData") }}
        </div>
      </template>
      <template v-else>
        <div
          class="doctor-card"
          v-for="doctor in filteredDoctors"
          :key="'doctor-card-' + doctor.id"
          :class="{
            // unavailable: doctor.has_schedule == 'NO',
            // 'fully-booked': doctor.doctor_availability == 'NO',
          }"
        >
          <div class="doctor-image">
            <img
              :src="getImageUrl(doctor.photo || doctor)"
              alt="doctor-image"
            />
          </div>
          <div class="doctor-name">
            {{ getFullName(doctor, $t("dr")) }}
          </div>
          <div class="doctor-speciality">
            {{ parseDoctorSpeciality(doctor) }}
          </div>
          <button
            class="btn btn-primary make-appointment"
            @click="setSelectedDoctor(doctor)"
          >
            {{ $t("doctorList.viewDetails") }}
          </button>
        </div>
      </template>
    </div>
    <div ref="sentinel" class="loading-sentinel no-data" style="opacity: 0">
      {{ $t("loading") }}
    </div>
    <nearest-availability-modal
      @select="selectNearestAvailability"
      @close="hideNearestAvailabilityModal"
    />
    <select-appointment-type-modal
      @select="selectBookingType"
      @close="hideSelectAppointmentTypeModal"
    />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { appointmentService } from "../../services";
import NearestAppointmentModal from "./nearest-availability-modal";
import SelectAppointmentTypeModal from "./select-appointment-type-modal";
export default {
  data() {
    return {
      searchDoctorQuery: "",
      filteredDoctors: null,
      isBookingFlow: false,
      currentPage: 1,
      loadingMore: false,
      allDoctorsFetched: false,
    };
  },
  components: {
    "nearest-availability-modal": NearestAppointmentModal,
    "select-appointment-type-modal": SelectAppointmentTypeModal,
  },
  computed: {
    ...mapGetters("appointment", [
      "getDoctorsList",
      "getBookingClinic",
      "getBookingSpeciality",
      "getBookingSubSpeciality",
      "getBookingSelectedSpeciality",
      "getBookingMethod",
      "getBookingDate",
    ]),
    isBookAConsultationFlow() {
      return !["onsite", "online", "home-healthcare"].includes(
        this.getBookingMethod
      );
    },
  },
  mounted() {
    this.isBookingFlow = ["Doctor List", "Doctor List Guest"].includes(
      this.$route.name
    );
    if (
      this.isBookingFlow &&
      (!this.getBookingSelectedSpeciality || !this.getBookingMethod)
    ) {
      this.navigateTo("Find Specialist" + (this.getIsGuest ? " Guest" : ""));
      return;
    }
    this.setBookingDoctor(null);
    this.fetchDoctorList();
    this.setupObserver();
  },
  watch: {
    searchDoctorQuery() {
      this.filteredDoctors = [];
      this.currentPage = 1;
      this.allDoctorsFetched = false;
      this.fetchDoctorList();
    },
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
    ]),
    openNearestAvailabilityModal() {
      this.$bvModal.show("nearestAvailabilityCustomModal");
    },
    openSelectAppointmentTypeModal() {
      this.$bvModal.show("selectAppointmentTypeCustomModal");
    },
    hideNearestAvailabilityModal() {
      this.$bvModal.hide("nearestAvailabilityCustomModal");
    },
    hideSelectAppointmentTypeModal() {
      this.$bvModal.hide("selectAppointmentTypeCustomModal");
    },
    isDoctorAvailableForBooking(doctor) {
      return (
        this.isBookingFlow &&
        (doctor.has_schedule == "NO" || doctor.doctor_availability == "NO")
      );
    },
    setSelectedDoctor(doctor) {
      this.setBookingDoctor(doctor);
      this.setBookingStartTime(null);
      this.setBookingEndTime(null);
      this.setBookingAmount(100);
      if (this.isBookingFlow && this.isBookAConsultationFlow) {
        this.openSelectAppointmentTypeModal();
        return;
      }
      this.navigateTo(
        (this.isBookingFlow ? "Doctor Details" : "Specialist Details") +
          (this.getIsGuest ? " Guest" : "")
      );
    },
    selectNearestAvailability(date) {
      this.setBookingNearestDate(this.removeDateTime(date));
      if (this.isBookingFlow && this.isBookAConsultationFlow) {
        this.openSelectAppointmentTypeModal();
        return;
      }
      this.navigateTo(
        (this.isBookingFlow ? "Doctor Details" : "Specialist Details") +
          (this.getIsGuest ? " Guest" : "")
      );
    },
    selectBookingType(type) {
      this.setBookingMethod(type);
      this.navigateTo(
        (this.isBookingFlow ? "Doctor Details" : "Specialist Details") +
          (this.getIsGuest ? " Guest" : "")
      );
    },
    fetchDoctorList() {
      if (this.loadingMore || this.allDoctorsFetched) return;

      this.loadingMore = true;
      let speciality = null;
      let clinic = null;

      if (this.isBookingFlow) {
        speciality = this.getBookingSelectedSpeciality.id;
        if (this.getBookingMethod == "onsite") {
          clinic = this.getBookingClinic.id;
        }
      }

      let method = null;
      if (
        this.getBookingMethod == "onsite" ||
        this.getBookingMethod == "online"
      ) {
        method = this.getBookingMethod;
      }

      appointmentService
        .searchDoctors(
          speciality,
          clinic,
          method,
          this.currentAppLang,
          this.searchDoctorQuery,
          12,
          this.currentPage
        )
        .then(
          (res) => {
            let response = res.data;
            if (response.status) {
              const doctors = response.data.items;
              if (doctors.length) {
                this.filteredDoctors = [
                  ...(this.filteredDoctors || []),
                  ...doctors,
                ];
                this.currentPage++;
                this.setDoctorsList(this.filteredDoctors);
              }
              this.allDoctorsFetched =
                response.data.total_records <= this.filteredDoctors.length;
            } else {
              this.filteredDoctors = [];
              this.failureToast(response.message);
            }
            this.loadingMore = false;
          },
          (error) => {
            this.filteredDoctors = [];
            if (!this.isAPIAborted(error))
              this.failureToast(
                error.response &&
                  error.response.data &&
                  error.response.data.message
              );
          }
        );
    },
    setupObserver() {
      const sentinel = this.$refs.sentinel;

      if (!sentinel) return;

      const observer = new IntersectionObserver((entries) => {
        const target = entries[0];
        if (target.isIntersecting) {
          this.fetchDoctorList();
        }
      });

      observer.observe(sentinel);
    },
  },
};
</script>

<style lang="scss" scoped></style>
