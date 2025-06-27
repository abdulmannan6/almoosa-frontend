<template>
  <div class="assign-rider-main">
    <div class="main-wrapper">
      <div class="dialog" ref="close">
        <div class="header-section">
          <div class="empty"></div>
          <div class="heading">
            <span>{{ $t('youHaveGot') }}</span>
            <img src="../../../assets/images/pharmacy/Riyal_white.svg" alt="">
            <span>{{ $t('youGotDiscountOnthisProduct') }}</span>
          </div>
          <div class="close-icon cp" @click="onClose()">
            <img src="../../../assets/images/header/white-cross.svg" alt="">
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>


export default {
  data() {
    return {
      isLoading: false,
    };
  },
  methods: {
    onClose(data = null) {
      this.$emit("onClose", data);
    },

    //   handleOutsideClick(e) {
    //         const popup = this.$refs.close;
    //         if ( (!popup || !popup.contains(e.target))) {
    //             this.onClose();
    //         }
    //     }
  },
  mounted() {
    // document.addEventListener('click', this.handleOutsideClick);

  },
};
</script>

<style scoped lang="scss">
.assign-rider-main {
  width: 100%;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  padding: 0 1em;
  background: rgba(0, 0, 0, 0.3);

  @media screen and (max-width: 490px) {
    width: 100%;
  }
  // to fix the date field calender in default browser
   input[type="date"]::-webkit-calendar-picker-indicator {
    display: block !important;
}

  .loader-section {
    width: 100%;
    display: flex;
    justify-content: center;
    padding-top: 1em;

    .loader {
      width: 40px;
      height: 40px;
      border: 5px solid #6ab654;
      border-bottom-color: transparent;
      border-radius: 50%;
      display: inline-block;
      box-sizing: border-box;
      animation: rotation 1s linear infinite;
    }

    @keyframes rotation {
      0% {
        transform: rotate(0deg);
      }

      100% {
        transform: rotate(360deg);
      }
    }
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
        background: #6ab654;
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
        padding: 1.5em;

        .field {
          display: flex;
          flex-direction: column;

          label {
            color: #6ab654;
            font-size: 18px;
            font-weight: 400;
          }

          .input-section {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0.8rem;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;

            input,
            select {
              width: 100%;
              height: 100%;
              border: none;
              outline: none;
            }
          }
        }

        .submit-button {
          width: 100%;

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
          }
        }
      }
    }
  }
}
</style>
