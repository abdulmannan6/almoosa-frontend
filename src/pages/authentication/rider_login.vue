<template>
    <div class="user-register-main">
    <div class="back-navigation" @click="goBack()">
                <div class="arrow-icon">
                    <img src="../../assets/images/pharmacy/chevron_backward.svg" alt="">
                </div>
                <div class="navigation-text">
                    <span>{{ $t('back') }}</span>
                </div>
            </div>

        <div class="heading">
            <span> {{ $t("welcome-to") }} </span>
            <h2>{{$t("AlMoosa Specialist Hospital!")}}</h2>
        </div>

        <div class="instruction-line">
            <p>{{$t("tologinyour")}}</p>
        </div>
        <form @submit.prevent="handleSubmit">
    <div class="form">
      <div class="form-fields">
        <img src="../../assets/images/login/name.svg" alt="">
        <input
          type="email"
          v-model="formData.username"
          :placeholder="$t('userName')"
        />
      </div>

      <div class="form-fields">
        <img src="../../assets/images/login/password.svg" alt="">
        <input
          type="password"
          v-model="formData.password"
          :placeholder="$t('enter-Password')"
        />
      </div>

      <div class="forget-password">
        <div class="check">
          <input
            type="checkbox"
            id="remember-me"
          />
          <label for="remember-me">{{ $t("rememberMe") }}</label>
        </div>

        <div class="forget-span">
          <span @click="goToVerfication">{{ $t('forgotPassword') }}</span>
        </div>
      </div>
    </div>

    <div class="submit">
      <button type="submit">{{ $t("Login") }}</button>
    </div>
  </form>

        <!-- <form action="">
            <div class="form">
                <div class="form-fields">
                    <img src="../../assets/images/login/name.svg" alt="">
                    <input type="text"
                     :placeholder="$t('enter-Name')">
                </div>
                <div class="form-fields">
                    <img src="../../assets/images/login/password.svg" alt="">
                    <input type="text" :placeholder="$t('enter-Password')">
                </div>
                <div class="forget-password">
                    <div class="check">
                        <input type="checkbox" id="remember-me" name="remember-me" >
                        <label for="remember-me">{{$t("rememberMe")}}</label>
                    </div>
                    <div class="forget-span">
                        <span @click="goToVerfication()">{{ $t('forgotPassword') }}</span>
                    </div>
                </div>
            </div>
            <div class="submit">
                <button>{{ $t("Login") }}</button>
            </div>
        </form> -->
    </div>
</template>



<script>
import { authService,userService} from "../../services";
export default {
    name: 'user-register',
    data() {
        return {
            // rememberMe:true,
            formData: {
                 username: '',
                 password: '', 
                 field_name: "email_address",
                 is_admin: true
      },

            loginOptions: [
                {
                    text: "male",
                    placeholder: "enterLoginId",
                    autofill: "saudi",
                },
                {
                    text: "female",
                    placeholder: "enterLoginId",
                },
            ],
        }
    },
    methods: {
        handleSubmit() {
      console.log("Form Submitted:");
      console.log(this.formData);
      authService.riderLogin(this.formData).then(
        (response) => {
          if (response.data.status) {
            let data = response.data.data;
            if (data.access_token) {
              if (data.user && data.user.id) {
                userService.storeLoginInfo(
                  data.user,
                  data.access_token,
                  this.rememberMe,

                );
                this.$router.push({
  path: '/rider-orders',
  query: { id: data.user.id }
});
                // this.$router.push('/rider-orders');
                // this.$router.push({ path: 'rider-orders' });
              } else {
                this.failureToast();
              }
            } else {
              this.failureToast(
                error.response &&
                  error.response.data &&
                  error.response.data.message
              );
            }
          } else {
            this.failureToast(response.data.message);
          }
        },
        (error) => {
          if (!this.isAPIAborted(error))
            this.failureToast(error.response && error.response.data.message);
        }
      );
      // You can proceed to make API call here
    },
        goBack(){
            this.$router.go(-1);
        },
        goToVerfication(){
            this.$router.push({name:"Rider Forgot Password"});
        }
    }
}
</script>

<style lang="scss" scoped>
.user-register-main {
    width: 630px;
    padding: 60px;
    @media screen and (max-width:1200px) {
          padding: 0px;
          width:500px;
            }
            @media screen and (max-width:1100px) {
          padding: 1rem;
          width:450px;
            }
            @media screen and (max-width:1000px) {
          padding: 1rem;
          width:100%;
            }
        .back-navigation {
            display: flex;
            gap: 1em;
            align-items: center;
            cursor: pointer;

            .navigation-text {
                span {
                    font-size: 24px;
                    font-weight: 400;
                    color: var(--theme-default);
                }
            }

            .arrow-icon {
                padding-top: .4em;

                :dir(rtl) {
                    rotate: 180deg;
                }
            }
        }

    .heading {
        padding-top: 6rem;
        @media screen and (max-width:991px) {
          padding-top: 0px;
            }

        span {
            font-size: 25px;
            font-weight: 400;
            color: #6AB654;
        }

        h2 {
            font-size: 42px;
            font-weight: 400;
            color: #6AB654;

        }
    }

    .instruction-line {
        p {
            color: black;
            font-size: 21px;
            font-weight: 400;
        }
    }

    form {
        .form {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(308px, 1fr));
            gap: 1.5em;
            color: var(--lightgray-medium);
            font-size: 15px;
            font-weight: 400;

            @media screen and (max-width: 450px) {
                grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
            }

            .form-fields {
                display: flex;
                align-items: center;
                gap: 10px;
                border: none;
                border-radius: 18px;
                background-color: #EFF4FF;
                padding: .8rem .8rem;
                padding-left: 1.25rem;

                img {
                    width: 24px;
                    height: 20px;
                }

                input,
                select {
                    width: 100%;
                    background-color: #EFF4FF;
                    border: none;
                    outline: none;
                    height: 30px;
                }
            }
.forget-password{
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    .check {
        display: flex;
        align-items: center;
        gap: 5px;
        input{ 
               accent-color: green;
    color: green;
    border: 1px solid green;
    width: 30px;
    height: 20px;
    cursor: pointer;
        }
        label{
            color: #6AB654;
        cursor: pointer;
        }
    
    }
    .forget-span{
            cursor: pointer;
            span{
                color: black;
                font-size: 16px;
                font-weight: 400;
                cursor: pointer;
            }
        }
}



        }

        .submit {
            width: 100%;
            margin-top: 2rem;

            button {
                background-color: #6AB654;
                color: white;
                border: none;
                border-radius: 7px;
                width: 100%;
                padding: 10px;
                cursor: pointer;
                font-size: 18px;
                font-weight: 400;
            }
        }

    }


    .already-account {
        text-align: center;
        color: #8696B8;

        .para {
            font-size: 18px;
            font-weight: 400;

            span {
                color: #0F425E;
                cursor: pointer;
                font-weight: 500;
                font-size: 20px;
            }
        }
    }



}
</style>