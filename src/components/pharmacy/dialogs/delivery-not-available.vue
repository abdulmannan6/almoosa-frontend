<template>
    <div class="delivery-not-available-main">
        <div class="main-wrapper">
            <div class="dialog">
                <div class="header-section">
                    <div class="heading">
                        <span>{{ $t('attention') }}</span>
                    </div> 
                </div>
                <form>
                    <div class="message">
                        {{ $t('deliveryNotAvailableToThisAddress') }}
                        <span class="link" @click="goToWhatsapp">{{ whatsappNumber }}</span>
                    </div>
                    <div class="submit-buttons">
                        <button class="w500 stay-btn" type="button" @click="onClose">{{ $t('ok')}}</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'delivery-not-available',
    data() {
        return {
            whatsappNumber: '+966920022920'
        }
    },
    methods: {
        goToWhatsapp() {
            window.open(`https://wa.me/${this.whatsappNumber}`, '_blank')
        },
        onClose(){
            this.$emit('onClose');
        }
    },
}
</script>
<style scoped lang="scss">
.delivery-not-available-main {
    width: 100%;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    padding: 0 1em;
    background: rgba(0, 0, 0, 0.3);
    z-index: 10000000;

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
            width: 360px;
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
                justify-content: center;
                align-items: center;
                background: #6ab654;
                border-start-start-radius: 20px;
                border-start-end-radius: 20px;
                padding: 0 1.5em;

                .heading {
                    color: white;
                    text-align: center;
                }
            }

            form {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;
                padding: 0 1.5em 1.5em 1.5em;

                .message {
                    font-size: 16px;
                    font-weight: 400;
                    color: black;
                    text-align: center;

                    .link{
                        color: #6ab654;
                        text-decoration: underline;
                        cursor: pointer;
                    }
                }

                .submit-buttons {
                    width: 100%;
                    display: flex;
                    gap: 1em;

                    button {
                        border: none;
                        outline: none;
                        width: 100%;
                        height: 45px;
                        background: #6ab654;
                        border-radius: 200px;
                        color: white;
                        font-size: 15px;
                        font-weight: 400;

                        &.stay-btn {
                            background: #2b4e66;
                        }
                    }
                }
            }
        }
    }
}
</style>