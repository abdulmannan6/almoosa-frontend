<template>
    <div class="cancel-order-main">
        <div class="main-wrapper">
            <div class="dialog">
                <div class="header-section">
                    <div class="empty"></div>
                    <div class="heading">
                        <span>{{ $t('Create New Ticket') }}</span>
                    </div>
                    <div class="close-icon cp" @click="onClose()">
                        close
                    </div>
                </div>
                <form action="">
                    <div class="input-field">
                        <label for="" class="w200">{{ $t('pharmacist.selectReason') }}</label>
                        <div class="field-wrap">
                            <div class="field-2">
                                <select name="" id="">
                                    <option value="">{{ $t('pharmacist.selectOne') }}</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="textarea-field">
                        <label for="" class="w200">{{ $t('pharmacist.message') }}</label>
                        <div class="field-wrap">
                            <div class="field">
                                <textarea :placeholder="$t('pharmacist.writeYourMsgHere')"></textarea>
                            </div>
                        </div>
                    </div>
                    <div class="submit-button">
                        <button type="button" class="w500" @click="onClose(true)">{{ $t('pharmacist.cancelOrder')
                        }}</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    methods: {
        onClose(isCancelled = false) {
            this.$emit('onClose', isCancelled)
        }
    }
}
</script>
<style scoped lang="scss">
.cancel-order-main {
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
            width: 470px;
            background: white;
            display: flex;
            flex-direction: column;
            gap: 2em;
            border-radius: 24px;
            background: white;

            .header-section {
                width: 100%;
                height: 45px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                background: #1E445C;
                border-start-start-radius: 20px;
                border-start-end-radius: 20px;
                padding: 0 1.5em;

                .heading {
                    font-size: 12px;
                    font-weight: 700;
                    color: white;
                }
            }

            form {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;
                padding: 0 1.5em 1.5em 1.5em;

                .field-wrap {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: .5em;

                    label {
                        color: #000000;
                        font-size: 14px !important;
                        font-weight: 400 !important;
                        margin: 0px;
                    }

                    .field-2 {
                        width: 100%;
                        // height: 50px;
                        // background-color: #EFF4FF;
                        outline: none;
                        color: #808D9E;
                        border: 1px solid #E2E8F0;
                        border-radius: 12px;
                        // background-color: #EFF4FF;
                        padding: .8rem .8rem;
                        padding-left: 1.25rem
                    }
                }

                label {
                    color: #6AB654;
                    font-size: 18px;
                    font-weight: 400;
                }

                .submit-button {
                    width: 100%;

                    button {
                        border: none;
                        outline: none;
                        width: 100%;
                        height: 55px;
                        background: #1E445C;
                        border-radius: 200px;
                        color: white;
                        font-size: 15px;
                        font-weight: 400;
                    }
                }
            }
        }
    }
}
</style>