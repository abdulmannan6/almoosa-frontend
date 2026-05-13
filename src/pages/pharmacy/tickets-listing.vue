<template>
  <div class="ticket-listing">
    <!-- <div class="loader-section1" v-if="initialLoading && !getLoading" style="margin-top: 2em;">
      <span class="loader"></span>
    </div> -->

    <div class="filters-container-upper">
      <div class="search-box1 full-width w500">
        <div class="search-icon" @click="handleSearch">
          <i class="fa fa-search" aria-hidden="true"></i>
        </div>
        <div class="search-input">
          <b-form-input :placeholder="$t('searchTicketById')" id="type-search" type="search" v-model="searchQuery"
            @keyup.enter="handleSearch" />
        </div>
      </div>
    </div>

    <div class="button-section">
      <!-- <div class="left-buttons">
        <button class="buttons" v-for="tab of tabs" :class="isActiveTab(tab.value) ? 'green-btn' : ''"
          @click="setActive(tab.value)">{{ $t(tab.title) }}</button>
      </div> -->


      <div class="left-buttons">
        <div class="button-wrapper" v-for="tab of tabs" :key="tab.value">
          <span class="notify" v-if="getTabUnreadCount(tab.value) > 0">
            {{ getTabUnreadCount(tab.value) }}
          </span>
          <button class="buttons" :class="isActiveTab(tab.value) ? 'green-btn' : ''" @click="setActive(tab.value)">{{
            $t(tab.title) }}</button>
        </div>
      </div>



      <button v-if="isActiveTab('complain')" @click="handleOpenCreateDialog()">{{ $t('createNewTicket') }}</button>
      <button v-if="isActiveTab('order')" @click="handleOpenCreateDialog()">{{ $t('requestOrder') }}</button>
    </div>

    <div class="table-section">
      <table>
        <tr class="light-gray">
          <th>{{ $t('ticketID') }} </th>
          <th v-if="activeTab === 'complain'">{{ $t('subject') }}</th>
          <th>{{ $t('status') }}</th>
          <th>{{ $t('lastUpdated') }} </th>
          <th>{{ $t('description') }}</th>
          <th>{{ $t('actions') }}</th>
        </tr>
        <template v-for="(ticket, index) of tickets">
          <tr class="solid">
            <td>#{{ ticket.ID }}</td>
            <td v-if="activeTab === 'complain'">{{ ticket.SUBJECT }}</td>

            <td class="status-tile">
              <div v-if="ticket.STATUS" :class="getStatusColor(ticket.STATUS)"></div>
              <span>{{ getTranslatedStatus(ticket.STATUS) }}</span>
            </td>
            <td>{{ formatToDateOnly(ticket.UPDATED_AT) }}</td>
            <td>{{ ticket.firstMessage ? ticket.firstMessage.MESSAGE.slice(0, 52) + '...' : '' }}</td>
            <!-- <td>{{ ticket.lastMessage.MESSAGE }}</td> -->

            <td class="btn-style">

              <span v-if="ticket.lastMessage && ticket.lastMessage.IS_READ == 0 && ticket.USER_ID != ticket.lastMessage.SENDER_ID"
                class="notify"> </span>
              <button @click="toggleRow(ticket, index)">
                <img src="../../assets/images/pharmacy/arrow-down.svg" alt="">
              </button>
            </td>
          </tr>
          <tr v-if="isRowOpen(index)">
            <td colspan="8">
              <div class="chat-section" :ref="'chat_' + ticket.ID" @scroll="onChatScroll(ticket)">
                <template v-if="currentTicket.STATUS === 'in_progress'">
                  <div class="chat-header">
                    <img
                      :src="myUser.photo ? getPharmacyImageUrl(myUser.photo.path) : require('../../assets/images/other-images/blank-profile.webp')"
                      alt="">
                    <div class="message-with-attachment">
                      <div class="top-section">
                        <div class="left-section">
                          <input type="text" :placeholder="$t('writeYourMsgHere')" v-model="message"
                            @keyup.enter="handleSendMessage">
                        </div>
                        <div class="right-section">
                          <label for="file">
                            <input type="file" style="display: none" id="file" @change="handleUploadFile($event)"
                              accept="image/*,application/pdf">
                            <img class="cp" src="../../assets/images/pharmacy/ticket/attach_file.svg" alt="">
                          </label>
                          <button @click="handleSendMessage">{{ $t('send') }}</button>
                        </div>
                      </div>
                      <div class="bottom-section" v-if="files.length">
                        <div class="files-wrapper">
                          <div class="particular-file" v-for="(file, index) of files">
                            <img class="delete" src="../../assets/images/pharmacy/delete.svg"
                              @click="handleDeleteFile(index)">
                            <!-- <img class="file" :src="file.url" alt=""> -->
                            <img class="file"
                              :src="file.isPdf ? require('../../assets/images/pharmacy/pdf-placeholder.png') : file.url"
                              alt="">
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </template>

                <div class="message-section border-top" v-for="message of messages">
                  <div class="left">
                    <img class="support-profile-image"
                      :src="currentTicket.USER && currentTicket.USER.photo ? getPharmacyImageUrl(currentTicket.USER.photo.path) : require('../../assets/images/other-images/blank-profile.webp')"
                      alt="">
                    <div class="name-message">
                      <span v-if="message.SENDER_ID == 0">{{ $t('systemGenrated') }}</span>
                      <span v-else>{{ isMyMessage(message.SENDER_ID) ? myUser.first_name + ' ' + myUser.family_name :
                        $t('admin')
                        }}</span>
                      <p v-if="message.MESSAGE">{{ message.MESSAGE }}</p>
                      <div class="files-wrapper" v-if="message.TICKET_MESSAGE_ATTACHMENTS.length">
                        <a :href="getPharmacyImageUrl(file.FILE_PATH)" target="_blank"
                          v-for="file of message.TICKET_MESSAGE_ATTACHMENTS">
                          <img class="image"
                            :src="(file.isPdf || isPdfFile(file.FILE_PATH)) ? require('../../assets/images/pharmacy/pdf-placeholder.png') : getPharmacyImageUrl(file.FILE_PATH)"
                            alt="">
                        </a>
                      </div>
                    </div>

                  </div>
                  <div class="right">
                    <div class="created-at">{{ formatDateTime(message.CREATED_AT, false) }}</div>
                  </div>
                </div>
                <div class="loader-section" v-if="isLoading && !getLoading">
                  <span class="loader"></span>
                </div>
              </div>
            </td>
          </tr>
        </template>
      </table>
      <b-pagination v-model="currentPage" :total-rows="totalRows" :per-page="getPerPageSelection"
        class="my-0 justify-content-end" v-if="getPerPageSelection" @change="onPageChange"></b-pagination>
    </div>
    <template v-if="showCreateDialog">
      <CreateTicket :type="activeTab" @onClose="handleCloseTicketDialog($event)" />
    </template>
  </div>
</template>

<script>
import { EPharmacyService } from '../../services/e-pharmacy.service';
import CreateTicket from './create-ticket.vue';
import { userService } from '../../services';
import { mapActions } from 'vuex';
import { CUSTOM_EVENTS, SUPPORT_TYPES } from '../../constants/epharmacy';

export default {
  components: { CreateTicket },
  data() {
    return {
      complainUnreadCount: 0,
      orderUnreadCount: 0,
      activeTab: SUPPORT_TYPES.COMPLAIN,
      initialLoading: true,
      expandedRows: [],
      searchQuery: "",
      totalRows: 1,
      getPerPageSelection: 10,
      myUser: {},
      currentPage: 1,
      isLoading: false,
      currentMsgsPage: 1,
      totalMsgsPages: 1,
      currentTicket: {},
      messages: [],
      showCreateDialog: false,
      tableFields: [
        { key: "id", label: "ticketID" },

        { key: "subject", label: "subject" },
        { key: "name", label: "name" },
        { key: "email", label: "email" },
        { key: "status", label: "status" },
        { key: "lastupdate", label: "lastUpdate" },
        { key: "created", label: "createdDate" },
        { key: "actions", label: "actions" },
      ],
      status: '',
      files: [],
      ticketId: null,
      message: '',
      searchTimeout: null,
      statusOptions: [
        { title: 'all', value: '' },
        { title: 'onHold', value: 'on_hold' },
        { title: 'pending', value: 'pending' },
        { title: 'progress', value: 'in_Progress' },
        { title: 'completed', value: 'completed' },
      ],
      messageTimeInterval: null,
      tickets: [],
      tabs: [
        { title: 'supportComplaints', value: SUPPORT_TYPES.COMPLAIN },
        { title: 'pharmacyChatSupport', value: SUPPORT_TYPES.ORDER },
      ],
      messageListener: null
    }
  },
  methods: {


    getTabUnreadCount(tabType) {
      if (tabType === SUPPORT_TYPES.COMPLAIN) {
        return this.complainUnreadCount;
      } else if (tabType === SUPPORT_TYPES.ORDER) {
        return this.orderUnreadCount;
      }
      return 0;
    },
    setActive(tab) {
      if (this.activeTab !== tab) {
        this.activeTab = tab;
        this.resetPagination();
        this.getSupportTickets(1, true);
      }

    },
    formatString(str) {
      return str
        .split('_')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    },

    handleSearch() {
      this.resetPagination();
      this.getSupportTickets(1, true);
    },

    getTranslatedStatus(status) {
      if (!status) return '';
      return this.$t(status.toLowerCase());
    },
    getStatusColor(status) {
      if (!status) return '';
      const s = status.toLowerCase();
      if (s === 'on_hold') return 'orange';
      if (s === 'completed') return 'green';
      if (s === 'pending') return 'yellow';
      if (s === 'in_progress') return 'red';
      return '';
    },
    onPerPageChange(event) {
      this.getPerPageSelection = event.target.value;
      this.getSupportTickets();
    },
    onChangeStatus(status) {
      this.status = status;
      this.getSupportTickets();
    },
    onPageChange(currentPage) {
      this.resetPagination(false);
      this.getSupportTickets(currentPage, true);
    },
    handleDelete(id) {
      const title = this.$t('deleteTicketConfirmation')
      this.confirmModal(title, this.$t('yes'), this.$t('no')).then((confirm) => {
        if (confirm.value) {
          EPharmacyService.deleteSupportTicket(id).then((resp) => {
            const { status = false } = resp.data;
            if (status) {
              this.successToast(this.$t('ticketDeletedSuccessfully'));
              this.resetPagination();
              this.getSupportTickets(this.currentPage);
            }
          })
        }
      })
    },
    getMessageTime(dateString) {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMinutes = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);

      const isToday = now.toDateString() === date.toDateString();
      const yesterday = new Date();
      yesterday.setDate(now.getDate() - 1);
      const isYesterday = yesterday.toDateString() === date.toDateString();

      if (diffMinutes < 1) {
        return 'Just now';
      }

      if (diffMinutes < 60) {
        return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
      }

      if (diffHours < 24 && isToday) {
        return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      }

      const timeOptions = { hour: 'numeric', minute: 'numeric', hour12: true };

      if (isYesterday) {
        return `Yesterday at ${date.toLocaleTimeString(undefined, timeOptions)}`;
      }

      const dateOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
      const formattedDate = date.toLocaleDateString(undefined, dateOptions);
      const formattedTime = date.toLocaleTimeString(undefined, timeOptions);
      return `${formattedDate} at ${formattedTime}`;
    },
    resetPagination(resetCurrentPage = true) {
      if (resetCurrentPage) this.currentPage = 1;
      this.tickets = [];
      this.currentTicket = {};
      this.expandedRows = [];
      this.messages = [];
      this.currentMsgsPage = 1;
      this.totalMsgsPages = 1;
    },
    handleCloseTicketDialog(isSuccess) {
      if (isSuccess) {
        this.resetPagination();
        this.getSupportTickets(this.currentPage);
        this.getUnreadMessage();
      }
      this.showCreateDialog = false;
    },

    ...mapActions("pharmacy", ["setSupportUnreadCount"]),

    getSupportTickets(currentPage = 1, isInitial = false) {
      if (isInitial) this.initialLoading = true;
      this.currentPage = currentPage;
      let query = `?page=${this.currentPage}&perPage=${this.getPerPageSelection}&type=${this.activeTab}`;
      if (this.searchQuery) {
        query += `&search=${this.searchQuery}`;
      }
      EPharmacyService.getSupportTickets(query).then((resp) => {
        const { status = false } = resp.data;
        if (status) {
          const { items = [], total_records = 0, complainUnreadCount = 0, orderUnreadCount = 0 } = resp.data.data || {};
          this.tickets = items;
          this.totalRows = total_records;
          this.complainUnreadCount = complainUnreadCount;
          this.orderUnreadCount = orderUnreadCount;
          this.setSupportUnreadCount(complainUnreadCount + orderUnreadCount);
          if (this.ticketId && this.tickets.length) {
            this.toggleRow(this.tickets[0], 0);
            this.ticketId = null;
          }
        }
        if (isInitial) this.initialLoading = false;
      }).catch(() => {
        if (isInitial) this.initialLoading = false;
      });
    },

    toggleRow(ticket, index) {
      if (this.isRowOpen(index)) {
        this.expandedRows.splice(this.expandedRows.indexOf(index), 1);
      } else {
        this.currentTicket = ticket;
        this.messages = [];
        this.expandedRows = [];
        this.expandedRows.push(index);
        this.currentMsgsPage = 1;
        this.getTicketMessages(this.currentMsgsPage);
        userService.markAsRead(ticket.ID).then((resp) => {
          if (resp.data && resp.data.status) {
            this.triggerMarkAsReadListener(true);
            ticket.lastMessage.IS_READ = 1;
            setTimeout(() => {
              this.$root.$refs.header && this.$root.$refs.header.fetchSupportUnreadCount();
            }, 1500);
            this.getUnreadMessage();
          }

        });
      }
      clearInterval(this.messageTimeInterval);
    },
    getUnreadMessage() {
      userService.getUnreadMessage().then((resp) => {
        const { status = false } = resp.data;
        if (status) {
          const { complainUnreadCount = 0, orderUnreadCount = 0 } = resp.data.data;
          this.complainUnreadCount = complainUnreadCount;
          this.orderUnreadCount = orderUnreadCount;
          this.setSupportUnreadCount(complainUnreadCount + orderUnreadCount);
        }
      })
    },


    handleOpenCreateDialog() {
      this.showCreateDialog = true;
    },
    handleSendMessage() {
      if (this.message.trim() || this.files.length) {
        const body = new FormData();
        this.files.forEach((file) => {
          body.append('FILES', file.file);
        })
        body.append('MESSAGE', this.message.trim());
        this.messages.unshift({
          MESSAGE: this.message.trim(),
          TICKET_MESSAGE_ATTACHMENTS: this.files.map(i => ({ ...i, FILE_PATH: i.url })),
          SENDER_ID: this.myUser.id,
          CREATED_AT: new Date().toISOString(),
          MESSAGE_TIME: 'Just Now'
        })
        this.message = '';
        this.files = []
        EPharmacyService.sendTicketMessage(this.currentTicket.ID, body).then((resp) => {
          const { status = false } = resp.data || {};
          if (status) {
            this.currentTicket.STATUS = resp.data.data.TICKET.STATUS;
            const index = this.tickets.findIndex(i => i.ID === this.currentTicket.ID);
            this.tickets[index] = this.currentTicket;
          } else {
            this.messages.shift();
            this.warningToast(this.$t('messageCouldntBeSentTryAgain'));
          }
        }).catch(() => {
          this.messages.shift();
        })
      }
    },
    isMyMessage(userId) {
      return userId === this.myUser.id;
    },
    onChatScroll() {
      const container = this.$refs['chat_' + this.currentTicket.ID][0];
      const scrollBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
      if (scrollBottom <= 1 && this.currentMsgsPage < this.totalMsgsPages && !this.isLoading) {
        this.currentMsgsPage++;
        this.getTicketMessages(this.currentMsgsPage);
      }
    },
    getTicketMessages(page) {
      this.isLoading = true;
      const query = `?page=${page}&perPage=${30}`;
      EPharmacyService.getSupportTicketMessages(this.currentTicket.ID, query).then((resp) => {
        this.isLoading = false;
        const { status = false } = resp.data;
        if (status) {
          const { items, totalPages } = resp.data.data;
          if (page === 1) {
            this.messages = items.reverse();
          } else {
            this.messages = [...items.reverse(), ...this.messages];
          }
          this.setMessageTimeUpdater();
          this.updateMessageTime();
          this.totalMsgsPages = totalPages;
        }
      }).catch(() => {
        this.isLoading = false;
      })
    },
    setMessageTimeUpdater() {
      if (this.messageTimeInterval) clearInterval(this.messageTimeInterval);
      this.messageTimeInterval = setInterval(() => {
        this.updateMessageTime();
      }, 60000);
    },
    updateMessageTime() {
      this.messages = this.messages.map(m => ({ ...m, MESSAGE_TIME: this.getMessageTime(m.CREATED_AT) }));
    },
    isPdfFile(fileUrl) {
      if (!fileUrl) return false;
      const extension = fileUrl.split('.').pop().toLowerCase();
      return extension === 'pdf';
    },
    handleUploadFile(event) {
      const file = event.target.files[0];
      if (file.type.startsWith('image') || file.type.includes('/pdf')) {
        this.files = [{ url: URL.createObjectURL(file), file, isPdf: file.type.includes('/pdf') }];
      } else {
        this.warningToast(this.$t('fileMustBeImageOrPdf'));
      }
    },
    handleCloseTicketDialog(isSuccess) {
      if (isSuccess) {
        this.resetPagination();
        this.getSupportTickets(this.currentPage);
      }
      this.showCreateDialog = false;
    },
    handleDeleteFile(index) {
      this.files.splice(index, 1);
    },
    isRowOpen(index) {
      return this.expandedRows.includes(index);
    },
    async handleChangeTicketStatus(status) {
      const title = this.$t('ticketStatusChange', { status: status.replaceAll('_', ' ').toUpperCase() })
      const confirm = await this.confirmModal(title, this.$t('yes'), this.$t('no'));
      if (confirm.value) {
        EPharmacyService.changeTicketStatus(this.currentTicket.ID, { STATUS: status }).then((resp) => {
          const { status = false } = resp.data;
          if (status) {
            this.successToast(this.$t('ticketStatusChanged'));
            const index = this.items.findIndex(i => i.ID === this.currentTicket.ID);
            this.currentTicket.STATUS = status;
            this.items[index] = this.currentTicket;
            this.items = [...this.items];
          }
        })
      }
    },
    listenForegroundMessages() {
      this.messageListener = ({ detail: payload }) => {
        const { notification = {} } = payload || {};
        const { body = '' } = notification;
        console.log(body, 'notification body');
        console.log(notification, 'notification itself')
        if (Notification.permission === 'granted') {
          if (Object.keys(notification || {}).length) {
          }
        }
      }
      window.addEventListener(CUSTOM_EVENTS.FOREGROUND_MESSAGE, this.messageListener);
    },
    unsubscribeMessageListener() {
      if (this.messageListener) {
        window.removeEventListener(CUSTOM_EVENTS.FOREGROUND_MESSAGE, this.messageListener);
      }
    },
    isActiveTab(tab) {
      return this.activeTab === tab;

    }
  },

  mounted() {
    const query = this.$route.query;
    this.ticketId = query.ticket_id;
    if (this.ticketId) {
      this.searchQuery = this.ticketId;
    }

    // Check if returning from map screen to open create ticket modal
    // Set activeTab BEFORE calling getSupportTickets
    if (query.returnToCreateTicket === 'true') {
      const ticketType = query.ticketType || SUPPORT_TYPES.ORDER;
      this.activeTab = ticketType;
    }

    this.getSupportTickets(1, true);
    this.listenForegroundMessages();
    this.myUser = userService.currentUser();

    // Open dialog after setting tab and fetching tickets
    if (query.returnToCreateTicket === 'true') {
      this.handleOpenCreateDialog();
      // Clean up query parameters
      this.$router.replace({ query: {} });
    }
    // this.pollingInterval = setInterval(() => {
    //   this.getSupportTickets(this.currentPage, false);
    // }, 15000);
  },
  watch: {
    '$route'(to, from) {
      // Check if returning from map screen to open create ticket modal
      if (from && from.name === 'Select Location Map' && to.query.returnToCreateTicket === 'true') {
        const ticketType = to.query.ticketType || SUPPORT_TYPES.ORDER;
        this.activeTab = ticketType;
        // Fetch tickets for the correct tab
        this.getSupportTickets(1, true);
        this.handleOpenCreateDialog();
        // Clean up query parameters
        this.$router.replace({ query: {} });
      }
    }
  },
  beforeDestroy() {
    if (this.pollingInterval) clearInterval(this.pollingInterval);
    this.unsubscribeMessageListener();
  },
  computed: {

    capitalizedText() {
      return this.formatString(this.inputText)
    }
  },
};


</script>
<style scoped lang="scss">
.ticket-listing {
  padding: 2rem;

  // THIS  IS SEARCH BAR SECOTION 
  .filters-container {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 2em;

    &-upper {
      width: 100%;
      display: flex;
      gap: 1em;
      align-items: center;

      .search-box1 {
        width: 100%;
        display: flex;
        gap: 10px;
        padding-bottom: 1rem;

        .search-input {
          width: 100%;
          height: 55px;

          input {
            color: #6C757D;
            font-weight: 600;
            padding-left: 2em;
            font-size: 12px;
          }
        }

        .search-icon {
          width: 55px;
          height: 55px;
          background: #1E445C;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          cursor: pointer;
        }
      }

      .download-button {
        button {
          width: 168px;
          height: 55px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: .5em;
          font-size: 12px;
          font-weight: 500;
          color: white;
          border-radius: 200px;
          background: #6AB654;
          border: none;
          outline: none;
        }
      }

    }
  }


  .loader-section1 {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    width: 100%;
    display: flex;
    justify-content: center;
    padding-top: 1em;

    .loader {
      width: 40px;
      height: 40px;
      border: 5px solid #6AB654;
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

  .loader-section {
    width: 100%;
    display: flex;
    justify-content: center;
    padding-top: 1em;

    .loader {
      width: 40px;
      height: 40px;
      border: 5px solid #6AB654;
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

  .button-section {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1em;

    // .left-buttons {
    //   display: flex;
    //   gap: .5em;

    //   .buttons {
    //     width: 210px;
    //     height: 46px;
    //     font-size: 16px;
    //     font-weight: 400;
    //     color: white;
    //     border-radius: 37px;
    //     background: #E8E8E8;
    //     color: black;

    //     border: none;
    //     outline: none;

    //     &.green-btn {
    //       background: #6AB654;
    //       color: white;

    //     }
    //   }

    // }

    .left-buttons {
      display: flex;
      gap: 0.5em;

      .button-wrapper {
        position: relative;

        .buttons {
          width: 210px;
          height: 46px;
          font-size: 16px;
          font-weight: 400;
          color: black;
          border-radius: 37px;
          background: #E8E8E8;
          border: none;
          outline: none;
          transition: all 0.3s ease;
          cursor: pointer;

          &.green-btn {
            background: #6AB654;
            color: white;
          }

          &:hover {
            transform: translateY(-2px);
          }
        }

        .notify {
          position: absolute;
          top: -8px;
          right: 10px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: center;
          color: white;
          font-size: 10px;
          font-weight: 600;
          background-color: #DB2D2D;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          z-index: 10;
        }
      }
    }


    .menu-icon {
      position: relative;

      .notify {
        position: absolute;
        top: -7px;
        right: 0px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: start;
        color: white;
        font-size: 9px;
        font-weight: 400;
        background-color: red;

      }

      // span {
      //   position: absolute;
      //   top: 0px;
      //   left: 0px;
      //   width: 16px;
      //   height: 16px;
      //   background: green;
      //   border-radius: 50%;
      //   display: flex;
      //   justify-content: center;
      //   align-items: start;
      //   color: white;
      //   font-size: 8px;
      //   font-weight: 400;
      // }
    }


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

      // status tile for the table
      .btn-style {
        display: flex;
        align-items: center;

        .notify {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: red;

        }
      }

      .status-tile {
        display: flex;
        gap: 10px;
        align-items: center;

        span {
          margin-bottom: 6px;
        }

        .orange {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: #FF6B02;
        }

        .green {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: green;
        }

        .yellow {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: yellow;
        }

        .red {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: red;
        }
      }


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
        // border-top-left-radius: 10px;
        border-start-start-radius: 12px;
      }

      th:last-child {
        // border-top-right-radius: 10px;
        border-start-end-radius: 12px;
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
      max-height: 700px;
      overflow-y: auto;
      background-color: #EFF4FF;
      padding: 1rem 1em 1em 2em;
      border-radius: 5px;

      .chat-header {
        display: flex;
        align-items: center;
        gap: 1em;

        img {
          width: 55px;
          height: 55px;
          border-radius: 50%;
        }

        .message-with-attachment {
          width: 100%;
          display: flex;
          flex-direction: column;
          width: 100%;
          gap: 0.5em;
          background-color: #E2E8F0;
          border-radius: 8px;
          padding: .8em;

          .top-section {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: .5em;

            .right-section img {
              cursor: pointer;
            }
          }

          .bottom-section {
            width: 100%;

            .files-wrapper {
              width: 100%;
              display: flex;
              gap: .5em;

              .particular-file {
                width: 100px;
                height: 100px;
                position: relative;

                img.file {
                  width: 100%;
                  height: 100%;
                  border-radius: 8px;
                }

                img.delete {
                  position: absolute;
                  top: -.2em;
                  right: -.2em;
                  width: 18px;
                  height: 18px;
                  cursor: pointer;
                }
              }
            }
          }

          .right-section {
            display: flex;
            align-items: center;
            gap: 0.4em;

            img {
              width: 24px;
              height: 24px;
            }

            button {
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

          .left-section {
            width: 100%;
            height: 100%;

            input {
              width: 100%;
              height: 100%;
              outline: none;
              border: none;
              background: transparent;
            }
          }

        }

      }

      .status {
        display: flex;
        align-items: center;
        justify-content: end;
        padding: 1em;

        .buttons {
          display: flex;
          align-items: center;
          gap: .5em;

          .onhold {
            width: 102px;
            height: 35px;
            font-size: 18px;
            font-weight: 400;
            color: white;
            border-radius: 9px;
            background: #FF6B02;
            border: none;
            outline: none;
            border-radius: 27px;
          }

          .completed {
            width: 115px;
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

      .message-section {
        display: flex;
        align-items: start;
        justify-content: space-between;
        padding: 2rem 2rem 1em 1rem;

        .left {
          display: flex;
          gap: 1em;

          img.support-profile-image {
            width: 45px;
            height: 45px;
            border-radius: 50%;
          }

          .image {
            width: 200px;
            height: 300px;
          }

          .name-messsage {
            display: flex;

            span {
              color: #000000;
              font-size: 14px;
              font-weight: 400;
            }

            p {
              color: #1E445C;
              font-size: 15px;
              font-weight: 400;
            }

            .files-wrapper {
              width: 100%;
              display: flex;
              gap: .5em;
              flex-wrap: wrap;
            }

          }

        }

        .right {
          .created-at {
            min-width: 75px;
          }
        }

        .name-message {
          .files-wrapper {
            width: 100%;
            display: flex;
            gap: .5em;
            flex-wrap: wrap;
            padding-top: 0.5em;
            padding-bottom: 0.5em;
          }
        }

        .right {
          color: #808D9E;
          font-size: 14px;
          font-weight: 400;
        }
      }

      .border-top {
        border-top: 1px solid #000000;
      }




    }
  }

}
</style>