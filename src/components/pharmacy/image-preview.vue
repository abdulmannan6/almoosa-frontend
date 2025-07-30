<template>
    <div class="image-preview-main" @keydown.left="goPrev" @keydown.right="goNext" tabindex="0">
        <div class="content-wrapper">
            <div class="header-section">
                <div class="back-arrow" @click="handleClose">
                    <img src="../../assets/images/pharmacy/left-arrow-white.svg" alt="">
                </div>
                <div class="heading w300">
                    <span>{{ $t('view-image') }}</span>
                </div>
                <div class="empty"></div>
            </div>

            <div class="image-section">
                <div class="image-container">
                    <img :src="currentImage" alt="">
                </div>
            </div>

            <div class="progress-section">
                <div class="arrow-icon" @click="goPrev" :class="{ active: isPrevActive() }">
                    <img src="../../assets/images/pharmacy/left-arrow-white.svg" alt="">
                </div>
                <div class="content-part">
                    <div class="count current">{{ currentImageCount }}/</div>
                    <div class="count total">{{ this.images.length }}</div>
                </div>
                <div class="arrow-icon backward" @click="goNext" :class="{ active: isNextActive() }">
                    <img src="../../assets/images/pharmacy/left-arrow-white.svg" alt="">
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'image-preview',
    props: {
        imageToPreviewFirst: {
            type: Object,
            required: true
        },
        images: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            currentImage: '',
            currentImageCount: 1
        }
    },
    methods: {
        goPrev() {
            if (this.currentImageCount !== 1) {
                this.currentImageCount--;
                this.currentImage = this.images[this.currentImageCount - 1];
            }
        },
        isPrevActive() {
            return this.currentImageCount !== 1
        },
        isNextActive() {
            return this.currentImageCount !== this.images.length
        },
        handleClose() {
            this.$emit('on-close');
        },
        goNext() {
            if (this.currentImageCount !== this.images.length) {
                this.currentImageCount++;
                this.currentImage = this.images[this.currentImageCount - 1];
            }
        },
    },
    mounted() {
        this.currentImage = this.imageToPreviewFirst;
        const index = this.images.findIndex(i => i === this.currentImage);
        this.currentImageCount = index + 1;
        this.$el.focus();
    }
}
</script>

<style lang="scss">
.image-preview-main {
    width: 100vw;
    min-height: 100vh;
    position: fixed;
    z-index: 9999999999;
    top: 0;
    left: 0;
    background: black;
    padding-inline: 2em;
    padding-block: 2em;

    .arrow-icon {
        height: 18px;

        &.active img {
            opacity: 1;
        }

        img {
            height: 100%;
            opacity: .5;
            cursor: pointer;
        }

        &.backward img {
            rotate: 180deg;
        }
    }

    .content-wrapper {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        gap: 2em;
        overflow-y: auto;

        &::-webkit-scrollbar {
            display: none;
        }

        &::-moz-scrollbar {
            display: none;
        }
    }

    .header-section {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;


        .heading {
            font-size: 18px;
            font-weight: 400;
            color: white;
        }

        .back-arrow {
            cursor: pointer;

            &:dir(rtl) {
                rotate: 180deg;
            }
        }
    }

    .image-section {
        width: 100%;
        height: 550px;
        display: flex;
        justify-content: center;

        .image-container {
            width: 50%;
            height: 100%;

            img {
                width: 100%;
                height: 100%;
                object-fit: contain;
            }
        }
    }

    .progress-section {
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 1em;

        &:dir(rtl) {
            direction: ltr;
        }

        .content-part {
            display: flex;
            font-size: 20px;
            font-weight: 400;
            color: white;
        }
    }
}
</style>