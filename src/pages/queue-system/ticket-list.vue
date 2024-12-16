<template>
  <div
    class="ticket-list-container standard-width page-body-container login-form"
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
                <div class="appointment-card default w-100">
                  <div class="appointment-details">
                    <div class="doctor-name">
                      {{
                        ticket.current_department[getLocaleKey("title")] ||
                        "N/A"
                      }}
                    </div>
                    <div class="token-container my-3">
                      <div class="token doctor-name">
                        <b> {{ $t("queueSystem.tokenNo") }} </b>
                        {{ ticket.token }}
                      </div>
                      <div class="bar-code">
                        <img :src="ticket.bar_code" alt="" />
                      </div>
                    </div>
                    <div class="view-btn">
                      <button
                        class="btn btn-primary make-appointment"
                        @click="makeClickedCheckin(ticket)"
                      >
                        {{ $t("queueSystem.checkin") }}
                      </button>
                      <button
                        class="btn btn-secondary make-appointment"
                        @click="getStatus(ticket)"
                      >
                        {{ $t("queueSystem.viewDetails") }}
                      </button>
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
    <ticket-status-modal
      :status="selectedTicketStatus"
      :ticket="ticketData"
      @close="closeTicketStatusModal"
    />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { appointmentService } from "../../services";
import queueSystemModal from "@/pages/queue-system/queue-system-modal.vue";
import ticketStatusModal from "@/pages/queue-system/ticket-status-modal.vue";

export default {
  components: {
    "queue-system-modal": queueSystemModal,
    "ticket-status-modal": ticketStatusModal,
  },
  data() {
    return {
      ticketList: null,
      selectedTicketStatus: null,
      statusInterval: null,
      ticketData: null,
    };
  },
  mounted() {
    
    this.getTicket();
    this.$root.$on("refresh-ticket-list", this.getTicket);
  },
  beforeDestroy() {
    this.$root.$off("refresh-ticket-list", this.getTicket);
    this.clearPollingStatus(); 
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
    async getStatus(ticket) {
      let data = {
        token: ticket.token,
      };
      await appointmentService.getStatusV1(data).then(
        (response) => {
          if (response.data.status) {
            this.selectedTicketStatus = response.data.data;
            this.ticketData = ticket;
            this.setTicketData(ticket);
            this.openTicketStatusModal();
            this.startPollingStatus(ticket);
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
    startPollingStatus(ticket) {
      this.clearPollingStatus();

      this.statusInterval = setInterval(() => {
        console.log("Polling ticket status...");
        this.getStatus(ticket);
      }, 60000); 
    },
    clearPollingStatus() {
      if (this.statusInterval) {
        clearInterval(this.statusInterval);
        this.statusInterval = null;
      }
    },
    closeTicketStatusModal() {
      this.clearPollingStatus(); 
      this.selectedTicketStatus = null; 
    },

    makeClickedCheckin(ticket) {
      this.setTicketData(ticket);
      console.log("getting ticket data", this.getTicketData);
      this.navigateTo("Checkin Departments");
    },
    openQueueSystemModal() {
      this.$bvModal.show("queueSystemCustomModal");
    },
    openTicketStatusModal() {
      this.$bvModal.show("ticketStatusCustomModal");
    },
  },
};
</script>

<style lang="scss">
.ticket-list-container {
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
    display: flex;
    gap: 0.5rem;
    @media (max-width: 768px) {
      & > button {
        flex: 1;
      }
    }
  }
  .icon {
    width: 3rem;
    aspect-ratio: 1;
    img {
      width: 100%;
    }
  }

  .bar-code > img {
    width: 8rem !important;
    height: 3rem !important;
    @media (min-width: 992px) {
      width: 12rem !important;
      height: 4rem !important;
    }
  }

  .add-new-ticket-container {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
  }
  .token-container {
    display: flex;
    gap: 1rem;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
