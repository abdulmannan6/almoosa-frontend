<template>
  <div>
    <div class="container-fluid">
      <div class="container-fluid pt-3 pb-3">
        <back-navigation :title="$t('messageCareTeam.chatRoom')" :backLink="backLinkPage" />
      </div>
      <div class="row">
        <div class="col call-chat-body">
          <div class="card">
            <div class="card-body p-0">
              <div class="row chat-box">
                <div class="col pr-0 chat-right-aside">
                  <div class="chat">
                    <div class="chat-header clearfix">
                      <template v-if="!isDoctor">
                        <img class="rounded-circle"
                          :src="getSelectedmessageTeam ? getImageUrl(getSelectedmessageTeam.doctor.photo) : ''"
                          alt="doctor-image" />
                      </template>

                      <template v-if="isDoctor">
                        <img class="rounded-circle"
                          :src="getSelectedPatient ? getImageUrl(getSelectedPatient.patient.photo) : ''"
                          alt="patient-image" />
                      </template>

                      <div class="about">
                        <div class="name">
                          <template v-if="!isDoctor">
                            {{
                              getSelectedmessageTeam
                                ? getSelectedmessageTeam[
                                getLocaleKey("doctor_name", "")
                                ]
                                : "N/A"
                            }}
                          </template>
                          <template v-else>
                            {{
                              getSelectedPatient
                                ? getFullName(getSelectedPatient.patient)
                                : "N/A"
                            }}
                          </template>
                        </div>
                        <div class="status digits">
                          <template v-if="!isDoctor">
                            {{
                              getSelectedmessageTeam
                                ? translateNumber(
                                  getSelectedmessageTeam.doctor_id || "N/A"
                                )
                                : "N/A"
                            }}
                          </template>
                          <template v-else>
                            {{
                              getSelectedPatient
                                ? translateNumber(
                                  getSelectedPatient.mrn_number || "N/A"
                                )
                                : "N/A"
                            }}
                          </template>
                        </div>
                      </div>
                      <ul class="list-inline float-left float-sm-right chat-menu-icons">
                        <template v-if="isDoctor && !is_close">
                          <button @click="closeThread()" class="btn btn-secondary mr-3" type="button">
                            {{ $t("messageCareTeam.closeThread") }}
                          </button>
                        </template>
                        <template v-if="isDoctor && is_close">
                          <button @click="reopenThread()" class="btn btn-secondary mr-3" type="button">
                            {{ $t("reopenThread") }}
                          </button>
                        </template>

                        <div class="search header-search" v-if="isSearchOpen">
                          <form class="theme-form chat-search">
                            <div class="form-group position-relative m-0">
                              <input v-model="search" v-on:keyup="searchChat" class="form-control" type="text"
                                :placeholder="$t('messageCareTeam.search')" />
                              <i class="fa fa-times" @click="clearSearch"></i>
                            </div>
                          </form>
                        </div>
                      </ul>
                    </div>
                    <div class="urgent-text d-flex justify-content-center align-items-center mb-2 mt-2 text-danger">
                      <label>
                        {{ $t("messageCareTeam.urgentText") }}
                      </label>
                    </div>
                    <div class="chat-history chat-msg-box custom-scrollbar" ref="chatContainer">
                      <ul>
                        <li v-for="(chat, index) in messages" :key="index" :class="{ clearfix: chat.sender == 0 }">
                          <div class="message" :class="{
                            'other-message pull-right': chat.sender == 0,
                            'my-message': chat.sender != 0,
                          }">
                            <div v-if="chat.text">
                              {{ chat.text }}
                            </div>

                            <div v-if="
                              chat.file &&
                              chat.file.type &&
                              chat.file.type.startsWith('image/')
                            " style="margin-top: 5px">
                              <img :src="getImgUrl(chat.file.url)" @click="
                                showImagePreview(getImgUrl(chat.file.url))
                                " class="chat-img-preview mb-2" alt="image" style="
                                  max-width: 300px;
                                  border-radius: 10px;
                                  cursor: pointer;
                                " />
                            </div>

                            <div v-else-if="
                              chat.file &&
                              chat.file.type &&
                              chat.file.type.includes('pdf')
                            " class="chat-file-link" style="margin-top: 10px">
                              <a href="#" @click.prevent="openPdf(chat.file.url)" style="
                                  text-decoration: none;
                                  color: #007bff;
                                  font-weight: bold;
                                ">
                                📄 {{ chat.file.name }}
                              </a>
                            </div>
                            <div class="message-data" :class="{ 'text-right': chat.sender == 0 }" v-if="chat.time">
                              <span class="message-data-time">{{
                                translateNumber(chat.time)
                              }}</span>
                            </div>
                          </div>
                        </li>

                        <div>
                          <div class="image-not-found">
                            <div class="d-block start-conversion">
                              <!-- <img src="../../assets/images/start-conversion.jpg" class="img-fluid"> -->
                              <h5></h5>
                            </div>
                          </div>
                        </div>
                      </ul>
                    </div>
                    <template>
                      <div class="chat-message clearfix">
                        <div class="row">
                          <div v-if="is_close"
                            class="message-container w-100 d-flex justify-content-center align-items-center text-secondary">
                            <h5>
                              {{ $t("messageCareTeam.closeMessage") }}
                            </h5>
                          </div>
                          <div v-if="!is_close" class="col-xl-12 d-flex align-items-center">
                            <div class="smiley-box bg-primary">
                              <div class="picker icon-wrapper">
                                <label for="fileInput">
                                  <i class="icon-clip" style="cursor: pointer"></i>
                                </label>
                                <input :disabled="is_close" type="file" ref="fileInput" id="fileInput"
                                  accept=".jpg,.jpeg,.png,.pdf" style="display: none" @change="handleFileUpload" />
                              </div>
                            </div>

                            <div class="input-group text-box">
                              <input :disabled="is_close" class="form-control input-txt-bx" id="message-to-send"
                                v-model="text" v-on:keyup.enter="addChat()" type="text" name="message-to-send"
                                :placeholder="$t('messageCareTeam.typeMessage')" />
                              <div class="input-group-append">
                                <button @click="addChat()" class="btn btn-primary" type="button" :disabled="is_close">
                                  {{ $t("messageCareTeam.send") }}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions, mapState } from "vuex";
import { appointmentService, userService } from "../../services";
import { get } from "core-js/core/dict";

export default {
  name: "Chat",
  components: {},
  data() {
    return {
      text: "",
      search: "",
      isSearchOpen: false,
      attachedFile: null,
      attachedFilePreviewUrl: null,
      room_id: null,
      messages: [],
      roomData: null,
      thread_id: null,
      is_close: false,
      close_message: "",
      patient_id: null,
      doctor_id: null,
    };
  },
  computed: {
    backLinkPage() {
      const pageName = localStorage.getItem("PageName");
      if (this.isDoctor) {
        if (pageName === "InPatients") {
          return "InPatients";
        }
        return "Discharge Patients";
      } else {
        return "Message Care Team";
      }
    },
    ...mapGetters("user", ["getUserInfo"]),
    ...mapGetters("chat", [
      "getSelectedmessageTeam",
      "getSelectedmessageTeamRoom",
      "getSelectedPatient",
      "getSelectedPatientRoom",
    ]),

    ...mapState({
      serchUser: (state) => state.chat.serchUser,
    }),
  },
  beforeMount() { },
  mounted() {
    if (!this.isDoctor) {
      if (!this.getSelectedmessageTeam) {
        this.navigateTo("Message Care Team");
        return;
      }
    } else {
      if (!this.getSelectedPatient) {
        console.warn("No selected patient found", this.backLinkPage);
        if (this.backLinkPage === "InPatients") {
          this.navigateTo("InPatients");
        } else {
          this.navigateTo("Discharge Patients");
        }
        return;
      }
    }
    const token = userService.getToken();
    if (this.$chatSocket.connected || this.$chatSocket.active)
      this.$chatSocket.disconnect();
    this.$chatSocket.auth = { token };
    this.$chatSocket.connect();
    this.initializeSocketEvents();

    const payload = {
      patient_id: !this.isDoctor
        ? parseInt(this.getUserInfo.mrn_number)
        : this.getSelectedPatient
          ? parseInt(this.getSelectedPatient.mrn_number)
          : null,
      doctor_id: this.isDoctor
        ? parseInt(this.getUserInfo.id)
        : this.getSelectedmessageTeam
          ? parseInt(this.getSelectedmessageTeam.doctor_id)
          : null,

      reference_type: "IN_PATIENT_VISIT",
      reference_id: !this.isDoctor
        ? this.getSelectedmessageTeam
          ? this.getSelectedmessageTeam.visit_no
          : null
        : this.getSelectedPatient
          ? this.getSelectedPatient.visit_no
          : null,
      consent_id: null,
    };
    this.$chatSocket.emit("join_room", payload);

    this.$chatSocket.off("thread_reopened");
    this.$chatSocket.off("thread_closed");

    this.$chatSocket.on("thread_reopened", (data) => {
      this.is_close = false;
      this.successToast(data.message);
    });

    this.$chatSocket.on("thread_closed", (data) => {
      this.is_close = true;
      this.close_message = data.message;
      this.successToast(data.message);
    });
  },
  watch: {
    messages() {
      this.scrollToBottom();
    },
  },
  methods: {
    ...mapActions("user", ["setLoading"]),
    // scrollToBottom() {
    //   this.$nextTick(() => {
    //     const container = this.$refs.chatContainer;
    //     if (container) {
    //       container.scrollTo({
    //         top: container.scrollHeight,
    //         behavior: "smooth"
    //       });
    //     }
    //   });
    // },
    scrollToBottom() {
      this.$nextTick(() => {
        const container = this.$refs.chatContainer;
        if (container) {
          container.scrollTop = container.scrollHeight;
        }
      });
    },
    initializeSocketEvents() {
      if (this.$chatSocket) {
        this.setLoading(true);



        this.$chatSocket.on("room_joined", (data) => {
          this.patient_id = data.thread  ? data.thread.patient.id : null;
          this.doctor_id = data.thread ? data.thread.doctor.id : null;
 
          this.is_close = data.is_closed;
          this.room_id = data.room_id;
          this.close_message = data.message;
          this.thread_id = data.thread ? data.thread.id : null;
          if (data.thread && data.thread.messages) {
            this.messages = data.thread.messages.map((msg) => ({
              // sender: msg.sender_id === this.getUserInfo.mrn_number ? 0 : 1,
              sender:
                msg.sender_id == this.getUserInfo.mrn_number ||
                  msg.sender_id == this.getUserInfo.id
                  ? 0
                  : 1,
              text: msg.message,
              time: this.formatTimestamp(msg.timestamp || msg.created_at),
              file: msg.attachment_path
                ? {
                  name: this.extractFilename(msg.attachment_path),
                  type: this.getFileType(msg.attachment_path),
                  url: msg.attachment_path,
                }
                : null,
            }));
          }
          this.$nextTick(() => {
            setTimeout(() => {
              this.scrollToBottom();
            }, 100);
          });
          setTimeout(() => {
            this.setLoading(false);
          }, 1000);
        });

        this.$chatSocket.on("new_message", (msg) => {
          this.messages.push({
            sender:
              msg.sender_id == this.patient_id ||
                msg.sender_id == this.doctor_id
                ? 0
                : 1,
            text: msg.message,
            time: this.formatTimestamp(msg.timestamp),
            file: msg.attachment_path
              ? {
                name: this.extractFilename(msg.attachment_path),
                type: this.getFileType(msg.attachment_path),
                url: msg.attachment_path,
              }
              : null,
          });
          console.log("New message received:", msg);
          this.$nextTick(() => {
            this.$refs.chatContainer.scrollTop =
              this.$refs.chatContainer.scrollHeight;
          });
        });

        this.$chatSocket.on("error", (data) => {
          console.error(data);
          if (data.code === 401) {
            this.$chatSocket.disconnect();
            this.setLoading(false);
            this.navigateTo("default");
            return;
          }
          this.failureToast(data.message);
          this.setLoading(false);
        });
      } else {
        console.error(" No socket instance found on this.$socket");
      }
    },
    reopenThread() {
      console.warn("Reopening thread...");
      const threadId = this.thread_id;
      if (!threadId) {
        console.warn("Thread ID is missing");
        return;
      }

      this.confirmIconModal(
        this.$t("reopenThread"),
        this.$t("reopenThreadWarning"),
        "m-info",
        this.$t("ok"),
        this.$t("cancel")
      ).then((result) => {
        if (result.value) {
          const payload = { thread_id: threadId };
          this.$chatSocket.emit("reopen_thread", payload);
        } else {
        }
      });
    },
    closeThread() {
      const threadId = this.thread_id;
      if (!threadId) {
        console.warn("Thread ID is missing");
        return;
      }

      this.confirmIconModal(
        this.$t("closeThread"),
        this.$t("closeThreadWarning"),
        "m-info",
        this.$t("ok"),
        this.$t("cancel")
      ).then((result) => {
        if (result.value) {
          const payload = { thread_id: threadId };
          this.$chatSocket.emit("close_thread", payload);
        } else {
        }
      });
    },

    openPdf(filePath) {
      const baseUrl = process.env.VUE_APP_SERVER || "http://localhost:8008";
      const fullUrl = `${baseUrl}/${filePath}`;
      window.open(fullUrl, "_blank");
    },

    showImagePreview(url) {
      if (url.startsWith("data:")) {
        const mime = url.match(/^data:(image\/[a-zA-Z]+);base64,/);
        if (!mime) {
          console.error("❌ Invalid base64 URL format.");
          return;
        }

        const byteString = atob(url.split(",")[1]);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }

        const blob = new Blob([ab], { type: mime[1] });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, "_blank");
      } else {
        window.open(url, "_blank");
      }
    },

    handleFileUpload(event) {
      const file = event.target.files[0];
      if (!file) {
        console.warn("⚠️ No file selected.");
        return;
      }

      const validTypes = ["image/jpeg", "image/png", "application/pdf"];
      if (!validTypes.includes(file.type)) {
        alert("❌ Only JPG, PNG, or PDF files are allowed.");
        console.error("Invalid file type:", file.type);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert("❌ File size must be under 5MB.");
        console.error("File too large:", file.size);
        return;
      }

      const formData = new FormData();
      formData.append("room_id", this.room_id);
      formData.append("sender_id", this.isDoctor ? this.doctor_id : this.patient_id);
      formData.append("file", file);
      formData.append("message", "");

      appointmentService
        .uploadAttachment(formData)
        .then((response) => {
          let fileUrl = response.data.url || null;

          const sendMessage = (finalUrl) => {
            const filePayload = {
              name: file.name,
              type: file.type,
              url: finalUrl,
            };
            console.log("Sending file message:", filePayload);

            // this.messages.push({
            //   // sender: msg.sender_id === this.getUserInfo.id ? 0 : 1,
            //   // sender: 0,
            //   text: "",
            //   time: this.formatTimestamp(new Date().toISOString()),
            //   file: filePayload,
            // });

            this.$nextTick(() => {
              setTimeout(() => {
                if (this.$refs.chatContainer) {
                  this.$refs.chatContainer.scrollTop =
                    this.$refs.chatContainer.scrollHeight;
                }
              }, 200);
            });

            this.$refs.fileInput.value = null;
          };

          if (
            !fileUrl ||
            file.type.startsWith("image/") ||
            file.type === "application/pdf"
          ) {
            const reader = new FileReader();
            reader.onload = (e) => {
              fileUrl = fileUrl || e.target.result;
              sendMessage(fileUrl);
            };
            reader.readAsDataURL(file);
          } else {
            sendMessage(fileUrl);
          }
        })
        .catch((error) => {
          console.error(
            "❌ Attachment upload failed:",
            error.response || error
          );
        });
    },

    getImgUrl(path) {
      if (!path) return "";

      if (
        typeof path === "string" &&
        (path.startsWith("blob:") || path.startsWith("data:"))
      ) {
        return path;
      }

      const baseUrl = process.env.VUE_APP_SERVER || "http://localhost:8008";
      return `${baseUrl}/${path}`;
    },

    formatTimestamp(ts) {
      const date = new Date(ts);
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    },

    extractFilename(path) {
      return path.split("/").pop();
    },

    getFileType(path) {
      const ext = path.split(".").pop().toLowerCase();
      if (["jpg", "jpeg", "png"].includes(ext)) return "image/" + ext;
      if (ext === "pdf") return "application/pdf";
      return "application/octet-stream";
    },

    addChat() {
      const trimmedMessage = this.text.trim();
      if (!trimmedMessage) return;

      const payload = {
        room_id: this.room_id,
        sender_id: this.isDoctor ? this.getUserInfo.id : this.getUserInfo.id,
        message: trimmedMessage,
      };
      let senderId = payload.sender_id;

      this.$chatSocket.emit("send_message", payload);
      // sender: msg.sender_id === this.getUserInfo.id ? 0 : 1,

      // this.messages.push({
      //   sender: (senderId === this.getUserInfo.mrn_number || senderId === this.getUserInfo.id) ? 0 : 1,
      //   // sender: senderId === this.getUserInfo.id || senderId === this.getUserInfo.mrn_number ? 0 : 1,
      //   // sender: payload.sender_id === this.getUserInfo.id ? 0 : 1,
      //   // sender: 0,
      //   text: trimmedMessage,
      //   time: this.formatTimestamp(new Date().toISOString()),
      //   file: null,
      // });

      this.text = "";

      this.$nextTick(() => {
        if (this.$refs.chatContainer) {
          setTimeout(() => {
            this.$refs.chatContainer.scrollTo({
              top: this.$refs.chatContainer.scrollHeight,
              behavior: "smooth",
            });
          }, 100);
        }
      });
    },

    searchChat() {
      if (this.search !== "")
        this.$store.dispatch("chat/setSerchUsers", this.search);
    },

    clearSearch() {
      this.search = "";
      this.isSearchOpen = false;
    },
  },

  beforeDestroy() {
    localStorage.removeItem("PageName");
    if (this.$chatSocket) {
      this.$chatSocket.off("room_joined");
      this.$chatSocket.off("new_message");
      this.$chatSocket.off("thread_reopened");
      this.$chatSocket.off("thread_closed");
      this.$chatSocket.off("error");
      this.$chatSocket.disconnect();
    } else {
      console.error("🚫 No socket instance found on this.$socket");
    }
  },
};
</script>

<style lang="scss" scoped>
.icon-wrapper {
  .icon-clip {
    color: #fff;
    font-size: 25px;
    cursor: pointer;
  }
}

.smiley-box {
  height: fit-content;

  .picker>label {
    margin: 0;
    padding: 3px 0px;
    cursor: pointer;
  }
}

.smiley-box:hover {
  background-color: #438c38 !important;
  border-color: #438c38 !important;
  cursor: pointer;
}

.search-wrapper:hover {
  color: #438c38 !important;
}

.header-search {
  margin-right: 0.5rem;
}

.chat-file-link a:hover {
  text-decoration: underline;
}

.chat-img-preview {
  max-width: 200px;
  border-radius: 10px;
  margin-top: 5px;
}

.chat-search {
  position: relative;
  width: 100%;

  input {
    width: 100%;
    padding-right: 30px;
  }

  i.fa.fa-times {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    cursor: pointer;
  }
}

.rtl {
  .chat-search {
    position: relative;
    width: 100%;

    input {
      width: 100%;
      padding: 0.375rem 0.75rem;
    }

    i.fa.fa-times {
      position: absolute;
      left: 10px;
      right: auto;
      top: 50%;
      transform: translateY(-50%);
      cursor: pointer;
    }
  }
}

.user-image {
  object-fit: cover;
}
</style>
