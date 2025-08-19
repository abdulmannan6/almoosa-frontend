<template>
  <div class="timeline-details-container page-body-container standard-width">
    <back-navigation :title="$t('medicalFile')" />
    <div class="row">
      <div class="col-lg-6">
        <div class="accordion mt-4" role="tablist">
          <b-card
            no-body
            class="transparent mb-2"
            v-for="(item, index) in items"
            :key="'medical-file-item-' + index"
          >
            <b-card-header
              header-tag="header"
              class="p-1 accordion-tab"
              role="tab"
            >
              <a
                block
                v-b-toggle="'accordion-9999'"
                class="btn btn-tertiary"
                @click="
                  item.isMessageCareTeam
                    ? checkUserEligibility()
                    : item.link
                    ? navigateTo(item.link, item.param, item.external)
                    : navigateTo('Coming Soon')
                "
              >
                {{ $t("modules." + item.text) }}
                <div class="icon"></div>
              </a>
            </b-card-header>
          </b-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { patientService, systemConfigService } from "../../services";

export default {
  data() {
    return {
      items: [
        {
          text: "Upcoming Appointment",
          icon: "calendar-svg",
          link: "Upcoming Appointment",
          param: { method: "onsite" },
          guardianComponents: true,
        },
        {
          text: "My Timelines",
          icon: "timeline-svg",
          link: "My Timeline",
          guardianComponents: true,
        },
        {
          text: "My Medications",
          icon: "medical-jar-svg",
          link: "My Medication",
          guardianComponents: true,
        },
        {
          text: "Lab Works",
          icon: "lab-svg",
          link: "Lab Works",
          guardianComponents: true,
        },
        {
          text: "Radiology Reports",
          icon: "user-report-svg",
          link: "Radiology Report",
          guardianComponents: true,
        },
        {
          text: "Echocardiogram Reports",
          icon: "user-report-svg",
          link: "Echocardiogram Report",
          guardianComponents: true,
        },
        {
          text: "Cathlab Reports",
          icon: "user-report-svg",
          link: "Cathlab Report",
          guardianComponents: true,
        },
        {
          text: "Ecg Reports",
          icon: "user-report-svg",
          link: "Ecg Report",
          guardianComponents: true,
        },
        {
          text: "Eeg Reports",
          icon: "user-report-svg",
          link: "Eeg Report",
          guardianComponents: true,
        },
        {
          text: "Sleep Disorder Reports",
          icon: "user-report-svg",
          link: "Sleep Report",
          guardianComponents: true,
        },
        {
          text: "Medical Insurance",
          icon: "health-shield-svg",
          link: "Medical Insurance",
          guardianComponents: true,
        },
        {
          text: "Message Care Team",
          icon: "health-shield-svg",
          isMessageCareTeam: true,
          guardianComponents: true,
        },
      ],
    };
  },
  methods: {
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
  },
};
</script>

<style lang="scss" scoped>
.accordion {
  .card {
    &:has(.not-collapsed) {
      .accordion-tab {
        .btn {
          background-color: var(--theme-secondary) !important;
          border-color: var(--theme-secondary) !important;
          color: var(--theme-tertiary);
          font-family: "DiodrumArabicSemiBold";
          .icon {
            transform: rotateZ(90deg);
          }
        }
      }
    }
    .card-header {
      .btn {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem;
        gap: 1rem;
        border-radius: 12px;
        font-family: "DiodrumArabicSemiBold";
        cursor: default;

        > div {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
      }
    }
    .accordion-tab {
      border-bottom: none;
      .btn {
        background-color: var(--theme-tertiary) !important;
        border-color: var(--theme-tertiary) !important;
        color: var(--theme-secondary);
        &.btn-primary {
          background-color: var(--theme-default) !important;
          border-color: var(--theme-default) !important;
          color: var(--white);
        }
        font-family: "DiodrumArabicMedium";
        cursor: pointer;
        .icon {
          &::before {
            content: "\F054";
          }
          transition: 0.2s transform;
          display: inline-block;
          font: normal normal normal 14px/1 FontAwesome;
          font-size: 0.75em;
          text-rendering: auto;
          -webkit-font-smoothing: antialiased;
        }
      }
    }
    .card-body {
      padding-block: 1rem;
      padding-inline: 1rem;
      .card-text {
        .heading {
          font-size: 1rem;
          color: var(--theme-default);
        }
        .description {
          font-size: 1rem;
          color: black;
          line-height: 1.2em;
          margin-bottom: 0.5em;
        }
      }
    }
  }
}
</style>
