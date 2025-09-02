<template>
  <div class="lab-works-doctors-container page-body-container standard-width">
    <back-navigation :backLink="backRoute()" :title="$t('messageCareTeam.promSurvey')" />

    <b-card header-tag="div" no-body class="ash-card simple transparent">
      <b-card-body class="py-0 px-3 mt-4">
        <div class="appointment-list" :class="{ noData: !responseDetails || !responseDetails.answers }">
          <div class="loading no-data" v-if="isLoading">
            {{ $t("loading") }}
          </div>
          <div class="no-data" v-else-if="!responseDetails || !responseDetails.answers.length">
            {{ $t("noData") }}
          </div>

          <!-- Render answers -->
          <template v-else>
            <div v-for="(ans, index) in responseDetails.answers" :key="'question-' + ans.id"
              class="appointment-list-item mb-4">
              <div class="appointment-card default">
                <div class="appointment-details">
                  <!-- Question Title -->
                  <div class="question-box sub-title mb-2">
                    {{ index + 1 }} - {{ ans[getLocaleKey("question_title", "")] }}
                  </div>

                  <!-- Question Text -->
                  <div class="description-box mb-2">
                    <p>{{ ans[getLocaleKey("question_text", "")] }}</p>
                  </div>

                  <!-- Options -->
                  <div class="options-box mt-3">
                    <!-- Checkbox -->
                    <div v-if="ans.question_type === 'checkbox'" class="checkbox-box">
                      <b-form-checkbox v-for="(opt, optIndex) in ans.options" :key="'chk-' + ans.id + '-' + optIndex"
                        v-model="responses[ans.id]"
                        :value="ans.response_language === 'ar' ? opt.option_text_ar : opt.option_text"
                        class="pe-none checkbox-options">
                        {{ ans.response_language === 'ar' ? opt.option_text_ar : opt.option_text }}
                      </b-form-checkbox>
                    </div>

                    <!-- Radio -->
                    <div v-else-if="ans.question_type === 'radio'" class="radio-box">
                      <b-form-radio-group v-model="responses[ans.id]" :options="ans.options.map(opt => ({
                        text: ans.response_language === 'ar' ? opt.option_text_ar : opt.option_text,
                        value: ans.response_language === 'ar' ? opt.option_text_ar : opt.option_text
                      }))" class="pe-none radio-options" />
                    </div>

                    <!-- Text Input -->
                    <div v-else-if="ans.question_type === 'textinput'">
                      <b-form-input class="pe-none" v-model="responses[ans.id]" type="text"
                        :placeholder="ans[getLocaleKey('question_title', '')]" />
                    </div>

                    <!-- Number Input -->
                    <div v-else-if="ans.question_type === 'numberinput'">
                      <b-form-input class="pe-none" v-model="responses[ans.id]" type="number"
                        :placeholder="ans[getLocaleKey('question_title', '')]" />
                    </div>

                    <!-- Textarea -->
                    <div v-else-if="ans.question_type === 'textarea'">
                      <b-form-textarea v-model="responses[ans.id]"
                        :placeholder="ans[getLocaleKey('question_title', '')]" rows="3" class="pe-none" />
                    </div>

                    <div class="pe-none" v-else-if="ans.question_type === 'range'">
                      <VueSlideBar class="slide-bar" v-model="responses[ans.id]" :min="ans.min_length || 0"
                        :max="ans.max_length || 10" :disabled="true" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </b-card-body>
    </b-card>
  </div>
</template>

<script>
import VueSlideBar from "vue-slide-bar";
import { mapGetters } from "vuex";
import { previousRoute } from "../../router";

export default {
  components: { VueSlideBar },
  data() {
    return {
      responseDetails: null,
      responses: {}, // store answers here
      isLoading: false,
      // backRoute: "My Timeline List",
    };
  },
  mounted() {
    if (!this.getSelectedTimeline) {
      if (this.isDoctor) {
        if (previousRoute.name === "InPatients") {
          this.navigateTo("InPatients");
        }
        else if (previousRoute.name === "Discharge Patients") {
          this.navigateTo("Discharge Patients");
        } else {
          this.navigateTo("default");
        }
      }
      else
        this.navigateTo("My Timeline List");
    } else {
      this.initializeData();
    }
  },
  computed: {
    ...mapGetters("myTimeline", ["getSelectedTimeline"]),
  },
  methods: {

    backRoute() {
      if (this.isDoctor) {
        if (previousRoute.name === "InPatients") {
          return ("InPatients");
        }
        else if (previousRoute.name === "Discharge Patients") {
          return "Discharge Patients";
        } else {
          return "default";
        }
      }
      return "My Timeline List";
    },
    initializeData() {
      this.responseDetails = this.getSelectedTimeline;
      console.log("Selected Response Details is", this.responseDetails);

      if (this.responseDetails && this.responseDetails.answers) {
        this.responseDetails.answers.forEach((ans) => {
          if (ans.question_type === "checkbox") {
            // ✅ Only keep selected checkboxes
            const selected = (ans.options || [])
              .filter(opt => opt.is_selected)
              .map(opt =>
                ans.response_language === "ar" ? opt.option_text_ar : opt.option_text
              );
            this.$set(this.responses, ans.id, selected);

          } else if (ans.question_type === "radio") {
            // ✅ Pick the selected radio option
            const selectedOpt = (ans.options || []).find(opt => opt.is_selected);
            this.$set(
              this.responses,
              ans.id,
              selectedOpt
                ? (ans.response_language === "ar" ? selectedOpt.option_text_ar : selectedOpt.option_text)
                : ""
            );

          } else {
            // text, textarea, number, range
            this.$set(this.responses, ans.id, ans.answer_text || "");
          }
        });
      }
    }


  },
};
</script>

<style scoped lang="scss">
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

.appointment-card {
  flex-direction: column;
  align-items: flex-start !important;
  gap: 0.825rem !important;
}

.text-secondary {
  color: var(--theme-secondary) !important;
}

.description-box p {
  font-size: 1rem;
  color: var(--gray);
}

.appointment-details .doctor-speciality {
  display: flex;
  justify-content: flex-end;
}

.appointment-card p,
.appointment-card div,
.appointment-card ul,
.appointment-card li {
  position: relative;
  z-index: 1;
}

.pe-none {
  pointer-events: none;
}
</style>
