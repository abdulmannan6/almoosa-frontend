<template>
    <div class="ticket-listing">
        <div class="button-section">
            <button @click="handleShowCategoryDialog()">{{ $t('Create New Ticket') }}</button>
        </div>


        <div class="table-section">
            <table>
                <tr class="light-gray">
                    <th>Ticket ID </th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Last Updated </th>
                    <th>Subject</th>
                    <th>Descriptions</th>
                    <th>Actions</th>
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
                        <button  @click="handleShowCategoryDialog()">
                        <img src="../../assets/images/pharmacy/view.svg" alt="">
                    </button>

                        <button >
                        <img src="../../assets/images/pharmacy/delete-icon.svg" alt="">
                        </button>
                    </td>
                </tr>


            </table>

        </div>
        <template v-if="showPopup">
      <CreateTicket
        :category="showPopup"
        @onClose="handleCloseCategoryDialog($event)"
      />
    </template>

    </div>


</template>

<script>
import CreateTicket from './create-ticket.vue';

export default {
  components: { CreateTicket },
  data() {
    return {
      showPopup: false, // Popup visibility state
    };
  },
  methods: {
    togglepopup(){
        this.showPopup =!this.showPopup;
        console.log("this popup is clicking ")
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

                th{
                    padding: 15px 10px;
                }
                td {
                    height: 78px;
                    padding: 15px 10px;
                    button{
                        border: none;
                        background-color: white;
                        cursor: pointer;
                        img{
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
            .light-gray{
                background-color: #E5E7EB;
                border-top-left-radius: 15px;
                border-top-right-radius: 15px;

            }
            .solid {
                // margin:2px;
                /* This won't work on <tr> */
                // padding: 20px;
                border-radius: 15px;
                box-shadow: rgba(50, 50, 93, 0.25) 0px 6px 8px -2px,
                    rgba(0, 0, 0, 0.3) 0px 1px 1px -3px;
            }
        }
    }

}
</style>