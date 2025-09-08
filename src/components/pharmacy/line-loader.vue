<template>
    <div class="line-loader-main">
        <div class="loader-line"></div>
    </div>
</template>

<script>
export default {
    name: "LineLoader",
};
</script>

<style scoped>
.line-loader-main {
    width: 100%;
}

.loader-line {
    width: 100%;
    height: 5px;
    position: relative;
    overflow: hidden;
    background-color: var(--white-color);
    border-radius: 20px;
}

.loader-line::before {
    --duration: 1s;
    content: "";
    position: absolute;
    left: -50%;
    height: 5px;
    width: 40%;
    background-color: var(--theme-default);
    animation: lineAnim var(--duration) linear infinite;
    border-radius: 20px;
}

@keyframes lineAnim {
    0% {
        left: -40%;
    }

    50% {
        left: 20%;
        width: 80%;
    }

    100% {
        left: 100%;
        width: 100%;
    }
}
</style>
