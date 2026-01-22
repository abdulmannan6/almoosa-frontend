<template>
  <div class="main-dashboard-container" :class="{ 'standard-width': isDoctor }">
    <template v-if="isDoctor">
      <div class="consultation-section page-body-container">
        <div class="consultation-section--blocks no-sub-title gap-modifier">
          <div
            class="consultation-section--blocks--single large secondary custom-secondary custom-width"
            @click="navigateTo('Upcoming Appointment', { method: 'online' })"
          >
            <div class="title">
              {{ $t("modules.View Appointments") }}
              <div class="sub-title">
                {{
                  $t(
                    "modules.description.View your complete upcoming appointments"
                  )
                }}
              </div>
            </div>
            <div class="icon small-icon">
              <calendar-fill-svg />
            </div>
          </div>
          <div
            class="consultation-section--blocks--single large primary custom-primary custom-width"
            @click="navigateTo('InPatients')"
          >
            <div class="title">
              {{ $t("modules.View Inpatients") }}
              <div class="sub-title">
                {{
                  $t("modules.description.View your all inpatients data here")
                }}
              </div>
            </div>
            <div class="icon small-icon">
              <hospital-svg />
            </div>
          </div>
          <div
            class="consultation-section--blocks--single large secondary custom-secondary custom-width"
            @click="navigateTo('Discharge Patients')"
          >
            <div class="title">
              {{ $t("modules.View Discharge Patients") }}
              <div class="sub-title">
                {{
                  $t(
                    "modules.description.View your all discharge patients data here"
                  )
                }}
              </div>
            </div>
            <div class="icon small-icon">
              <discharge-svg />
            </div>
          </div>
          <div
            class="consultation-section--blocks--single large tertiary custom-tertiary custom-width"
            @click="navigateTo('Critical Results')"
          >
            <div class="title">
              {{ $t("modules.Critical Results") }}
              <div class="sub-title">
                {{
                  $t(
                    "modules.description.View your all critical outpatients data here"
                  )
                }}
              </div>
            </div>
            <div class="icon small-icon">
              <shield-svg />
            </div>
          </div>
          <div
            class="consultation-section--blocks--single large tertiary custom-tertiary custom-width"
            @click="navigateTo('Ovr')"
          >
            <div class="title">
              {{ $t("modules.Ovr") }}
              <div class="sub-title">
                {{
                  $t("modules.description.View your all ovr patients data here")
                }}
              </div>
            </div>
            <div class="icon small-icon png-sizing">
              <!-- <ovr-module-svg /> -->
              <img src="../assets/images/ovr-icon.png" alt="" />
            </div>
          </div>
        </div>
        <div class="consultation-section standard-width large">
          <div class="consultation-section--blocks">
            <div
              v-for="module in filteredModules"
              :key="'module-' + module.id"
              class="consultation-section--blocks--single"
              :class="{
                'parent-active':
                  module.children &&
                  module.children.length &&
                  openParentId === module.id,
              }"
              @click="toggleParent(module)"
            >
              <div class="title">{{ module.title }}</div>
              <div class="icon icon-width">
                <img
                  v-if="module.icon"
                  :src="module.icon"
                  class="dashboard-icon"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="today-appointment-section">
        <div class="loading no-data" v-if="todayAppointments == null">
          {{ $t("dashboard.fetchingTodayAppointment") }}
        </div>
        <div class="no-data" v-else-if="!todayAppointments.length">
          {{ $t("dashboard.noData") }}
        </div>
        <template v-else>
          <div class="main-heading">
            {{ $t("dashboard.yourToday") }}
            {{ translateNumber("" + todayAppointments.length) }}
            {{ $t("dashboard.appointments") }}
          </div>
          <div class="sub-heading">
            {{ $t("dashboard.changeDate") }}
          </div>
          <b-card header-tag="div" no-body class="ash-card card-wizard">
            <b-card-body class="py-0 px-3">
              <div class="appointment-list">
                <div
                  class="appointment-list-item"
                  v-for="appointment in todayAppointments"
                  :key="'upcoming-appointment-id' + appointment.id"
                >
                  <div class="appointment-time">
                    <div class="appointment-time-day">
                      {{ getDate(appointment.booked_date) }}
                    </div>
                    <div class="appointment-time-time">
                      {{
                        appointment.start_time
                          ? getTimeFromDate(appointment.start_time, true)
                          : ""
                      }}
                    </div>
                  </div>
                  <div class="appointment-card default">
                    <div class="doctor-avatar">
                      <img :src="getImageUrl(appointment.patient)" alt="" />
                    </div>
                    <div class="appointment-details">
                      <div class="doctor-name">
                        {{ getFullName(appointment.patient) }}
                      </div>
                      <div class="appointment-status">
                        <div class="appointment-time-span">
                          {{
                            appointment.start_time
                              ? getTimeFromDate(appointment.start_time, true) +
                                " - "
                              : ""
                          }}
                          {{
                            appointment.end_time
                              ? getTimeFromDate(appointment.end_time, true)
                              : ""
                          }}
                        </div>
                        {{
                          $t(
                            "bookAppointment." + appointment.type.toLowerCase()
                          )
                        }}
                      </div>
                      <button
                        class="btn btn-primary start-call-button"
                        v-if="
                          appointment.type &&
                          appointment.status &&
                          appointment.is_appt_billed &&
                          appointment.type.toLowerCase() == 'virtual' &&
                          appointment.status.toLowerCase() == 'paid'
                        "
                        @click="makeCall(appointment)"
                      >
                        {{ $t("startCall") }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </b-card-body>
          </b-card>
        </template>
      </div>
    </template>
    <template v-else>
      <div class="main-banner">
        <div class="background-image">
          <div class="carousel-inner" v-if="banners.length">
            <swiper class="swiper" :options="swiperOption" :slides-per-view="1">
              <swiper-slide v-for="slide in banners" :key="'slide-' + slide.id">
                <div class="carousel-item active">
                  <div
                    class="login-dashboard-slide"
                    :style="
                      '--background-image-url:url(' +
                      getImageUrl(slide.image) +
                      ')'
                    "
                  >
                    <div class="login-dashboard-slide--content">
                      <pre>{{ slide[getLocaleKey("text")] }}</pre>
                    </div>
                  </div>
                </div>
              </swiper-slide>
              <div class="swiper-pagination" slot="pagination"></div>
            </swiper>
          </div>
        </div>
        <div class="consultation-section standard-width">
          <div
            class="consultation-section--blocks three no-sub-title justify-content-center"
            :class="{ one: getUserInfo.isDependent }"
          >
            <div
              class="consultation-section--blocks--single large secondary flex-column-reverse"
              @click="navigateTo('Pharmacy Dashboard')"
            >
              <div class="title">
                {{ $t("epharmacy") }}
              </div>
              <div class="icon circle-shape">
                <pharmacy-svg />
              </div>
            </div>
            <div
              class="consultation-section--blocks--single large primary flex-column-reverse"
              @click="handleOpenConsultDialog()"
            >
              <div class="title">
                {{ $t("modules.Consultation") }}
                <div class="sub-title">
                  {{
                    $t(
                      "modules.description.Discover the best doctors in Almoosa Health Group"
                    )
                  }}
                </div>
              </div>
              <div class="icon circle-shape">
                <on-site-svg />
              </div>
            </div>
            <!-- <div class="consultation-section--blocks--single large secondary flex-column-reverse"
              @click="findASpecialist('online')"> -->
            <!-- <div class="new-badge">
                <new-badge-svg />
              </div> -->
            <!-- <div class="title">
                {{ $t("modules.Remote Consultations") }}
                <div class="sub-title">
                  {{
                    $t(
                      "modules.description.Discover the best doctors in Almoosa Health Group"
                    )
                  }}
                </div>
              </div>
              <div class="icon circle-shape">
                <remote-consultation-svg />
              </div>
            </div> -->
            <div
              class="consultation-section--blocks--single large tertiary flex-column-reverse"
              @click="onSpotConsultation()"
            >
              <div class="title custom-color">
                {{ $t("modules.RRT Consultations") }}
                <div class="sub-title">
                  {{
                    $t(
                      "modules.description.Discover the best doctors in Almoosa Health Group"
                    )
                  }}
                </div>
              </div>
              <div class="icon circle-shape">
                <on-spot-svg />
              </div>
            </div>
            <!-- <div
              class="consultation-section--blocks--single large flex-column-reverse"
              v-if="!getUserInfo.isDependent"
              @click="onSpotConsultation()"
            >
              <div class="title">
                {{ $t("modules.Find Specialist") }}
                <div class="sub-title">
                  {{
                    $t(
                      "modules.description.Discover the best doctors in Almoosa Health Group"
                    )
                  }}
                </div>
              </div>
              <div class="icon">
                <heart-checkup-svg />
              </div>
            </div> -->
          </div>
        </div>
      </div>

      <div class="consultation-section standard-width large">
        <div class="consultation-section--pre-heading">
          {{ $t("dashboard.letsConsult") }}
        </div>
        <div class="consultation-section--heading two-tone">
          {{ $t("dashboard.withOurSpecialist") }}
        </div>
        <div class="consultation-section--blocks">
          <template v-for="(item, index) in dashboardItems">
            <div
              v-if="shouldShowItem(item)"
              class="consultation-section--blocks--single"
              :class="{ uniques: item.unique }"
              :key="'dashboard-item-' + index"
              @click="handleItemClick(item)"
            >
              <div v-if="item.unique" class="new-badge">
                <new-badge-svg />
              </div>
              <div
                class="title"
                v-html="$sanitize($t('modules.' + item.text))"
              ></div>
              <div class="icon">
                <component :is="item.icon" />
              </div>
            </div>
          </template>

          <!-- Parent Modules -->
          <div
            v-for="module in filteredModules"
            :key="'module-' + module.id"
            class="consultation-section--blocks--single"
            :class="{
              'parent-active':
                module.children &&
                module.children.length &&
                openParentId === module.id,
            }"
            @click="toggleParent(module)"
          >
            <div class="title">{{ module.title }}</div>
            <div class="icon icon-width">
              <img
                v-if="module.icon"
                :src="module.icon"
                class="dashboard-icon"
              />
            </div>
          </div>
        </div>

        <!-- Render children outside the parent -->
        <!-- <div
          v-if="openParentId && getOpenParentChildren.length"
          class="flex mt-3 "
        >
          <hr />
          <div class="sub-module-title">
            <i class="fa fa-solid fa-folder"></i>
            {{
              $t(
                "modules.submodules"
              )
            }}
          </div>

          <div class="children-section consultation-section--blocks mt-2">
            <div
              v-for="child in getOpenParentChildren"
              :key="'child-' + child.id"
              class="consultation-section--blocks--single child-module"
              @click="onChildClick(child)"
            >
              <div class="title">{{ child.title }}</div>
              <div class="icon icon-width">
                <img
                  v-if="child.icon"
                  :src="child.icon"
                  class="dashboard-icon"
                />
              </div>
            </div>
          </div>
        </div> -->
      </div>
    </template>
    <queue-system-modal />
    <template v-if="openConsultDialog">
      <ConsultDoctor @close="handleCloseConsultDialog" />
    </template>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import {
  appointmentService,
  userService,
  patientService,
  systemConfigService,
} from "../services";
import { swiper, swiperSlide } from "vue-awesome-swiper";
import queueSystemModal from "../pages/queue-system/queue-system-modal.vue";
import "swiper/dist/css/swiper.css";
import ConsultDoctor from "../components/pharmacy/dialogs/consult-doctor.vue";
export default {
  components: {
    swiper,
    swiperSlide,
    "queue-system-modal": queueSystemModal,
    ConsultDoctor,
  },
  data() {
    return {
      dashboardItems: [
        {
          text: "My Profile",
          icon: "username-svg",
          link: "Profile",
          unique: true,
        },
        {
          text: "My Timelines",
          icon: "timeline-svg",
          link: "My Timeline",
          dependentComponents: true,
        },
        {
          text: "My Medications",
          icon: "medical-jar-svg",
          link: "My Medication",
          dependentComponents: true,
        },
        {
          text: "Lab Works",
          icon: "lab-svg",
          link: "Lab Works",
          dependentComponents: true,
        },
        {
          text: "Mesage Care Team",
          icon: "message-svg",
          link: "Message Care Team",
          dependentComponents: true,
        },
        {
          text: "Radiology Reports",
          icon: "user-report-svg",
          link: "Radiology Report",
          dependentComponents: true,
        },
        {
          text: "Echocardiogram Reports",
          icon: "echo-svg",
          link: "Echocardiogram Report",
          dependentComponents: true,
        },
        {
          text: "Cathlab Reports",
          icon: "cath-svg",
          link: "Cathlab Report",
          dependentComponents: true,
        },
        {
          text: "Ecg Reports",
          icon: "ecg-svg",
          link: "Ecg Report",
          dependentComponents: true,
        },
        {
          text: "Eeg Reports",
          icon: "eeg-svg",
          link: "Eeg Report",
          dependentComponents: true,
        },
        {
          text: "Sleep Disorder Reports",
          icon: "sleep-svg",
          link: "Sleep Report",
          dependentComponents: true,
        },
        {
          text: "Upcoming Appointment",
          icon: "calendar-svg",
          link: "Upcoming Appointment",
          param: { method: "onsite" },
          dependentComponents: true,
        },
        {
          text: "Medical Insurance",
          icon: "health-shield-svg",
          link: "Medical Insurance",
          dependentComponents: true,
        },
        {
          text: "Medical File",
          icon: "medical-file-svg",
          link: "Medical File",
          unique: true,
        },
        // {
        //   text: "Remote Consultations",
        //   icon: "remote-consultation-svg",
        //   link: "remote-consultations"
        // },

        {
          text: "Health Education",
          icon: "atom-svg",
          link: "Health Education",
        },
        {
          text: "Packages",
          icon: "briefcase-svg",
          link: "Services Packages",
        },

        {
          text: "Home HealthCare",
          icon: "home-healthcare-svg",
          link: "Find Specialist",
          param: { method: "home-healthcare" },
        },
        {
          text: "View Family Member",
          icon: "family-svg",
          link: "Family Members",
        },
        {
          text: "Find Specialist",
          icon: "doctor-laptop-svg",
          link: "Find A Specialist",
        },
        {
          text: "View Promotions",
          icon: "promotions-svg",
          link: "Promotions",
        },
        {
          text: "Check Symptoms",
          icon: "symptom-svg",
          link: "Confirm Survey",
          unique: true,
        },
        {
          text: "Virtual Tour",
          icon: "user-tag-svg",
          link: "Virtual Tour",
        },
        {
          text: "Medical Reports",
          icon: "heart-report-svg",
          link: "Medical Sessions",
        },
        {
          text: "Sick Leave",
          icon: "hospital-svg",
          link: "Sick Leave",
        },
        {
          text: "Feedback",
          icon: "feedback-svg",
          link: "Feedback",
        },
        {
          text: "Queue System",
          icon: "queue-svg",
          link: "queue-system",
        },
        {
          text: "Employee Portal",
          icon: "portal-svg",
          link: "Employee Portal",
        },
        {
          text: "Baby Cam",
          icon: "baby-cam-svg",
          link: "Baby Cam",
          dependentComponents: true,
          show: false,
        },
        // {
        //   text: "Al Moosa Pharmacy",
        //   icon: "pharmacy-svg",
        //   link: "Pharmacy Dashboard",
        // },
      ],
      todayAppointments: null,
      swiperOption: {
        pagination: {
          el: ".swiper-pagination",
          clickable: true,
        },
        navigation: {
          nextEl: `.next-${this.id}`,
          prevEl: `.prev-${this.id}`,
        },
      },
      banners: [],
      showButtons: true,
      showSlider: false,
      ticketData: null,
      babyCamConfig: null,
      openConsultDialog: false,
      modulesList: [], 
      openParentId: null, 
    };
  },
  mounted() {
    this.fetchModules();
    if (localStorage.getItem("url")) {
      this.navigateTo(localStorage.getItem("url"), {
        method: this.getBookingMethod,
      });
      localStorage.removeItem("url");
    }
    if (this.isDoctor) {
      this.getTodayAppointment();
    }
    this.fetchBanner();
    this.fetchBanners();
    this.setBookingSpeciality(null);
    if (localStorage.getItem("route")) {
      localStorage.removeItem("route");
    } else {
      console.log("No route found in localStorage");
    }
    this.fetchBabyCamConfig();
    if (localStorage.getItem("route")) {
      localStorage.removeItem("route");
    } else {
      console.log("No route found in localStorage");
    }
    this.fetchCompletedAppointments();
  },
  computed: {
    ...mapGetters("user", ["getUserInfo", "getMainBanner"]),
    ...mapGetters("appointment", ["getBookingMethod", "getTicketData"]),
    getOpenParentChildren() {
      const parent = this.modulesList.find((m) => m.id === this.openParentId);
      return parent && parent.children ? parent.children : [];
    },
    filteredModules() {
      return this.modulesList.filter((module) => {
        if (!module.is_visible) return false; 

        if (this.isDoctor) {
          return (
            module.portal_type === "DOCTOR" ||
            module.portal_type === "BOTH"
          );
        } else {
          return (
            module.portal_type === "PATIENT" ||
            module.portal_type === "BOTH"
          );
        }
      });
    },
  },
  methods: {
    ...mapActions("appointment", [
      "setBookingMethod",
      "setDoctorsList",
      "setTeleConsultation",
      "setSelectedAppointment",
      "setBookingSpeciality",
      "setTicketData",
    ]),
    shouldShowItem(item) {
      if (item.link === "Baby Cam") {
        return item.show;
      }
      return (
        !(this.getUserInfo.isDependent ^ item.dependentComponents) &&
        item.show !== false
      );
    },
    fetchModules() {
      systemConfigService.fetchModule().then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            this.modulesList = this.parseModules(data);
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
    parseModules(data) {
      return data
        .filter((m) => m.is_visible)
        .map((module) => ({
          id: module.id,
          title: this.$i18n.locale === "ar" ? module.name_ar : module.name,
          url: module.url,
          portal_type: module.portal_type,
          is_visible: module.is_visible,
          icon: module.icon.path ? this.getImageUrl(module.icon) : null,
          children:
            module.children.map((child) => ({
              id: child.id,
              title: this.$i18n.locale === "ar" ? child.name_ar : child.name,
              url: child.url,
              is_visible: child.is_visible,
              icon: child.icon.path ? this.getImageUrl(child.icon) : null,
            })) || [],
        }));
    },
    toggleParent(module) {
      if (module.children && module.children.length) {
        this.setSubModules(module.children);

        console.log(module);
        this.$router.push({ name: "Sub Module" });
      } else {
        this.loadIframe(module.url);
      }
    },
    onChildClick(child) {
      this.loadIframe(child.url);
    },

    loadIframe(url) {
      this.setUserLink(url);
      this.$router.push({ name: "Module Iframe" });
    },
    handleItemClick(item) {
      switch (item.link) {
        case "Message Care Team":
          this.checkUserEligibility();
          break;
        case "queue-system":
          this.handleQueueSystemClick();
          break;
        case "remote-consultations":
          this.findASpecialist("online");
          break;
        default:
          this.navigateTo(
            item.link || "Coming Soon",
            item.param,
            item.external
          );
      }
    },
    handleOpenConsultDialog() {
      this.openConsultDialog = true;
    },
    handleCloseConsultDialog() {
      this.openConsultDialog = false;
    },
    ...mapActions("user", ["setMainBanner", "setUserLink", "setSubModules"]),
    fetchBanner() {
      if (!this.getMainBanner) {
        let query = "?type=MAIN";
        userService.getBanner(query).then(
          (res) => {
            if (res.data.status) {
              let banner = res.data.data.items[0];
              if (banner) {
                this.setMainBanner(banner);
              }
            } else {
              this.failureToast(res.data.message);
            }
          },
          (error) => {
            if (!this.isAPIAborted(error))
              this.failureToast(
                error.response &&
                  error.response.data &&
                  error.response.data.message
              );
            console.error(error);
          }
        );
      }
    },
    fetchBanners() {
      if (!this.banners.length) {
        let query = "?type=PROMOTIONAL";
        userService.getBanner(query).then(
          (res) => {
            if (res.data.status) {
              this.banners = res.data.data.items;
            } else {
              this.failureToast(res.data.message);
            }
          },
          (error) => {
            if (!this.isAPIAborted(error))
              this.failureToast(
                error.response &&
                  error.response.data &&
                  error.response.data.message
              );
            console.error(error);
          }
        );
      }
    },
    openQueueSystemModal() {
      this.$bvModal.show("queueSystemCustomModal");
    },
    hideQueueSystemModal() {
      this.$bvModal.hide("queueSystemCustomModal");
    },
    onSpotConsultation() {
      this.navigateTo("OnSpot Lobby");
    },
    findASpecialist(type) {
      this.navigateTo("Find Specialist", { method: type });
    },
    fetchCompletedAppointments() {
      const payload = `mrn=${this.getUserInfo.mrn_number}`;

      appointmentService.getCompletedAppointments(payload).then(
        (res) => {
          if (res.data.status && res.data.data.items.length) {
            this.completedAppointments = res.data.data.items;
            console.log("API response data:", res.data);

            const firstItem = this.completedAppointments[0];
            const doctorRatingPayload = {
              user_id: this.getUserInfo.id,
              rated_user_id: firstItem.doctor_id,
              appointment_id: firstItem.appointment_id,
            };

            const doctorNamePayload = {
              en: firstItem.doctor_name_en,
              ar: firstItem.doctor_name_ar,
            };

            this.ratingIconCommentModal(
              this.$t("healthCareProvider.title"),
              this.$t("healthCareProvider.text"),
              "m-star",
              this.$t("rating.success"),
              this.$t("rating.deny"),
              doctorRatingPayload,
              doctorNamePayload
            );
          } else {
            this.completedAppointments = [];
          }
        },
        (error) => {
          this.completedAppointments = [];
          console.error(error);
        }
      );
    },

    getTodayAppointment() {
      appointmentService.getTodayAppointment(this.getUserInfo.id).then(
        (res) => {
          if (res.data.status) {
            this.todayAppointments = res.data.data.items;
          } else {
            this.todayAppointments = [];
            this.failureToast(res.data.message);
          }
        },
        (error) => {
          this.todayAppointments = [];
          console.error(error);
        }
      );
    },
    async makeCall(appointment) {
      let teleConsultation = await appointmentService.joinTeleConsultation({
        appointment_id: appointment.id,
      });

      this.setSelectedAppointment(appointment);
      this.setTeleConsultation(teleConsultation.data.data);
      this.navigateTo("Connect Zoom Native");
    },
    async checkUserEligibility() {
      const mrn = this.getUserInfo.mrn_number;
      try {
        const query = `?mrn_number=${mrn}`;
        const response = await patientService.fetchPatientEligibility(query);

        if (response.data.status) {
          this.$router.push({ name: "Message Care Team Consent" });
        } else if (response.data.status === false) {
          this.fetchChatConfig();
        } else {
          this.failureToast(response.data.message);
          return false;
        }
      } catch (error) {
        if (!this.isAPIAborted(error)) {
          this.failureToast(
            error.response && error.response.data && error.response.data.message
          );
        }
        return false;
      }
    },
    fetchChatConfig() {
      systemConfigService.fetchConfig("?title=IN_APP_COMMUNICATION").then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            let config = JSON.parse(data[0].value);
            if (this.$i18n.locale === "ar") {
              this.failureToast(config.ineligibility_message_ar);
            } else {
              this.failureToast(config.ineligibility_message);
            }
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
    handleQueueSystemClick() {
      appointmentService.getTicketV1().then(
        (response) => {
          if (response.data.status) {
            this.ticketData = response.data.data.items[0];
            if (this.ticketData) {
              this.navigateTo("Ticket List");
            } else {
              this.openQueueSystemModal();
            }
          } else {
            this.openQueueSystemModal();
            this.failureToast(response.data.message);
          }
        },
        (error) => {
          this.openQueueSystemModal();
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        }
      );
    },
    fetchBabyCamConfig() {
      systemConfigService.fetchConfig("?title=BABY_CAM").then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data.items;
            if (data.length) {
              this.babyCamConfig = JSON.parse(data[0].value);

              this.toggleBabyCamVisibility();
            }
          } else {
            this.failureToast(response.data.message);
          }
        },
        (error) => {
          // this.openQueueSystemModal();
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        }
      );
    },
    toggleBabyCamVisibility() {
      if (!this.babyCamConfig) return;

      const { is_active, gender, link } = this.babyCamConfig;

      const userGender = this.getUserInfo.gender;

      const babyCamItem = this.dashboardItems.find(
        (item) => item.link === "Baby Cam"
      );

      if (babyCamItem) {
        if (is_active && (gender === "Both" || gender === userGender)) {
          const url = link.replace("{patient_id}", this.getUserInfo.mrn_number);
          this.setUserLink(url);
          babyCamItem.show = true;
        } else {
          babyCamItem.show = false;
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.gap-modifier {
  gap: 2.625rem;
}

.main-dashboard-container {
  .ash-card {
    background: transparent;
    box-shadow: none;
  }

  .appointment-card {
    align-items: center !important;
  }

  .main-heading {
    font-size: 2.25rem;
    color: var(--theme-secondary);
  }

  .sub-heading {
    font-size: 1.25rem;
    color: var(--theme-default);
  }

  .today-appointment-section {
    margin-top: 2rem;
  }
}

.background-image {
  z-index: 0;
}

.circle-shape {
  width: 6.25rem;
  height: 6.25rem !important;
  background: #ffffff;
  border-radius: 50%;
  box-shadow: 0px 0px 4px 0px #00000040;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
}

.swiper-container {
  border-radius: 1.25rem;

  .login-dashboard-slide {
    --background-image-url: url("../assets/images/login/slider/slide2.png");
    display: flex;
    align-items: center;
    // height: 188px;
    padding: 3rem 3rem 4rem;
    background: var(--background-image-url);
    background-position: center;
    background-repeat: no-repeat;
    background-size: contain;
    width: 100%;
    aspect-ratio: 15 / 5;
    min-height: 12rem;

    @media (max-width: 660px) {
      padding: 1rem 2rem;
    }

    &::before {
      content: "";
      position: absolute;
      inset: 0;
      background: var(--background-image-url);
      background-position: center;
      background-repeat: repeat;
      background-size: contain;
      width: 100%;
      aspect-ratio: 15 / 5;
      filter: blur(10px);
      z-index: -1;
    }

    &--content {
      // width: 23.625rem;
      color: white;
      font-size: 2.563rem;
      line-height: 3.063rem;
      font-weight: bold;

      @media (max-width: 768px) {
        font-size: 2rem;
        line-height: 2rem;
      }

      pre {
        font: inherit;
        color: inherit;
        white-space: pre-line;
        padding: 0;
        margin: 0;
        display: -webkit-box;
        -webkit-line-clamp: 4;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
        background: transparent;
      }
    }
  }

  .swiper-pagination {
    :deep {
      .swiper-pagination-bullet {
        aspect-ratio: 1;
        height: 0.938rem;
        width: auto;
        background: white;
        opacity: 1;

        &-active {
          background: var(--theme-default);
        }
      }
    }

    left: 1rem;
    bottom: 1rem;
    width: fit-content;
  }
}

.custom-secondary {
  background: var(--theme-secondary);

  .title {
    color: #ffffff !important;
  }
}

.custom-primary {
  background: var(--theme-default);

  .title {
    color: #ffffff !important;
  }
}

.custom-tertiary {
  background: var(--theme-tertiary);

  .title {
    color: var(--theme-secondary) !important;
  }
}

.custom-width {
  // width: 320px !important;
  flex: 1 1 calc(25% - 20px);
  box-sizing: border-box;
}

.custom-color {
  color: #dc3545 !important;
}

.png-sizing > img {
  height: 4rem;
}

.parent-active {
  background-color: #eff4ff;
  transition: background-color 0.3s;
}

.icon-width > img {
  width: 80px;
}

.sub-module-title {
  color: #2b4366;
  font-size: 1.5rem;
}

.submodule-container {
  flex-wrap: wrap;
  flex-direction: column;
}
</style>
