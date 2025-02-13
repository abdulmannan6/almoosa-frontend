<template>
    <div class="user-register-main">
    <!-- <div class="back" @click="goBack()">
        <h2> <img src="../../assets/images/login/left-icon.svg" alt=""> {{$t("back")}}</h2>
    </div> -->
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
            <p>{{$t("To create your account, enter the required details.")}}</p>
        </div>

        <form action="">
            <div class="form">
                <div class="form-fields">
                    <img src="../../assets/images/login/name.svg" alt="">
                    <input type="text"
                     :placeholder="$t('enter-Name')">
                </div>
                <div class="form-fields">
                    <img src="../../assets/images/login/identity.svg" alt="">
                    <input type="text" :placeholder="$t('enter-Identity')">
                </div>
                <div class="form-fields">
                    <img src="../../assets/images/login/email.svg" alt="">
                    <input type="text" :placeholder="$t('enter-Email')">
                </div>
                <div class="form-fields">
                    <img src="../../assets/images/login/phone.svg" alt="">
                    <input type="text" :placeholder="$t('enter-Number')">
                </div>
                <div class="form-fields">
                    <img src="../../assets/images/login/gender.svg" alt="">
                    <!-- <input type="text" :placeholder="Select Gender"> -->

                    <select>
                        <option value="volvo" selected style="color: gray;">{{$t("select-Gender")}}</option>
                        <option value="saab">{{$t("male")}}</option>
                        <option value="opel">{{$t("female")}}</option>
                    </select>
                </div>
                <div class="form-fields">
                    <img src="../../assets/images/login/age.svg" alt="">
                    <input type="number" :placeholder="$t('enter-Age')">
                </div>
                <div class="form-fields">
                    <img src="../../assets/images/login/password.svg" alt="">
                    <input type="text" :placeholder="$t('enter-Password')">
                </div>

            </div>

            <div class="submit">
                <button>{{$t("Register")}}</button>
            </div>

        </form>

        <div class="already-account">
            <p class="para">{{$t("already-have-an-account?")}} <span @click="navigateTo('Login')">{{$t("login-here")}}</span> </p>
        </div>



    </div>
</template>



<style lang="scss" scoped>
.user-register-main {
    width: 100%;
    padding: 60px;
    @media screen and (max-width:1200px) {
          padding: 0px;
            }
        //     .back{  
        //         cursor: pointer;
               
        // h2 {
        //     font-size: 24px;
        //     font-weight: 400;
        //     color: #6AB654;
        //     img{
        //         width: 19px;
        //         height: 19px;
        //         margin-bottom: 3px;
        //     }

        // }
        //     }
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




        }

        .submit {
            width: 100%;
            margin-top: 2rem;

            button {
                background-color: #1E445C;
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

<script>
export default {
    name: 'user-register',
    data() {
        return {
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
        goBack(){
            this.$router.go(-1);
        }
    }
}
</script>