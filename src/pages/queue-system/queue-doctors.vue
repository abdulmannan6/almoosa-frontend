<template>
  <div class="doctor-list-container page-body-container standard-width">
    <back-navigation
      :backLink="'Patient Walkin'"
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
            {{
              doctor.speciality
                ? doctor.speciality[getLocaleKey("title")]
                : doctor.speciality_id || "N/A"
            }}
          </div>
          <button
            class="btn btn-primary make-appointment"
            @click="setSelectedDoctor(doctor)"
          >
            {{ $t("queueSystem.bookAppointment") }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { appointmentService } from "../../services";
export default {
  data() {
    return {
      searchDoctorQuery: "",
      filteredDoctors: null,
      isBookingFlow: false,
    };
  },
  components: {},
  computed: {
    ...mapGetters("appointment", [
      "getDoctorsList",
      "getBookingClinic",
      "getBookingSpeciality",
      "getBookingSubSpeciality",
      "getBookingSelectedSpeciality",
      "getBookingMethod",
      "getBookingDate",
      "getBookingDoctor",
      "getTicketData"
    ]),
  },
  mounted() {
    console.log("Speciality Id is", this.getBookingSelectedSpeciality.id);
    this.setBookingDoctor(null);
    this.fetchDoctorList();
  },
  watch: {
    searchDoctorQuery(val) {
      this.filteredDoctors = [
        ...this.getDoctorsList.filter((x) =>
          this.getFullName(x).toLowerCase().includes(val.toLowerCase())
        ),
      ];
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
      "setBookingSpeciality",
    ]),

    walkinTicket() {
      let payload = {
        type: "W",
        department_id: this.getBookingSelectedSpeciality.id,
        doctor_id: parseInt(this.getBookingDoctor.id),
      };
      // console.log("creating walk-in ticket data", payload);

      appointmentService.walkinTicketV1(payload).then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data;
            // Emit event to refresh ticket list
            this.$root.$emit("refresh-ticket-list", data);
            this.successToast(this.$t("queueSystem.tokenSuccess"));
            this.navigateTo("Ticket List");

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
    setSelectedDoctor(doctor) {
      this.setBookingDoctor(doctor);
      this.setBookingSpeciality(this.getBookingSelectedSpeciality);
      // console.log("doctor dep id is", this.getBookingSelectedSpeciality.id);
      // console.log("doctor is", this.getBookingDoctor.id);
      this.walkinTicket();
    },
    fetchDoctorList() {
      let speciality = this.getBookingSelectedSpeciality.id;
      let clinic = null;
      let method = null;

      appointmentService
        .findDoctors(speciality, clinic, method, this.currentAppLang)
        .then(
          (res) => {
            let response = res.data;
            if (response.status) {
              this.setDoctorsList(response.data.items);
              this.filteredDoctors = [...response.data.items];
            } else {
              this.filteredDoctors = [];
              this.failureToast(response.message);
            }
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
  },
};
</script>

<style lang="scss" scoped></style>
