<template>
  <div
    class="my-medical-insurance-container standard-width page-body-container login-form"
  >
    <back-navigation :title="$t('queueSystem.list')" backLink="default" />

    <div class="row">
      <div class="col-sm-12">
        <div class="add-new-ticket">
          <div class="add-new-ticket-container" @click="openQueueSystemModal()">
            <div class="icon">
              <img src="../../assets/images/add.svg" alt="add" />
            </div>
            <div class="text">
              {{ $t("queueSystem.newRequest") }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="col-sm-12">
        <b-card
          header-tag="div"
          no-body
          class="ash-card card-wizard simple transparent"
        >
          <b-card-body class="py-0 px-3 mt-4">
            <div class="loading no-data" v-if="ticketList == null">
              {{ $t("loading") }}
            </div>
            <div class="no-data" v-else-if="!ticketList.length">
              {{ $t("noData") }}
            </div>
            <div class="appointment-list" v-else>
              <div
                class="appointment-list-item"
                v-for="(ticket, index) in ticketList"
                :key="'upcoming-appointment-id' + index + ticket.id"
              >
                <div class="appointment-time">
                  <div class="appointment-time-day">
                    {{ getDate(ticket.created_at) }}
                  </div>
                  <div class="appointment-time-day">
                    {{ getYear(ticket.created_at) }}
                  </div>
                  <div class="appointment-time-time">
                    {{ getTimeFromDate(ticket.created_at, true) }}
                  </div>
                </div>
                <div class="appointment-card default">
                  <div class="appointment-details appointment-flex">
                    <div class="doctor-name">
                      <div>
                        {{ ticket.current_department[getLocaleKey("title")] || "N/A" }}
                      </div>
                      <div>
                        {{ $t("queueSystem.tokenNo") }} {{ ticket.token }}
                      </div>
                      <div class="view-btn">
                        <button
                          class="btn btn-primary make-appointment"
                          @click="makeClickedCheckin(ticket)"
                        >
                          {{ $t("queueSystem.checkin") }}
                        </button>
                      </div>
                    </div>
                    <div class="bar-code">
                      <img :src="ticket.bar_code" alt="" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </b-card-body>
        </b-card>
      </div>
    </div>
    <queue-system-modal />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { appointmentService } from "../../services";
import queueSystemModal from "@/pages/queue-system/queue-system-modal.vue";

export default {
  components: {
    "queue-system-modal": queueSystemModal,
  },
  data() {
    return {
      ticketList: null,
    };
  },
  mounted() {
    // console.log("Current route is:", this.$route.name);
    this.getTicket();
    this.$root.$on("refresh-ticket-list", this.getTicket);
  },
  beforeDestroy() {
    // Remove listener to avoid memory leaks
    this.$root.$off("refresh-ticket-list", this.getTicket);
  },
  computed: {
    ...mapGetters("appointment", [
      "getBookingSpeciality",
      "getBookingSelectedSpeciality",
      "getSelectedAppointment",
      "getTicketData",
    ]),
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
    getTicket() {
      appointmentService.getTicketV1().then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.ticketList = [...data];
            // console.log("Patient Ticket is", this.ticketList);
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
    makeClickedCheckin(ticket) {
      console.log("check-in payload is", ticket);
      this.setTicketData(ticket);
      console.log("getting ticket data", this.getTicketData);
      this.navigateTo("Checkin Departments");
    },
    openQueueSystemModal() {
      //   console.log("Opening the modal in ticket list");
      this.$bvModal.show("queueSystemCustomModal");
    },
  },
};
</script>

<style lang="scss">
.add-new-ticket {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.5rem;
}

.add-new-ticket > .icon {
  cursor: pointer;
}

.appointment-time-span {
  position: unset !important;
}

.appointment-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.view-btn {
  margin-top: 0.5rem;
}

.bar-code > img {
  width: 10rem !important;
  height: 4rem !important;
}

.add-new-ticket-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}
</style>
