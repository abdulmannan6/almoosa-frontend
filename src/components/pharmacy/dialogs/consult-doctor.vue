<template>
    <div class="create-brand-main">
        <div class="main-wrapper">
            <div class="dialog">
                <label class="text-center mt-4 new-label" for="
                ">
                    {{ $t("chooseType") }}
                </label>

                <div
                    class="consultation-section--blocks consultation-section three no-sub-title justify-content-center p-0">
                    <div class="consultation-section--blocks--single large primary flex-column-reverse"
                        @click="findASpecialist('onsite')">
                        <div class="title custom-title">
                            {{ $t("modules.On-site Consultations") }}
                            <div class="sub-title">
                                {{
                                    $t(
                                        "modules.description.Discover the best doctors in Almoosa Health Group"
                                )
                                }}
                            </div>
                        </div>
                        <div class="icon circle-shape option-circle">
                            <on-site-svg />
                        </div>
                    </div>
                    <div class="consultation-section--blocks--single large secondary flex-column-reverse"
                        @click="findASpecialist('online')">
                        <div class="title custom-title">
                            {{ $t("modules.Remote Consultations") }}
                            <div class="sub-title">
                                {{
                                    $t(
                                        "modules.description.Discover the best doctors in Almoosa Health Group"
                                )
                                }}
                            </div>
                        </div>
                        <div class="icon circle-shape option-circle">
                            <remote-consultation-svg />
                        </div>
                    </div>
                </div>
                <div class="btn-comtainer d-flex justify-content-center mb-3">
                    <button class="btn btn-primary make-appointment" @click="onClose()">
                        {{ $t("cancel") }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: "consult-doctor",
    methods: {
        onClose() {
            this.$emit("close");
        },
        findASpecialist(type) {
            this.navigateTo("Find Specialist", { method: type });
        },
    },
};
</script>
<style scoped lang="scss">
.create-brand-main {
    width: 100%;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    padding: 0 1em;
    background: rgba(0, 0, 0, 0.3);

    @media screen and (max-width: 490px) {
        width: 100%;
    }

    .new-label {
        color: #2b4e66;
    }

    .option-circle {
        width: 6.25rem;
        height: 6.25rem !important;
        background: #ffffff;
        border-radius: 50%;
        -webkit-box-shadow: 0px 0px 4px 0px #00000040;
        box-shadow: 0px 0px 4px 0px #00000040;
        display: -webkit-box;
        display: -ms-flexbox;
        display: flex;
        -webkit-box-align: center;
        -ms-flex-align: center;
        align-items: center;
        -webkit-box-pack: center;
        -ms-flex-pack: center;
        justify-content: center;
        padding: 1.25rem;
    }

    .custom-title {
        font-size: 1.25rem !important;
    }

    .main-wrapper {
        width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;

        .dialog {
            width: 480px;
            background: white;
            display: flex;
            flex-direction: column;
            border-radius: 24px;
            background: white;

            .close-section {
                width: 100%;
                display: flex;
                justify-content: flex-end;
                padding: 0.5em 0.8em;

                .close-icon img {
                    width: 30px;
                    height: 30px;
                    cursor: pointer;
                }
            }

            .consultation-section {
                width: 100%;
                display: flex;
                flex-direction: row;
                flex-wrap: wrap !important;
            }
        }
    }
}
</style>