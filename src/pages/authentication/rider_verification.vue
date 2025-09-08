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
            <h2>{{ $t("enterVerificationCode") }}</h2>
        </div>
        <div class="instruction-line">
            <p>{{ $t('registerEmail') }}</p>
        </div>
        <form action="" @submit.prevent="handleSubmit">
            <div class="form">
                <div class="form-fields">
                    <img src="../../assets/images/login/name.svg" alt="">
                    <input type="email" v-model="formData.email_address" :placeholder="$t('enterEmailPhoneNumber')">
                </div>
            </div>

            <div class="submit">
                <button type="submit">{{ $t('sendCode') }}</button>
                <button class="gray" @click="goBack">{{ $t("back") }}</button>
            </div>
        </form>
    </div>
</template>


<script>
import { authService } from "../../services";

export default {
    name: 'user-register',
    data() {
        return {

            formData: {
                email_address: '',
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
            authService.resendOtp(this.formData).then(
                (data) => {
                    
                    if (data.data.status) {
                        this.successToast(this.$t('oTPSentToYouraccount'));
                        const email = data.data.data.email_address;
                        const otp = data.data.data.otp_code
                        // this.$router.push({name: "Rider OTP", query: {email,otp}});
                    }
                }
            );
        },

        goBack() {
            this.$router.go(-1);
        }
    }
}
</script>

<style lang="scss" scoped>
.user-register-main {
    width: 730px;
    padding: 60px;

    @media screen and (max-width:1200px) {
        padding: 0px;
        width: 100%;
    }

    @media screen and (max-width: 830px) {
        width: 100%;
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

        h2 {
            font-size: 42px;
            font-weight: 400;
            color: #1E445C;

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

            .forget-password {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 1rem;

                .check {
                    display: flex;
                    align-items: center;
                    gap: 5px;

                    input {
                        accent-color: green;
                        color: green;
                    }

                    label {
                        color: #6AB654;
                    }

                    span {
                        cursor: pointer;
                    }
                }
            }



        }

        .submit {
            width: 100%;
            margin-top: 2rem;
            display: flex;
            gap: 10px;

            button {
                background-color: #6AB654;
                color: white;
                border: none;
                border-radius: 7px;
                width: 200px;
                padding: 10px;
                cursor: pointer;
                font-size: 18px;
                font-weight: 400;
            }

            .gray {
                background-color: lightgray;
                color: white;
                border: none;
                border-radius: 7px;
                width: 130px;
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