<template>
  <div
    class="find-specialist-container only-back-container page-body-container standard-width"
  >
    <back-navigation />
    <div
      v-if="getBookingMethod == 'onsite'"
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
              disabled: !clinic.is_active,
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
            <div
              v-if="clinic.latitude && clinic.longitude"
              class="location-action"
              :id="'location-tooltip-' + clinic.id"
              @click.stop="openClinicLocation(clinic)"
              :title="$t('findSpecialist.viewOnMap')"
            >
              <i class="fa fa-map-marker"></i>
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
            {{ $t("findSpecialist.specialities") }}
          </div>
          <div class="heading-subTitle">
            {{ $t("findSpecialist.findSpecialist") }}
          </div>
        </div>
      </div>
      <div
        class="search-box"
        :style="getBookingMethod == 'onsite' ? '' : 'top: 0;'"
      >
        <div class="search-icon">
          <i class="fa fa-search" aria-hidden="true"></i>
        </div>
        <div class="search-input">
          <b-form-input
            :placeholder="$t('findSpecialist.searchSpeciality')"
            id="type-search"
            type="search"
            v-model="searchQuery"
            :formatter="alphabetsOnly"
          ></b-form-input>
        </div>
      </div>
      <div class="body-section">
        <div
          v-if="selectedSpeciality.sub_count > 0"
          class="specialities-container"
        >
          <div class="speciality active disabled" @click="unselectSpeciality">
            <div class="speciality-image">
              <img :src="getImageUrl(selectedSpeciality.icon)" alt="icon" />
            </div>
            <div class="speciality-label">
              {{ selectedSpeciality[getLocaleKey("title")] }}
            </div>
          </div>
        </div>
        <div v-else class="specialities-container">
          <div
            class="speciality"
            :class="{ active: selectedSpeciality.id == speciality.id }"
            v-for="speciality in filteredSpecialities"
            :key="'find-speciality-' + speciality.id"
            @click="setSelectedSpeciality(speciality)"
          >
            <div class="speciality-image">
              <img :src="getImageUrl(speciality.icon)" alt="icon" />
            </div>
            <div class="speciality-label">
              {{ speciality[getLocaleKey("title")] }}
            </div>
          </div>
          <div class="loading pt-0 no-data" v-if="specialities == null">
            {{ $t("loading") }}
          </div>
          <div
            class="no-data pt-0"
            v-else-if="!filteredSpecialities || !filteredSpecialities.length"
          >
            {{ $t("noRecord") }}
          </div>
        </div>
      </div>
    </div>
    <template v-if="selectedSpeciality.sub_count > 0">
      <hr />
      <div
        class="specialist-section find-specialist-container-section block-section pt-0"
        style="position: relative"
      >
        <div class="heading-section">
          <div class="heading-icon">
            <img
              src="../../assets/images/speciality.svg"
              alt="speciality-icon"
            />
          </div>
          <div class="heading-text">
            <div class="heading-title">
              {{ $t("findSpecialist.subSpecialities") }}
            </div>
            <div class="heading-subTitle">
              {{ $t("findSpecialist.findSubSpecialist") }}
            </div>
          </div>
        </div>
        <div class="body-section">
          <div class="specialities-container">
            <div
              class="no-data"
              v-if="!filteredSubSpecialities || !filteredSubSpecialities.length"
            >
              {{ $t("noData") }}
            </div>
            <div
              v-else
              class="speciality"
              :class="{ active: selectedSubSpeciality.id == subSpeciality.id }"
              v-for="subSpeciality in filteredSubSpecialities"
              :key="'find-subspeciality-' + subSpeciality.id"
              @click="setSelectedSubSpeciality(subSpeciality)"
            >
              <div class="speciality-image">
                <img :src="getImageUrl(subSpeciality.icon)" alt="icon" />
              </div>
              <div class="speciality-label">
                {{ subSpeciality[getLocaleKey("title")] }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
    <div
      class="datetime-section find-specialist-container-section block-section"
    >
      <button
        v-if="!this.getBookingDoctor"
        @click="findSpecialist"
        class="btn btn-secondary"
      >
        {{ $t("modules.Find Specialist") }}
      </button>
      <button
        v-if="this.getBookingDoctor"
        @click="findSlots"
        class="btn btn-primary ml-3"
      >
        {{ $t("modules.Schedule Booking") }}
      </button>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { appointmentService } from "../../services";
export default {
  data() {
    return {
      clinics: null,
      isBookingFlow: false,
      specialities: null,
      subSpecialities: null,
      selectedClinic: {},
      selectedSpeciality: {},
      selectedSubSpeciality: {},
      selectedDate: null,
      filteredSpecialities: [],
      filteredSubSpecialities: [],
      searchQuery: "",
    };
  },
  computed: {
    ...mapGetters("appointment", [
      "getBookingMethod",
      "getBookingDoctor",
      "getBookingClinic",
      "getBookingDate",
      "getBookingSpeciality",
      "getBookingSubSpeciality",
    ]),
  },
  watch: {
    "$route.params.method": function () {
      this.setSelectedMethod();
    },
    searchQuery(val) {
      if (this.selectedSpeciality.sub_count > 0)
        this.filteredSubSpecialities = [
          ...this.subSpecialities.filter((x) =>
            x[this.getLocaleKey("title")]
              .toLowerCase()
              .includes(val.toLowerCase())
          ),
        ];
      else
        this.filteredSpecialities = [
          ...this.specialities.filter((x) =>
            x[this.getLocaleKey("title")]
              .toLowerCase()
              .includes(val.toLowerCase())
          ),
        ];
    },
  },
  async mounted() {
    let method = this.$route.params.method;
    if (method == "home-healthcare") {
      const response = await appointmentService.getHomeHealthcare();
      if (response.data.status) {
        const homeHealthCareClinic = response.data.data.items[0];
        this.setBookingClinic(homeHealthCareClinic);
      }
    }
    if (!method && this.getBookingMethod) {
      this.navigateTo("Find Specialist" + (this.getIsGuest ? " Guest" : ""), {
        method: this.getBookingMethod,
      });
    }
    this.setSelectedMethod();
    if (!this.getBookingMethod) {
      this.navigateTo("default");
    }

  },
  methods: {
    ...mapActions("appointment", [
      "setBookingSpeciality",
      "setBookingSubSpeciality",
      "setBookingClinic",
      "setBookingDate",
      "setDoctorsList",
      "setBookingMethod",
      "setBookingDoctor",
      "setBookingStartTime",
      "setBookingEndTime",
      "setBookingAmount",
    ]),
    unselectSpeciality() {
      this.selectedSpeciality = {};
      this.selectedSubSpeciality = {};
      this.subSpecialities = [];
      this.searchQuery = "";
    },
    getSpecialityQuery() {
      let query = "?fetch_all=true";
      let clinicId = "";
      if (
        (this.getBookingMethod && this.getBookingMethod == "onsite") ||
        this.getBookingMethod == "online"
      )
        query += "&method=" + this.getBookingMethod;
      if (this.getBookingMethod && this.getBookingMethod == "home-healthcare")
        query += "&method=onsite";
      if (
        (this.getBookingMethod == "onsite" ||
          this.getBookingMethod == "home-healthcare") &&
        (this.selectedClinic || this.getBookingClinic)
      )
        clinicId =
          (this.selectedClinic && this.selectedClinic.id) ||
          (this.getBookingClinic && this.getBookingClinic.id);
      if (clinicId) query += "&clinic_id=" + clinicId;

      if (this.selectedSpeciality && this.selectedSpeciality.sub_count) {
        query += "&parent_id=" + this.selectedSpeciality.id;
      }

      if (this.getBookingDoctor) {
        query += "&user_id=" + this.getBookingDoctor.id;
      }

      return query;
    },
    initializeData() {
      this.clinics = null;
      this.specialities = null;
      this.filteredSpecialities = null;
      this.filteredSubSpecialities = null;
      Promise.all([
        this.getBookingMethod == "onsite"
          ? appointmentService.getClinicsV1()
          : null,
        appointmentService.searchSpecialities(this.getSpecialityQuery()),
      ])
        .then((res) => {
          if (this.getBookingMethod == "onsite") {
            let clinicResponse = res[0].data;
            if (clinicResponse.status) {
              this.clinics = clinicResponse.data.items;
            } else {
              this.clinics = [];
              this.failureToast(clinicResponse.message);
            }
          }
          let specialitiesResponse = res[1].data;
          if (specialitiesResponse.status) {
            this.specialities = specialitiesResponse.data.items;
            this.filteredSpecialities = [...this.specialities];
          } else {
            this.specialities = [];
            this.failureToast(specialitiesResponse.data.message);
          }
        })
        .catch((error) => {
          this.clinics = [];
          this.specialities = [];
          if (!this.isAPIAborted(error))
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
        });
      if (this.getBookingDate) {
        this.selectedDate = this.getBookingDate;
      }
      if (this.getBookingClinic) {
        this.selectedClinic = this.getBookingClinic;
      }
      if (this.getBookingSpeciality) {
        this.setSelectedSpeciality(this.getBookingSpeciality);
      }
      if (this.getBookingSubSpeciality) {
        this.selectedSubSpeciality = this.getBookingSubSpeciality;
      }
    },
    getSpecialityIcon(name) {
      let productImage = "";
      try {
        productImage = require(`../../assets/images/speciality/${name}.svg`);
      } catch (error) {
        productImage = require("../../assets/images/add.svg");
      }
      return productImage;
    },
    setSelectedMethod(pre = null) {
      let type = pre || this.$route.params.method;
      this.setBookingMethod(type);

      this.initializeData();
    },
    setSelectedClinic(clinic) {
      if (!clinic.is_active) return;
      let isNew = this.selectedClinic.id !== clinic.id;
      this.selectedClinic = clinic;
      if (isNew) {
        this.selectedSpeciality = {};
        this.selectedSubSpeciality = {};
        appointmentService
          .searchSpecialities(this.getSpecialityQuery())
          .then((res) => {
            let specialitiesResponse = res.data;
            if (specialitiesResponse.status) {
              this.specialities = specialitiesResponse.data.items;
              this.filteredSpecialities = [...this.specialities];
            } else {
              this.specialities = [];
              this.failureToast(specialitiesResponse.data.message);
            }
          })
          .catch((error) => {
            this.specialities = [];
            if (!this.isAPIAborted(error))
              this.failureToast(
                error.response &&
                  error.response.data &&
                  error.response.data.message
              );
          });
      }
    },
    openClinicLocation(clinic) {
      if (clinic.latitude && clinic.longitude) {
        const lat = clinic.latitude;
        const lng = clinic.longitude;
        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic.location)}&query_place_id=${lat},${lng}`;
        window.open(url, "_blank");
      }
    },

    setSelectedSpeciality(speciality) {
      this.searchQuery = "";
      this.selectedSpeciality = Object.assign({}, speciality);

      if (!this.selectedSpeciality.sub_count) return;

      this.subSpecialities = [];
      this.filteredSubSpecialities = [];
      appointmentService
        .searchSpecialities(this.getSpecialityQuery())
        .then((response) => {
          if (response.data.status && response.data.data.items.length > 0) {
            let specialities = response.data.data.items;
            this.subSpecialities = specialities;
            this.filteredSubSpecialities = [...this.subSpecialities];
          } else {
            this.subSpecialities = [];
            this.filteredSubSpecialities = [];
            this.selectedSpeciality.sub_count = 0;
          }
        })
        .catch((error) => {
          this.subSpecialities = []; 
          if (!this.isAPIAborted(error)) {
            this.failureToast(
              error.response &&
                error.response.data &&
                error.response.data.message
            );
          }
        });
    },
    setSelectedSubSpeciality(subSpeciality) {
      this.selectedSubSpeciality = subSpeciality;
    },
    findSlots() {

      if (this.getBookingMethod == "onsite" && !this.selectedClinic.id) {
        this.failureToast(this.$t("findSpecialist.error.location"));
        return;
      }
      if (!this.selectedSpeciality.id) {
        this.failureToast(this.$t("findSpecialist.error.speciality"));
        return;
      }
      if (
        this.selectedSpeciality.sub_count > 0 &&
        !this.selectedSubSpeciality.id
      ) {
        this.failureToast(this.$t("findSpecialist.error.subSpeciality"));
        return;
      }
      if (
        this.getBookingMethod != "onsite" &&
        this.getBookingMethod != "home-healthcare"
      ) {
        this.selectedClinic = {};
      }
      this.setBookingClinic(this.selectedClinic);
      this.setBookingSpeciality(this.selectedSpeciality);
      this.setBookingSubSpeciality(this.selectedSubSpeciality);
      this.setBookingDate(this.selectedDate);
      this.setBookingDoctor(this.getBookingDoctor);
      this.setBookingStartTime(null);
      this.setBookingEndTime(null);
      this.setBookingAmount(100);

      const routeName = this.getIsGuest
        ? "Doctor Details Guest"
        : "Doctor Details";
      if (this.$route.name !== routeName) {
        this.$router.push({ name: routeName }).catch(() => {});
      }


    },
    findSpecialist() {
      if (this.getBookingMethod == "onsite" && !this.selectedClinic.id) {
        this.failureToast(this.$t("findSpecialist.error.location"));
        return;
      }
      if (!this.selectedSpeciality.id) {
        this.failureToast(this.$t("findSpecialist.error.speciality"));
        return;
      }
      if (
        this.selectedSpeciality.sub_count > 0 &&
        !this.selectedSubSpeciality.id
      ) {
        this.failureToast(this.$t("findSpecialist.error.subSpeciality"));
        return;
      }
      if (
        this.getBookingMethod != "onsite" &&
        this.getBookingMethod != "home-healthcare"
      ) {
        this.selectedClinic = {};
      }
      this.setBookingClinic(this.selectedClinic);
      this.setBookingSpeciality(this.selectedSpeciality);
      this.setBookingSubSpeciality(this.selectedSubSpeciality);
      this.setBookingDate(this.selectedDate);
      if (this.getIsGuest) {
        const routeName = "Doctor List Guest";
        if (this.$route.name !== routeName) {
          this.$router.push({ name: routeName }).catch(() => {});
        }
      } else {
        const routeName = "Doctor List";
        if (this.$route.name !== routeName) {
          this.$router.push({ name: routeName }).catch(() => {});
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.location-card.disabled {
  opacity: 1;
}

.location-action {
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  bottom: 0.75rem;
  right: 0.75rem;
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.35);
    transform: scale(1.05);
  }

  i {
    font-size: 0.875rem;
  }
}

.rtl {
  .location-action {
    right: auto;
    left: 0.75rem;
  }
}
</style>
