<template>
    <div class="my-medical-insurance-container standard-width page-body-container login-form">
        <back-navigation :backLink="backRoute()" :title="$t('prom.list')" />

        <div class="row">
            <div class="col-sm-12" style="--numberOfTabs: 2">
                <b-card header-tag="div" no-body class="ash-card simple transparent my-0 card-top-navigation">
                    <div v-if="!isDoctor" class="add-new-insurance" @click="addPROM()">
                        <div class="icon">
                            <img src="../../assets/images/add.svg" alt="add" />
                        </div>
                        <div class="text">
                            {{ $t("prom.tapToAddNewProm") }}
                        </div>
                    </div>

                    <b-card-body class="mt-0 px-0 pb-0">
                        <div class="appointment-list" :class="{ noData: !surveyResponses || !surveyResponses.length }">
                            <div class="appointment-list-item" v-for="response in surveyResponses"
                                :key="'survey-response-id-' + response.id">
                                <div class="appointment-card success">
                                    <div class="appointment-details">
                                        <div class="doctor-name w600">


                                            {{ response.survey[getLocaleKey("title")] || $t("noData") }}
                                        </div>

                                        <div class="doctor-speciality">
                                            {{ formatDateTime(response.updated_at || "N/A") }}
                                        </div>
                                        <div class="start-call-button">
                                            <button class="btn btn-secondary ml-3" @click="viewDetails(response)">
                                                {{ $t("prom.viewDetails") }}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="loading no-data" v-if="surveyResponses == null">
                            {{ $t("loading") }}
                        </div>
                        <div class="no-data" v-else-if="!surveyResponses.length">
                            {{ $t("noData") }}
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
import { previousRoute } from "../../router";

export default {
    data() {
        return {
            surveyResponses: null,
            // backRoute: "My Timeline List",
        };
    },
    mounted() {

        if (!this.getSelectedAppointment) {
            this.backRoute();
            return;
        }
        this.getSurveyResponses();
        this.checkRoute();
    },
    computed: {
        ...mapGetters("appointment", ["getSelectedAppointment"]),
    },
    methods: {
        ...mapActions("appointment", ["setSelectedAppointment",]),
        ...mapActions("myTimeline", ["setSelectedTimeline"]),

        backRoute() {
            if (this.isDoctor) {
                if (localStorage.getItem("route") === "InPatients") {
                    return ("InPatients");
                }
                else if (localStorage.getItem("route") === "Discharge Patients") {
                    return "Discharge Patients";
                } else {
                    return "";
                }
            }
            return "My Timeline List";
        },
        checkRoute() {
            if (this.isDoctor) {
                if (previousRoute.name === "InPatients") {
                    localStorage.setItem("route", "InPatients");
                }
                else if (previousRoute.name === "Discharge Patients") {
                    localStorage.setItem("route", "Discharge Patients");
                } else {
                    console.log("No specific previous route");
                }
            }
            else {
                localStorage.setItem("route", "My Timeline List");
            }
        },
        getSurveyResponses() {
            if (this.getSelectedAppointment) {
                const query = `?user_id=${this.isDoctor ? this.getSelectedAppointment.mrn_number : this.getSelectedAppointment.mrno}&reference_id=${this.isDoctor ? this.getSelectedAppointment.visit_no : this.getSelectedAppointment.visit_no}&reference_type=IN_PATIENT_VISIT`;

                appointmentService.fetchSurveyResponses(query).then(
                    (response) => {
                        if (response.data.status) {
                            let data = response.data.data.items;
                            this.surveyResponses = [...data];
                        } else {
                            this.surveyResponses = [];
                            this.failureToast(response.data.message);
                        }
                    },
                    (error) => {
                        this.surveyResponses = [];
                        console.error(error);
                        if (!this.isAPIAborted(error))
                            this.failureToast(
                                error.response &&
                                error.response.data &&
                                error.response.data.message
                            );
                    }
                );
            }
        },

        addPROM() {
            this.setSelectedAppointment(this.getSelectedAppointment);
            this.navigateTo("Add PROM");
        },

        viewDetails(response) {
            this.setSelectedTimeline(response);
            this.navigateTo("PROM Details");
        },
    },
};
</script>

<style lang="scss" scoped>
.add-new-insurance {
    font-size: 1rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    position: absolute;
    bottom: 100%;
    right: 0;
    cursor: pointer;

    .icon {
        width: 2.5rem;
        height: 2.5rem;

        img {
            width: 100%;
        }
    }

    @media (max-width: 768px) {
        position: relative;
        inset: unset;
        padding: 1rem 0 1rem;
    }
}

.card.ash-card .card-body {
    padding-top: 3rem;

    @media (max-width: 768px) {
        padding-top: 1rem;
    }

    .appointment-list-item .appointment-card .appointment-details {
        .doctor-name {
            color: #0f425e;
            margin-top: 1rem;
            font-size: 1.375rem;
        }

        .doctor-speciality {
            font-size: 1.188rem;
        }

        .last-update-on {
            margin-top: 1rem;
            font-size: 1.125rem;
        }

        .date-time {
            font-size: 1rem;
            color: #aeaeb4;
        }

        .start-call-button {
            text-transform: capitalize;
            top: 0;
            bottom: 0;
            height: fit-content;
            margin: auto;
        }
    }
}
</style>