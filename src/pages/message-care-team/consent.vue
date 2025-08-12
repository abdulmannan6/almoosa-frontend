<template>
  <div
    class="onspot-lobby-container page-body-container standard-width"
    :class="{ 'py-0': isWebView }"
  >
    <template v-if="chatCMS">
      <back-navigation
        :backLink="'Medical File'"
        v-if="!isWebView"
        class="mb-2 heading w600"
        :title="chatCMS[getLocaleKey('page_title')]"
      />

      <div v-if="isWebView" class="heading w600">
        {{ chatCMS[getLocaleKey("page_title")] }}
      </div>
      <div class="sub-heading w200">
        {{ chatCMS[getLocaleKey("long_title")] }}
      </div>
      <div
        class="cmsText"
        v-html="getComputedHTML(chatCMS[getLocaleKey('long_text')])"
      ></div>

      <div v-if="isWebView" class="instruction-text">
        {{ $t("onspotConsultation.instructions") }}
      </div>
      <div class="instruction-card-container">
        <div class="checkbox-container mt-5" v-if="!isWebView">
          <b-form-checkbox
            id="agree-checkbox"
            v-model="agree"
            class="mt-3 custom-checkbox"
          >
            {{ $t("termsAndConditions.iAgree") }}
          </b-form-checkbox>
          <div class="row">
            <div class="col-md-12 button-group mt-5">
              <button
                class="btn btn-primary make-appointment"
                @click="goToChat()"
              >
                {{ $t("continue") }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-else>
      <div class="no-data">{{ $t("loading") }}...</div>
    </template>
  </div>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { cmsPagesService, appointmentService } from "../../services";
export default {
  data() {
    return {
      agree: false,
      chatCMS: null,
      username: "",
      mrn_number: "",
    };
  },
  components: {},
  computed: {
    ...mapGetters("chat", [
      "getSelectedmessageTeam",
      "getSelectedmessageTeamRoom",
    ]),
    ...mapGetters("user", ["getUserInfo"]),
  },
  mounted() {
    this.setAppLanguageFromRoute();
    this.getCmsPage("chat_policy");
    this.username = this.$route.query.username || "";
    this.mrn_number = this.$route.query.mrn || "";
    console.log("User Info:", this.getUserInfo);
    if (!this.getSelectedmessageTeam) {
      console.log("Message Care Team User is:", this.getSelectedmessageTeam);
      this.navigateTo("Message Care Team");
    }
  },
  beforeDestroy() {
    // this.removeSocketListners();
  },
  watch: {},
  methods: {
    ...mapActions("user", ["updateUserInfo", "setUserInfo"]),
    ...mapActions("chat", [
      "setSelectedMessageTeam",
      "setSelectedMessageTeamRoom",
    ]),

    getComputedHTML(html) {
      if (this.getUserInfo) {
        html = html.replace(
          "{mrn}",
          this.mrn_number || this.translateNumber(this.getUserInfo.mrn_number)
        );
        html = html.replace(
          "{username}",
          this.username || this.getFullName(this.getUserInfo)
        );
      }
      return html;
    },
    getCmsPage(type) {
      cmsPagesService.fetchCmsPagesNew("?type=" + type).then(
        (res) => {
          if (res.data.status) {
            if (!res.data.data.items || res.data.data.items.length === 0) {
              this.intiateChat();
            } else {
              this.chatCMS = res.data.data.items[0];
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
    },
    intiateChat() {
      console.log(
        "Initiating chat with selected message team:",
        this.getSelectedmessageTeam
      );
      let messageTeam = this.getSelectedmessageTeam;

      let data = {
        patient_id: this.getUserInfo ? this.getUserInfo.mrn_number : "",
        doctor_id: messageTeam.doctor.id || messageTeam.doctor_id || "",
        reference_type: "APPOINTMENT",
        reference_id: messageTeam.visit_no || "",
        consent_id: this.chatCMS ? this.chatCMS.id : null,
      };
      console.log("Initiating chat with data:", data);
      appointmentService.getIntiateChat(data).then(
        (response) => {
          if (response.data.status) {
            // this.successToast(this.$t("messageCareTeam.chatInitiated"));
            this.successToast(response.data.data.message);
            let chatData = response.data.data;
            console.log("Chat Data is:", chatData);
            console.log("Message Team is:", messageTeam);
            this.setSelectedMessageTeam(messageTeam);
            this.setSelectedMessageTeamRoom(chatData);

            this.navigateTo("Message Care Team Chat");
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
          console.error(error);
        }
      );
    },
    goToChat() {
      if (this.agree == false) {
        this.failureToast(this.$t("messageCareTeam.policyAcceptance"));
      } else {
        console.log("Requesting Chat...");
        this.intiateChat();
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.heading {
  text-transform: uppercase;
  font-size: 2.938rem;
  color: var(--theme-default);
  margin-bottom: 1rem;
  font-family: "DiodrumArabicSemiBold";
}
.sub-heading {
  font-size: 1.625rem;
  font-family: "DiodrumArabicSemiBold";
  color: black;
}
@media (max-width: 991px) {
  .login-card {
    padding-top: 1.25rem;
  }
  .heading {
    font-size: 1.5rem;
  }
  .sub-heading {
    font-size: 1rem;
  }
}
@media (max-width: 525px) {
  .heading {
    font-size: 2rem;
  }
  .sub-heading {
    font-size: 1.25rem;
  }
  .button-group {
    button {
      max-width: 100%;
      border-radius: 9px;
    }
  }
}
.button-group {
  margin-top: 3rem;
}
.custom-checkbox {
  :deep {
    input:checked {
      ~ label {
        &::before {
          border-color: var(--theme-default);
          background-color: var(--theme-default);
          border-radius: 3px;
        }
      }
    }
    label {
      font-size: 1rem;
      color: var(--theme-default);
      margin-inline-start: 0.5rem;
      cursor: pointer;
      &::after,
      &::before {
        width: 1.563rem;
        height: 1.563rem;
        top: 0;
        bottom: 0;
        left: -2rem;
        margin: auto;
        border-color: var(--theme-default) !important;
      }
    }
  }
}
</style>
