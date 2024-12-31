<template>
    <div class="user-register-main">
        <div class="custom-login-input-groups">
            <multiselect :options="loginOptions" track-by="value" label="text" :preselectFirst="true"
                @input="itemSelected" :allowEmpty="false" :placeholder="$t('login.selectNationalityId')"
                :selectLabel="$t('selectLabel')" :selectedLabel="$t('selectedLabel')"
                :deselectLabel="$t('deselectLabel')">
                <template slot="placeholder">
                    <div class="multiselect__with-icon">
                        <span class="multiselect__prepend-icon">
                            <username-svg />
                        </span>
                        {{ $t("selectOption") }}
                    </div>
                </template>
                <template slot="singleLabel" slot-scope="props">
                    <div class="multiselect__with-icon">
                        <span class="multiselect__prepend-icon">
                            <username-svg />
                        </span>
                        {{ $t("register." + props.option.text) }}
                    </div>
                </template>
                <template slot="option" slot-scope="props">
                    {{ $t("register." + props.option.text) }}
                </template>
            </multiselect>
            <div class="custom-state-invalid icon" :class="{
                'is-invalid': selectedOption == null || selectedOption == -1,
            }"></div>
        </div>
    </div>
</template>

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
    }
}
</script>

<style lang="scss"></style>