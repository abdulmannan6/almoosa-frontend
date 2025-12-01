<template>
    <div class="create-brand-main">
        <div class="main-wrapper">
            <div class="dialog">
                <div class="header-section">
                    <div class="heading">
                        <span>{{ $t('authRequired') }}</span>
                    </div> 
                </div>
                <form>
                    <div class="message">
                        {{ $t('authRequiredForThisFeature') }}
                    </div>
                    <div class="submit-buttons">
                        <button class="w500 stay-btn" @click="handleStayHere()" type="button">{{ $t('stayHere')
                            }}</button>
                        <button class="w500" @click="goToLogin()" type="button">{{ $t('goToLogin') }}</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'AuthRequired',
    data() {
        return {
        }
    },
    methods: {
        goToLogin() {
            const query = this.$route.query;
            let routeToNavigate = this.$route.name;
            if (query.routeToNavigate) {
                routeToNavigate = query.routeToNavigate;
            }
            this.toggleAuthDialog();
            this.$router.push({ name: 'Login', query: { ...query, routeToNavigate } });
        },
        handleStayHere() {
            const query = this.$route.query;
            if (query.routeToNavigate) {
                delete query.routeToNavigate;
                this.$router.push({ name: this.$route.name, query });
            }
            this.toggleAuthDialog();
        }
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
    z-index: 1000000;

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
                    font-size: 20px;
                    font-weight: 400;
                    color: black;
                    text-align: center;
                }

                .submit-buttons {
                    width: 100%;
                    display: flex;
                    gap: 1em;

                    button {
                        border: none;
                        outline: none;
                        width: 100%;
                        height: 55px;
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