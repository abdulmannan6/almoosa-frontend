<template>
    <div class="user-register-main">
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

<style lang="scss">
    .user-register-main{
        width: 100%;
    }
</style>