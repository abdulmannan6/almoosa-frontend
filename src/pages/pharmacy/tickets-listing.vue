<template>
  <div class="ticket-listing">
    <div class="button-section">
      <button @click="handleShowCategoryDialog()">{{ $t('createNewTicket') }}</button>
    </div>


    <div class="table-section">
      <table>
        <tr class="light-gray">
          <th>{{ $t('ticketID') }} </th>
          <th>{{ $t('name') }}</th>
          <th>{{ $t('email') }}</th>
          <th>{{ $t('status') }}</th>
          <th>{{ $t('lastUpdated') }} </th>
          <th>{{ $t('subject') }}</th>
          <th>{{ $t('description') }}</th>
          <th>{{ $t('actions') }}</th>
        </tr>
        <tr class="solid" v-for="i in [1, 1, 1, 1, 1]">
          <td>#TKT-8456</td>
          <td>Ali Shah</td>
          <td>Ali Shah@gmail.com</td>
          <td>On Hold</td>
          <td>25 Sep 2023</td>
          <td>Payment Failed</td>
          <td>I tried to make a payment but it shows an error.Please help me resolve this issue .....</td>
          <td>
            <button @click="toggleChat()">
              <img src="../../assets/images/pharmacy/view.svg" alt="">
            </button>

            <button>
              <img src="../../assets/images/pharmacy/delete-icon.svg" alt="">
            </button>
          </td>
        </tr>
      </table>

      <div v-if="chat" class="chat-section">
        <div class="chat-header">
           <img src="../../assets/images/pharmacy/ticket/admin.svg" alt="">
           <div class="message-with-attachment">
              <span>right your message here</span>
              <div class="right-section">
                <img src="../../assets/images/pharmacy/ticket/attach_file.svg" alt="">
                <button>{{ $t('send') }}</button>
              </div>
           </div>

        </div>
      <div class="message-section">
        <div class="left">
          <img src="../../assets/images/pharmacy/ticket/admin.svg" alt="">
          <div class="name-message">
            <span>Gon</span>
            <p>Minimum text check, Hide check icon </p>
          </div>
        </div>
        <div class="right">
          <span>2 hours ago</span>
        </div>
      </div>

      <div class="message-section border-top">
        <div class="left">
          <img src="../../assets/images/pharmacy/ticket/customer.svg" alt="">
          <div class="name-message">
            <span>kim</span>
            <p>I tried to make a payment but it shows an error.Please help me resolve this issue .....</p>
            <img class="image" src="../../assets/images/pharmacy/ticket/tablet-box.png" alt="">
          </div>
          
        </div>
        <div class="right">
          <span>2 hours ago</span>
        </div>
      </div>
      <div class="message-section border-top">
        <div class="left">
          <img src="../../assets/images/pharmacy/ticket/admin.svg" alt="">
          <div class="name-message">
            <span>Gon</span>
            <p>lets check this out</p>
          </div>
        </div>
        <div class="right">
          <span>2 hours ago</span>
        </div>
      </div>
      </div>

    </div>
    <template v-if="showPopup">
      <CreateTicket :category="showPopup" @onClose="handleCloseCategoryDialog($event)" />
    </template>

  </div>


</template>

<script>
import CreateTicket from './create-ticket.vue';

export default {
  components: { CreateTicket },
  data() {
    return {
      showPopup: false,
      chat: false
    };
  },
  methods: {
    togglepopup() {
      this.showPopup = !this.showPopup;
      console.log("this popup is clicking ")
    },
    toggleChat() {
      this.chat = !this.chat;
    },
    handleShowCategoryDialog(category) {
      //   this.categoryToUpdate = category;
      this.showPopup = true;
    },
    handleCloseCategoryDialog(hasSomethingChanged) {
      this.showPopup = false;
      this.categoryToUpdate = null;
    },
  }
};


</script>
<style scoped lang="scss">
.ticket-listing {
  padding: 2rem;

  .button-section {
    display: flex;
    align-items: center;
    justify-content: end;

    button {
      width: 160px;
      height: 56px;
      font-size: 16px;
      font-weight: 400;
      color: white;
      border-radius: 9px;
      background: #1E445C;
      border: none;
      outline: none;
    }
  }

  .table-section {
    width: 100%;
    background-color: white;
    margin-top: 2rem;

    table {
      border-collapse: separate;
      border-spacing: 0 10px;
      width: 100%;
      // border: 1px solid #ddd;
      background-color: white;

      tr {
        background: white;

        th {
          padding: 15px 10px;
        }

        td {
          height: 78px;
          padding: 15px 10px;

          button {
            border: none;
            background-color: white;
            cursor: pointer;

            img {
              width: 20px;
              height: 20px;
            }
          }
        }

        td:first-child {
          border-top-left-radius: 10px;
        }

        td:last-child {
          border-top-right-radius: 10px;
        }
      }

      /* Apply border-radius only to the first and last <th> */
      th:first-child {
        border-top-left-radius: 10px;
      }

      th:last-child {
        border-top-right-radius: 10px;
      }

      .light-gray {
        background-color: #E5E7EB;
        border-top-left-radius: 15px;
        border-top-right-radius: 15px;

      }

      .solid {
    
        border-radius: 8px;
        box-shadow: 0px 1px 2px -1px #0000001A;
box-shadow: 0px 1px 3px 0px #0000001A;
      }
    }

    .chat-section {
      width: 100%;
      background-color: #EFF4FF;
      padding: 1rem 1em 1em 2em ;
      border-radius: 5px;
     .chat-header{
      display: flex;
      align-items: center;
      gap: 1em;
      img{
        width:58px;
        height: 55px;
      }
      .message-with-attachment{
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        gap: 0.5em;
        background-color: #E2E8F0;
        border-radius: 8px;
        padding: 10px;
        .right-section{
          display: flex;
          align-items: center;
          gap: 0.4em;
       img{
        width: 24px;
        height: 24px;
       }
       button{
        width: 102px;
        height: 35px;
        font-size: 18px;
        font-weight: 400;
        color: white;
        border-radius: 9px;
        background: #6AB654;
        border: none;
        outline: none;
        border-radius: 27px;
       }
        }

      }
    
     }
     .message-section{
        display:flex;
        align-items: start;
        justify-content: space-between;
      padding: 2rem 2rem 1em 1rem;
        .left{
          display: flex;
          gap: 1em;
          img{
            width: 45px;
            height: 45px;
          }
          .image{
              width: 200px;
              height: 300px;
            }
          .name-messsage{
            display: flex;
            span{
              color: #000000;
              font-size: 14px;
              font-weight: 400;
            }
            p{
              color: #1E445C;
              font-size: 15px;
              font-weight: 400;
            }
         
          }

        }
        .right{
          color: #808D9E;
          font-size: 14px;
          font-weight: 400;
        }
      }
      .border-top{
        border-top: 1px solid #000000;
      }
   



    }
  }

}
</style>