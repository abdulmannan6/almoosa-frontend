<template>
    <div class="shimmer-card">
        <div class="shimmer-image shimmer"></div>
        <div class="shimmer-title shimmer"></div>
        <div class="shimmer-price shimmer"></div>
        <div class="shimmer-button shimmer"></div>
    </div>
</template>

<script>
export default {
    name: "ShimmerLoader",
};
</script>

<style scoped lang="scss">
.shimmer-card {
    width: 193px;
    height: 340px;
    border-radius: 10px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    background-color: #fff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);

    @media screen and(max-width:407px) {
        width: 200px;
    }
}

/* Common shimmer animation */
.shimmer {
    background: #e0e0e0;
    background-image: linear-gradient(to right,
            #e0e0e0 0%,
            #f5f5f5 20%,
            #e0e0e0 40%,
            #e0e0e0 100%);
    background-repeat: no-repeat;
    background-size: 800px 100%;
    display: inline-block;
    position: relative;
    animation: shimmer 1.2s infinite linear;
    border-radius: 8px;
}

@keyframes shimmer {
    0% {
        background-position: -800px 0;
    }

    100% {
        background-position: 800px 0;
    }
}

.shimmer-image {
    width: 100%;
    height: 140px;
    margin-bottom: 10px;
}

.shimmer-title {
    width: 80%;
    height: 20px;
    margin-bottom: 10px;
}

.shimmer-price {
    width: 50%;
    height: 18px;
    margin-bottom: 14px;
}

.shimmer-button {
    width: 70%;
    height: 28px;
    margin-top: auto;
}
</style>
