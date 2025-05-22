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
          debounce="1000"
        ></b-form-input>
      </div>
    </div>
    <div class="date-time-container row mt-3" v-if="isBookingFlow">
      <div class="col-md-3">
        <ash-datepicker
          :placeholder="$t('doctorList.date')"
          v-model="selectedDate"
          disableDate="forward"
        />
      </div>

      <div
        class="col-md-3 from-timepicker"
        :style="{ zIndex: openTimepicker === 'from' ? 1 : 'auto' }"
      >
        <ash-timepicker
          :placeholder="$t('doctorList.fromTime')"
          v-model="fromSelectedTime"
          id="fromTimePicker"
          :step="timeSlotStep"
          :disableTimes="[]"
          :disabled="!selectedDate"
        />
      </div>

      <div class="col-md-3 to-timepicker">
        <ash-timepicker
          :placeholder="$t('doctorList.toTime')"
          v-model="toSelectedTime"
          id="toTimePicker"
          :step="timeSlotStep"
          :disableTimes="[]"
          :disabled="!selectedDate"
        />
      </div>
      <div class="col-md-3 btn-container">
        <button
          :disabled="!selectedDate"
          class="btn btn-primary make-appointment filter-doctor"
          @click="fetchFilteredDoctors()"
        >
          {{ $t("doctorList.apply") }}
        </button>

        <button
          v-if="selectedDate"
          class="btn btn-secondary make-appointment filter-doctor"
          @click="clearFilter()"
        >
          {{ $t("doctorList.clear") }}
        </button>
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
import moment from "moment";
export default {
  data() {
    return {
      searchDoctorQuery: "",
      filteredDoctors: null,
      isBookingFlow: false,
      currentPage: 1,
      loadingMore: false,
      allDoctorsFetched: false,
      selectedDate: null,
      fromSelectedTime: null,
      toSelectedTime: null,
      fromTime: null,
      toTime: null,
      openTimepicker: null,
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
    timeSlotStep() {
      const parent = this.getBookingSpeciality;
      const selected = this.getBookingSelectedSpeciality;

      // console.log("Selected Speciality:", selected);
      // console.log("Parent Speciality:", parent);

      if (!parent || !selected) {
        console.log("Either parent or selected speciality is missing");
        return "";
      }

      const matchedChild = parent.childSpecialities.find(
        (child) => child.id === selected.id
      );

      // console.log("Matched Child:", matchedChild);

      if (matchedChild && matchedChild.time_slot_step) {
        console.log("Using child time_slot_step:", matchedChild.time_slot_step);
        return matchedChild.time_slot_step;
      }

      console.log("Using parent time_slot_step:", parent.time_slot_step);
      return parent.time_slot_step || "";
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
      this.setBookingDate(this.selectedDate);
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
    clearFilter() {
      this.selectedDate = null;
      this.fromSelectedTime = null;
      this.toSelectedTime = null;

      this.fromTime = null;
      this.toTime = null;

      this.currentPage = 1;
      this.filteredDoctors = [];
      this.allDoctorsFetched = false;

      this.fetchDoctorList();
    },
    fetchFilteredDoctors() {
      if (!this.fromSelectedTime || !this.toSelectedTime) {
        console.error("Please select both 'From' and 'To' times.");
        this.failureToast(this.$t("doctorList.selectTime"));
        return;
      }

      const from = this.moment(this.fromSelectedTime, "HH:mm:ss");
      let to = this.moment(this.toSelectedTime, "HH:mm:ss");
      const now = this.moment();

      const isToday =
        this.selectedDate && this.moment(this.selectedDate).isSame(now, "day");
      if (isToday) {
        if (from.isBefore(now)) {
          this.failureToast(this.$t("doctorList.fromTimePastError"));
          return;
        }

        if (to.isBefore(now)) {
          this.failureToast(this.$t("doctorList.toTimePastError"));
          return;
        }
      }

      if (this.toSelectedTime <= this.fromSelectedTime) {
        this.failureToast(this.$t("doctorList.toTimeGreaterError"));
        return;
      }

      this.fromTime = from.locale("en").format("hh:mm A");
      this.toTime = to.locale("en").format("hh:mm A");

      console.log("From:", this.fromTime);
      console.log("To:", this.toTime);

      this.currentPage = 1;
      this.filteredDoctors = [];
      this.loadingMore = false;
      this.allDoctorsFetched = false;

      this.fetchDoctorList();
    },
    fetchDoctorList() {
      let date = this.selectedDate;
      let from = this.fromTime;
      let to = this.toTime;

      // if ((this.loadingMore || this.allDoctorsFetched) && !(this.selectedDate && this.fromTime && this.toTime)) return;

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
          this.currentPage,
          from,
          to,
          date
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

<style lang="scss" scoped>
.filter-doctor {
  margin-block: 0.5rem;
  max-width: 100%;
}
.btn-container {
  display: flex;
  gap: 0.5rem;
}
@media only screen and (max-width: 575.98px) {
  .btn-container {
    flex-direction: column;
    gap: 0rem;
  }
}
</style>
