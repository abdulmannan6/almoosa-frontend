<template>
    <div class="create-brand-main">
        <div class="main-wrapper">
            <div class="dialog">
                <div class="close-section">
                    <div class="close-icon">
                        <img src="../../../assets/images/pharmacy/close-icon.svg" @click="onClose">
                    </div>
                </div>
                <div class="consultation-section--blocks consultation-section three no-sub-title justify-content-center"
                    :class="{ one: getUserInfo.isDependent }">
                    <div class="consultation-section--blocks--single large primary flex-column-reverse"
                        @click="findASpecialist('onsite')">
                        <div class="title">
                            {{ $t("modules.On-site Consultations") }}
                            <div class="sub-title">
                                {{
                                    $t(
                                        "modules.description.Discover the best doctors in Almoosa Health Group"
                                    )
                                }}
                            </div>
                        </div>
                        <div class="icon circle-shape">
                            <on-site-svg />
                        </div>
                    </div>
                    <div class="consultation-section--blocks--single large secondary flex-column-reverse"
                        @click="findASpecialist('online')">
                        <div class="title">
                            {{ $t("modules.Remote Consultations") }}
                            <div class="sub-title">
                                {{
                                    $t(
                                        "modules.description.Discover the best doctors in Almoosa Health Group"
                                    )
                                }}
                            </div>
                        </div>
                        <div class="icon circle-shape">
                            <remote-consultation-svg />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'consult-doctor',
    methods: {
        onClose() {
            this.$emit('close');
        },
        findASpecialist(type) {
            this.navigateTo("Find Specialist", { method: type });
        },
    },
}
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

    @media screen and (max-width:490px) {
        width: 100%;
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
                padding: .5em .8em;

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