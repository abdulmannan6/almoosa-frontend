<template>
  <div class="lab-works-doctors-container page-body-container standard-width">
    <back-navigation :backLink="backRoute" :title="$t('messageCareTeam.promSurvey')" />

    <b-card header-tag="div" no-body class="ash-card simple transparent">
      <b-card-body class="py-0 px-3 mt-4">
        <div class="appointment-list" :class="{ noData: !survey || !survey.length }">
          <div class="loading no-data" v-if="survey == null">
            {{ $t("loading") }}
          </div>
          <div class="no-data" v-else-if="!survey">
            {{ $t("noData") }}
          </div>
          <template v-else>
            <div class="title text-center mb-3 fs-1">
              {{ survey[getLocaleKey("title", "")] }}
            </div>
            <div class="sub-title mb-4">
              {{ survey[getLocaleKey("intro_text", "")] }}
            </div>

            <b-progress height="20px" class="mb-4">
              <b-progress-bar :value="progressPercentage" variant="success">
                {{ $t("question") }} {{ currentStep + 1 }} {{ $t("outOf") }} {{ survey.questions.length }}
              </b-progress-bar>
            </b-progress>

            <transition name="fade-slide" mode="out-in">
              <div :key="currentStep" class="appointment-list-item" v-if="currentStep < survey.questions.length">
                <div class="appointment-card default">
                  <div class="appointment-details">
                    <div class="question-box sub-title">
                      {{ currentStep + 1 }} -
                      {{ currentQuestion[getLocaleKey("title", "")] }}
                    </div>

                    <div class="description-box">
                      <p>
                        {{ currentQuestion[getLocaleKey("text", "")] }}
                      </p>
                    </div>

                    <div class="options-box mt-3">
                      <div v-if="currentQuestion.type === 'checkbox'" class="checkbox-box">
                        <b-form-checkbox class="checkbox-option" v-for="(opt, optIndex) in currentQuestion.options"
                          :key="'chk-' + currentQuestion.id + '-' + optIndex" v-model="responses[currentQuestion.id]"
                          :value="opt.text">
                          {{ opt[getLocaleKey("text")] }}
                        </b-form-checkbox>
                      </div>

                      <div v-else-if="currentQuestion.type === 'radio'" class="radio-box">
                        <b-form-radio-group class="radio-option" v-model="responses[currentQuestion.id]" :options="currentQuestion.options.map(opt => ({
                          text: opt[getLocaleKey('text')],
                          value: opt.text
                        }))" />
                      </div>

                      <div v-else-if="currentQuestion.type === 'textinput' || currentQuestion.type === 'numberinput'">
                        <b-form-input v-model="responses[currentQuestion.id]"
                          :type="currentQuestion.type === 'textinput' ? 'text' : 'number'"
                          :placeholder="currentQuestion[getLocaleKey('title')]" :minlength="currentQuestion.min_length"
                          :maxlength="currentQuestion.max_length" />
                      </div>

                      <div v-else-if="currentQuestion.type === 'textarea'">
                        <b-form-textarea v-model="responses[currentQuestion.id]"
                          :placeholder="currentQuestion[getLocaleKey('title')]" :minlength="currentQuestion.min_length"
                          :maxlength="currentQuestion.max_length" rows="3" />
                      </div>

                      <div v-else-if="currentQuestion.type === 'range'">
                        <VueSlideBar v-model="responses[currentQuestion.id]" :min="currentQuestion.min_length"
                          :max="currentQuestion.max_length" :range="getRange(currentQuestion).range" />

                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </transition>

            <div class="appointment-status-button d-flex justify-content-end mt-4">
              <b-button variant="secondary" :disabled="currentStep === 0" @click="prevStep">
                {{ $t("back") }}
              </b-button>

              <b-button variant="primary" @click="nextStep">
                {{ currentStep === survey.questions.length - 1 ? $t("submit") : $t("next") }}
              </b-button>
            </div>
          </template>
        </div>
      </b-card-body>
    </b-card>
  </div>
</template>


<script>
import { mapGetters } from "vuex";
import { appointmentService } from "../../services";
import VueSlideBar from "vue-slide-bar";

export default {
  data() {
    return {
      survey: null,
      responses: {},
      currentStep: 0, 
      backRoute: "My Timeline List",
    };
  },
  components: { VueSlideBar },
  computed: {
    ...mapGetters("user", ["getUserInfo"]),
    ...mapGetters("appointment", ["getSelectedAppointment"]),

    currentQuestion() {
      return this.survey.questions[this.currentStep] || {};
    },

    progressPercentage() {
      if (!this.survey) return 0;
      return Math.round(((this.currentStep + 1) / this.survey.questions.length) * 100);
    }
  },
  mounted() {
    if (!this.getSelectedAppointment) {
      this.$router.push({ name: "My Timeline List" });
      return;
    }
    this.fetchSurvey();
  },
  methods: {
    getRange(question) {
      if (question.type === "range") {
        const min = question.min_length != null ? question.min_length : 0;
        const max = question.max_length != null ? question.max_length : 100; // fallback if needed

        return {
          value: this.responses[question.id] || min,
          range: [
            { label: String(min) },
            { label: String(max) },
          ],
        };
      }
      return { value: null, range: [] };
    },

    fetchSurvey() {
      if (this.getSelectedAppointment) {
        const query = `?type=PROM`;
        const data = { type: "PROM" };
        appointmentService.fetchSurvey(query, data).then((response) => {
          if (response.data.status) {
            this.survey = response.data.data;
            this.survey.questions.forEach((q) => {
              if (q.type === "checkbox") {
                this.$set(this.responses, q.id, []);
              } else if (q.type === "range") {
                const min = q.min_length != null ? q.min_length : 0;
                this.$set(this.responses, q.id, min);
              } else {
                this.$set(this.responses, q.id, "");
              }
            });
          } else {
            this.failureToast(response.data.message);
          }
        });
      }
    },

    nextStep() {
      if (this.currentStep < this.survey.questions.length - 1) {
        this.currentStep++;
      } else {
        this.submitResponse();
      }
    },
    prevStep() {
      if (this.currentStep > 0) {
        this.currentStep--;
      }
    },

    submitResponse() {
      const answers = [];

      for (let i = 0; i < this.survey.questions.length; i++) {
        const q = this.survey.questions[i];
        const resp = this.responses[q.id];

        if (
          (q.type === "checkbox" && (!resp || resp.length === 0)) ||
          (q.type === "radio" && !resp) ||
          (
            (q.type === "textinput" || q.type === "numberinput" || q.type === "textarea") &&
            (!resp || resp === "")
          ) ||
          (
            q.type === "range" && (resp === "" || resp === null || resp === undefined)
          )
        ) {
          this.failureToast(`${this.$t("fillQuestionNo")} ${i + 1}`);
          return; 
        }


        if (q.type === "numberinput") {
          const numValue = Number(resp);
          const min = Number(q.min_length);
          const max = Number(q.max_length);

          if (numValue < min || numValue > max) {
            this.failureToast(
              `${this.$t("questionNo")} ${i + 1} ${this.$t("allowedRange")} (${min} - ${max} )`
            );
            return;
          }
        }

        if (q.type === "textinput" || q.type === "textarea") {
          const textValue = String(resp || ""); 
          const min = Number(q.min_length);
          const max = Number(q.max_length);

          if ((min && textValue.length < min) || (max && textValue.length > max)) {
            this.failureToast(
              `${this.$t("questionNo")} ${i + 1} ${this.$t("allowedCharactersRange")} (${min} - ${max} )`
            );
            return;
          }
        }

        let ansObj = { question_id: q.id };

        if (q.type === "checkbox") {
          const selected = q.options
            .filter((opt) => resp.includes(opt.text))
            .map((opt) => opt.id);
          ansObj.option_ids = selected;
        } else if (q.type === "radio") {
          const selected = q.options.find((opt) => opt.text === resp);
          ansObj.option_ids = [selected.id];
        } else {
          ansObj.answer_text = String(resp);
        }

        answers.push(ansObj);
      }


      const payload = {
        survey_id: this.survey.id,
        response_language: this.$i18n.locale, 
        reference_type: "IN_PATIENT_VISIT",
        reference_id: this.getSelectedAppointment.visit_no,
        user_id: this.getSelectedAppointment ? this.getSelectedAppointment.mrno : this.getUserInfo.id,
        doctor_id: this.getSelectedAppointment ? this.getSelectedAppointment.doctor_id : null,
        answers,
      };


      this.confirmIconModal(
        this.$t("areYouSureSubmit"), 
        " ",
        "m-info",
        this.$t("submit")
      ).then((res) => {
        if (res.value) {
          appointmentService.submitSurvey(payload).then(
            (res) => {
              if (res.data.status) {
                this.successToast(this.$t("submitSuccess"));
                this.$router.push({ name: "My Timeline List" });
              } else {
                this.failureToast(res.data.message);
              }
            },
            (error) => {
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
      });
    },
  }
};
</script>


<style lang="scss" scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.4s ease;
}

.fade-slide-enter {
  opacity: 0;
  transform: translateX(40px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-40px);
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.4s ease;
}

.fade-slide-enter {
  opacity: 0;
  transform: translateX(30px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.options-box ::v-deep .vue-slide-bar-component {
  padding-top: 1.5rem;
  padding-bottom: 1.5rem;
}

.appointment-status-button {
  gap: 1rem;
}

.checkbox-box ::v-deep label {
  font-size: 1rem;

  .checkbox-option {
    margin-bottom: 0.5em;
  }
}

.checkbox-box ::v-deep .checkbox-option {
  margin-bottom: 0.5em;
}

.radio-box ::v-deep label {
  font-size: 1rem;

}

.radio-box ::v-deep .custom-radio {
  margin-bottom: 0.5em;
}

.rtl .radio-box ::v-deep .custom-control {
  padding-left: 0;
  padding-right: 1rem;
}

.rtl .radio-box ::v-deep .custom-control-label::before,
.rtl .radio-box ::v-deep .custom-control-label::after {
  left: auto;
  right: -2rem;
}

.radio-box ::v-deep .custom-radio {
  display: block;
}


.description-box {
  color: var(--gray);

  p {
    font-size: 15px;
  }
}

.appointment-list {

  .title {
    font-size: xx-large;
  }
}


.btn-container {
  z-index: 99;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: end;
}

.appointment-time-span {
  display: flex;
  gap: 0;
  flex-wrap: wrap;
  flex-direction: column;

  @media only screen and (min-width: 992px) {
    gap: 2rem;
    top: 1.875rem;
    bottom: 1.875rem;
    height: fit-content;
    margin: auto;
  }

  @media only screen and (min-width: 525px) {
    gap: 1rem;
    flex-direction: row;
  }
}
</style>
