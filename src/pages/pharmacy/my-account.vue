<template>
    <div class="my-profile-main">
        <div class="left-section">
            <div class="heading">
                <span>{{ $t('profile.profile') }}</span>
            </div>
            <div class="tabs-section">
                <div class="tabs-wrapper">
                    <div class="particular-tab" v-for="tab of tabs" @click="handleChangeTab(tab.title)" :class="{active: tab.title == activeTab}">
                        <div class="tab-title">
                            <span>{{ $t(tab.title) }}</span>
                        </div>
                        <div class="arrow-icon">
                            <img src="../../assets/images/pharmacy/dark-blue-right-arrow.svg" alt="" v-if="tab.title != activeTab">
                            <img src="../../assets/images/pharmacy/right-arrow-green-icon.svg" alt="" v-else>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="right-section">
            <div class="section-header">
                <div class="heading">
                <span>{{ $t(activeTab) }}</span>
            </div>
            <div class="update-btn">
                <button>{{ $t('update') }}</button>
            </div>
            </div>

            <div class="fields-section">
                <div class="field-wrapper">
                    <div class="input-field">
                        <label for=""></label>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
export default {
    name: 'my-account',
    data() {
        return {
            tabs: [
                { title: 'my-account' },
                { title: 'my-orders' },
                { title: 'addresses' },
                { title: 'change-password' },
            ],
            activeTab: 'my-account'
        }
    },
    methods: {
        handleChangeTab(tab){
            this.activeTab = tab;
        }
    }
}
</script>

<style lang="scss" scoped>
.my-profile-main {
    max-width: var(--standard-max-width) !important;
    width: 100% !important;
    margin: auto;
    display: flex;
    gap: 2em;

    .left-section {
        width: 30%;
        display: flex;
        flex-direction: column;
        gap: 1.5em;

        .heading {
            font-size: 20px;
            font-weight: 400;
            color: #1E445C;
        }

        .tabs-section {
            width: 100%;

            .tabs-wrapper {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1em;

                .particular-tab {
                    width: 100%;
                    height: 48px;
                    padding: 0 1.5em;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border: 1px solid #E2E8F0;
                    cursor: pointer;

                    .tab-title {
                        font-size: 16px;
                        font-weight: 400;
                        color: #1E445C;
                    }

                    &.active {
                        background: #6AB654;
                        border: none;

                        .tab-title {
                            color: white;
                        }
                    }

                    /* .arrow-icon{} */
                }
            }
        }
    }

    .right-section{
        width: 70%;
        display: flex;
        flex-direction: column;
        gap: 3.5em;

        .section-header{
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            .heading{
            font-size: 20px;
            font-weight: 400;
            color: #1E445C;
        }

        .update-btn{
            button{
                width: 160px;
                height: 56px;
                font-size: 16px;
                font-weight: 400;
                color: white;
                border-radius: 9px;
                background: #1E445C;
            }
        }
        }
    }
}
</style>