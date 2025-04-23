<template>
    <b-modal ref="FeedbackModalRequest" id="feedbackCustomModal" centered hide-header hide-footer no-fade
        body-class="transparent">
        <div class="swal2-container swal2-center swal-custom-icon-top-padding swal2-shown custom-swal2"
            style="overflow-y: auto">
            <div class="swal2-popup swal2-modal swal2-show" tabindex="-1" role="dialog" aria-live="assertive"
                aria-modal="true" style="display: flex">
                <div class="swal2-header">
                    <img class="swal2-image" src="../../assets/images/feedbackIcon.svg" alt="feedback"
                        style="display: flex" />
                </div>

                <div class="feedback-container text-center">
                    <div class="heading mb-3">
                        {{ $t("doctorDetail.leaveFeedback") }}
                    </div>
                    <b-form-textarea v-model="feedbackText" :placeholder="$t('doctorDetail.typefeedback')" rows="5"
                        max-rows="8" class="mb-3"></b-form-textarea>
                    <b-button variant="success" @click="submitFeedback" class="mr-2">
                        {{ $t("doctorDetail.submit") }}
                    </b-button>
                    <b-button variant="secondary" @click="closeModal">
                        {{ $t("doctorDetail.skip") }}
                    </b-button>

                </div>
            </div>
        </div>
    </b-modal>
</template>
<script>
import { mapActions, mapGetters } from "vuex";
import { appointmentService } from "../../services";
import { set } from "core-js/core/dict";
export default {
    data() {
        return {
            feedbackText: "",
        };
    },
    mounted() {
        console.log("Teleconsultation is:", this.getTeleConsultation);
        console.log("Onspot Data is:", this.getOnspotConsultation);
    },
    computed: {
        ...mapGetters("appointment", ["getConsultation"]),
        ...mapGetters("appointment", ["getTeleConsultation"]),
        ...mapGetters("appointment", ["getOnspotConsultation"]),
    },
    methods: {
        closeModal() {
            this.feedbackText = "";
            this.$bvModal.hide("feedbackCustomModal");
            this.$emit("close");
            localStorage.removeItem("consultation_type");
        },
        submitFeedback() {
            let consultaion_type = localStorage.getItem("consultation_type");
            let teleconsultation_id = this.getTeleConsultation
                ? this.getTeleConsultation.id
                : "";
            let onspot_id = this.getOnspotConsultation
                ? this.getOnspotConsultation.session
                    ? this.getOnspotConsultation.session.id
                    : ""
                : "";
            if (teleconsultation_id) {
                onspot_id = "";
                console.log("Teleconsultation ID:", teleconsultation_id);
            } else if (onspot_id) {
                teleconsultation_id = "";
                console.log("Onspot ID:", onspot_id);
            } else {
                this.failureToast(this.$t("doctorDetail.feedbackRequired"));
                return;
            }

            if (!this.feedbackText.trim()) {
                this.failureToast(this.$t("doctorDetail.feedbackRequired"));
                return;
            }

            const data = {
                id:
                    consultaion_type === "teleconsultation"
                        ? teleconsultation_id
                        : onspot_id,
                feedback: this.feedbackText,
            };
            appointmentService.sesionFeedback(data).then(
                (response) => {
                    if (response.data.status) {
                        this.successToast(this.$t("doctorDetail.feedbackSubmitted"));
                        if (consultaion_type === "teleconsultation") {
                            if (!this.isDoctor) {
                                console.log("Teleconsultation ID:", teleconsultation_id);
                                setTimeout(() => {
                                    this.navigateTo("Rate Doctor");
                                }, 1000);
                            } else {
                                this.closeModal();
                            }
                        } else {
                            this.closeModal();
                        }
                    } else {
                        this.failureToast(response.data.messsage);
                    }
                    this.feedbackText = "";
                    localStorage.removeItem("consultation_type");
                },
                (error) => {
                    this.feedbackText = "";
                    this.closeModal();
                    if (!this.isAPIAborted(error))
                        this.failureToast(
                            error.response &&
                            error.response.data &&
                            error.response.data.message
                        );
                },

            );
        },
    },
};
</script>
<style lang="scss" scoped>
.heading {
  font-size: 1.5rem;
  color: var(--theme-secondary);
}
.sub-heading {
  font-size: 0.835rem;
  color: var(--gray);
}
.swal2-image {
  padding: 1rem !important;
}
</style>