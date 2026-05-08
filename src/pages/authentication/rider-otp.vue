<template>
    <div class="login-card">
      <div class="heading w600">{{ $t("login.enterVerificationCode") }}</div>
      <div class="sub-heading font-secondary w200">
        {{ $t("login.codeSentMessage") }}
      </div>
      <div class="sub-heading font-primary w500">
         {{ email }}
      </div>
      <div class="login-form">
        <div class="row">
          <div class="col-md-12" @keydown.enter="doVerify">

                          <v-otp-input
                          ref="otp"
                          :class="'otp-filled s' + otp.length"
                          input-classes="otp-input"
                          separator=""
                          :num-inputs="4"
                          :should-auto-focus="true"
                          :is-input-num="true"
                          input-type="number"
                          @on-change="handleOnChange"
              />

            <!-- <v-otp-input
             :value="otp"
              ref="otpInput"
              :class="'otp-filled s' + otp.length"
              input-classes="otp-input"
              separator=""
              :num-inputs="4"
              :should-auto-focus="true"
              :is-input-num="true"
              input-type="number"
              @on-change="handleOnChange"
            /> -->
          </div>
        </div>
        <div class="row">
          <div class="col-md-12 button-group">
            <button class="btn btn-primary" @click="doVerify">
              {{ $t("login.verify") }}
            </button>
            <button class="btn btn-tertiary" @click="navigateTo('Rider Forgot Password')">
              {{ $t("back") }}
            </button>
          </div>
          <div class="sign-up-link w200" v-if="time">
            {{ $t("login.resendIn") }}
            <span class="w500">
              {{ translateNumber("00:" + (time > 10 ? "" : "0") + time) }}
            </span>
          </div>
          <div class="sign-up-link w200" @click="resendOtp()" v-else>
            {{ $t("login.didntReceiveACode") }}
            <span class="w500"> {{ $t("login.resend") }} </span>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { authService, userService } from "../../services";
  import { mapActions, mapGetters } from "vuex";
  export default {
    data() {
      return {
        otp: "",
        email: null,
        resendTime: 60,
        time: null,
      };
    },
    mounted() {
        const query = this.$route.query;
        this.email = query.email;
        this.otp=query.otp

        this.$nextTick(() => {
  if (this.$refs.otp && this.otp) {
    const otpArray = ("" + this.otp).split("");
    this.$refs.otp.otp = [...otpArray];
  }
});
    },
    methods: {
        ...mapActions("user", [
      "setOtp",
      "setUserId",
      "setAuthState",
      "setUserInfo",
    ]),
      handleOnChange(value) {
        // this.otp = e;
        this.otp = value;

      },
      doVerify() {
        if (!this.otp || this.otp.length < 4) {
          this.failureToast(this.$t("login.otpRequired"));
          return;
        }
        authService
          .verifyOtp({
            ...this.userId,
            otp_code: this.otp,
            reset_flag: !this.isResetPassword,
          })
          .then(
            (response) => {
              if (response.data.status) {
                let data = response.data.data;
                    if (data.user && data.user.id) {
                      userService.storeLoginInfo(data.user, data.access_token);
                      this.setUserInfo(data.user);
                      // console.log(data.user, 'data.user')
                      if (data.user.is_privacy_agreed) {
                        this.navigateTo('Rider Order')
                        // this.navigateTo('Rider New Password')
                      } else {
                        this.$router.push({name: "Terms and Condition", query: {isRider: true}});
                      }

                      this.navigateTo('New Password')

                    } else {
                      this.failureToast();
                    }
              } else {
                this.failureToast(response.data.message);
              }
            },
            (error) => {
              console.error(error);
            }
          );
      },
      resendOtp() {
        authService.resendOtp(this.userId).then(
          (response) => {
            if (response.data.status) {
              let data = response.data.data;
            } else {
              this.failureToast(response.data.message);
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
      },
    },
  };
  </script>
  
  <style lang="scss" scoped>
  .login-form {
    padding-top: 2rem;
  }
  .heading {
    text-transform: uppercase;
    font-size: 2.938rem;
    color: var(--theme-secondary);
    margin-bottom: 1rem;
  }
  .sub-heading {
    font-size: 1.625rem;
    line-height: 3.75rem;
  }
  .button-group {
    margin-top: 3.875rem;
  }
  .sign-up-link {
    margin-top: 6.813rem;
  }
  
  .otp-filled {
    color: red;
    display: flex;
    justify-content: start;
    gap: 1rem;
    :deep div {
      input {
        background-image: url(../../components/svgIcons/otp.svg);
        background-repeat: no-repeat;
        background-position: center;
        background-color: var(--theme-tertiary);
        width: 5.375rem;
        height: 4rem;
        border-radius: 0.75rem;
        text-align: center;
        font-size: 1.25rem;
  
        &,
        &:focus,
        &:focus-visible,
        &:hover {
          outline-color: transparent;
          border-color: transparent;
        }
  
        /* Chrome, Safari, Edge, Opera */
        &::-webkit-outer-spin-button,
        &::-webkit-inner-spin-button {
          display: none;
        }
  
        /* Firefox */
        &[type="number"] {
          -moz-appearance: textfield;
        }
      }
    }
    &.s1 {
      :deep div:nth-child(-n + 1) {
        input {
          background-image: none;
        }
      }
    }
    &.s2 {
      :deep div:nth-child(-n + 2) {
        input {
          background-image: none;
        }
      }
    }
    &.s3 {
      :deep div:nth-child(-n + 3) {
        input {
          background-image: none;
        }
      }
    }
    &.s4 {
      :deep div:nth-child(-n + 4) {
        input {
          background-image: none;
        }
      }
    }
  }
  </style>