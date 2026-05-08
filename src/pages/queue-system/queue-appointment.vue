<template>
  <div
    class="upcoming-appointment-container page-body-container standard-width"
  >
    <div class="d-flex">
      <back-navigation
        :title="$t('upcomingAppointment.heading')"
        :subTitle="$t('upcomingAppointment.subHeading')"
        backLink="default"
      />
    </div>
    <div class="row">
      <div class="col-sm-12">
        <b-card
          header-tag="div"
          no-body
          class="ash-card card-wizard card-top-navigation"
        >
          <b-card-body>
            <div
              class="appointment-list"
              :class="{
                noData: !allAppointments || !allAppointments.length,
              }"
            >
              <div
                class="appointment-list-item"
                v-for="appointment in allAppointments"
                :key="'upcoming-appointment-id' + appointment.id"
              >
                <div class="appointment-time">
                  <div class="appointment-time-day">
                    {{ getDate(appointment.booked_date) }}
                  </div>
                  <div class="appointment-time-day">
                    {{ getYear(appointment.booked_date) }}
                  </div>
                  <div class="appointment-time-time">
                    {{ getTimeFromDate(appointment.start_time, true) }}
                  </div>
                </div>
                <div
                  class="appointment-card"
                  @click="viewDetails(appointment)"
                  :class="
                    isDoctor ? 'default' : getStatusClass(appointment.status)
                  "
                >
                  <div class="doctor-avatar">
                    <img
                      :src="
                        getImageUrl(
                          appointment[isDoctor ? 'patient' : 'doctor'].photo
                        )
                      "
                      alt=""
                    />
                  </div>
                  <div class="appointment-details">
                    <div class="doctor-name">
                      {{
                        getFullName(
                          appointment[isDoctor ? "patient" : "doctor"]
                        )
                      }}
                    </div>
                    <div class="doctor-speciality">
                      {{
                        appointment.doctor[getLocaleKey("speciality")] || "N/A"
                      }}
                    </div>
                    <div class="appointment-status">
                      {{
                        $t("paymentStatus." + appointment.status.toLowerCase())
                      }}
                    </div>
                  </div>
                </div>
              </div>
              <div class="no-data" v-if="appointmentStatus == 'loading'">
                {{ $t("loading") }}
              </div>
              <div class="no-data" v-else-if="!allAppointments.length">
                {{ $t("noData") }}
              </div>
            </div>
          </b-card-body>
        </b-card>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { appointmentService } from "../../services";
export default {
  data() {
    return {
      onsiteAppointments: [],
      virtualAppointments: [],
      allAppointments: [],
      appointmentStatus: "loading",
      activeTab: null,
      showCalendar: false,
      fromDate: null,
      toDate: null,
      dateRange: null,
      defaultStart: null,
      defaultEnd: null,
      totalOnsiteAppointments: [],
      totalVirtualAppointments: [],
    };
  },
  watch: {

  },
  mounted() {
    this.getAppointments();
    this.setSelectedAppointment(null);
  },
  computed: {
    ...mapGetters("appointment", ["getSelectedAppointment"]),
    ...mapGetters("user", ["getUserInfo"]),
    backLink() {
      if (localStorage.getItem("guardianInfo")) {
        return "default";
      } else if (this.isDoctor) {
        return "default";
      } else {
        return "Medical File";
      }
    },
  },
  methods: {
    ...mapActions("appointment", ["setSelectedAppointment"]),

    appointmentTicket() {
      let payload = {
        type: "A",
        appointment_id: this.getSelectedAppointment.id,
      };
      appointmentService.appointmentTicketV1(payload).then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data;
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
    viewDetails(appointment) {
      this.setSelectedAppointment(appointment);
      this.appointmentTicket();
    },
    getStatusClass(status) {
      if (status.toLowerCase() == "unpaid") return "warning";
      else if (status.toLowerCase() == "cancelled") return "danger";
      else return "success";
    },
    getPatientSubDetails(patient) {
      let selected = null;
      if (patient.mrn_number) {
        selected = "mrn_number";
      } else if (patient.saudi_id) {
        selected = "saudi_id";
      } else if (patient.iqama) {
        selected = "iqama";
      }
      if (selected)
        return (
          this.$t(selected) + ": " + this.translateNumber(patient[selected])
        );
      return "";
    },
    getAppointments() {

      let query = "?type=onsite";
      appointmentService.getQueueAppointemnts(query).then(
        (response) => {
          if (response.data.status) {
            this.allAppointments = response.data.data.items || [];
          } else {
            this.failureToast(response.data.messsage);
          }
          this.appointmentStatus = null;
        },
        (error) => {
          this.appointmentStatus = null;
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        }
      );
    },
    dateChange(val) {
      this.fromDate = val[0];
      this.toDate = val[1];

      if (!this.fromDate || this.toDate) {
        this.showCalendar = false;
      }
      if (this.fromDate && this.fromDate == this.toDate) {
        let date = new Date(this.toDate);
        date.setDate(date.getDate() + 1);
        this.toDate = this.dateFormatter(date, "YYYY-MM-DD", false, "en");
      }
      this.filterAppointments();
    },
    disabledBeforeTodayAndAfterAWeek(date) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return date < today;
    },
    filterAppointments() {
      let filteredVirtualAppointments = this.totalVirtualAppointments;
      let filteredOnsiteAppointments = this.totalOnsiteAppointments;

      if (this.fromDate && this.toDate) {
        const date = (date) => new Date(date);
        const fromDate = date(this.fromDate);
        const toDate = date(this.toDate);
        const isAppointmentInRange = (bookedDate) =>
          date(bookedDate) >= fromDate && date(bookedDate) < toDate;

        filteredVirtualAppointments = this.totalVirtualAppointments.filter(
          (appointment) => isAppointmentInRange(appointment.booked_date)
        );
        filteredOnsiteAppointments = this.totalOnsiteAppointments.filter(
          (appointment) => isAppointmentInRange(appointment.booked_date)
        );
      }

      this.virtualAppointments = filteredVirtualAppointments;
      this.onsiteAppointments = filteredOnsiteAppointments;
    },
  },
};
</script>

<style lang="scss">
.filters-dropdown-menu {
  right: unset;
}

.d-flex {
  justify-content: space-between;
}
</style>
