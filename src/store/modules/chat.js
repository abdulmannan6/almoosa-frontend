import Vue from "vue";
import users from "../../data/chat";

export default {
  namespaced: true,
  state: {
    selectedmessageTeam: null,
    selectedmessageTeamRoom: null,
    selectedPatient: null,
    selectedPatientRoom: null,

    // // Added chat-related state
    // all: users.data,
    // users: users.data,
    // serchUser: users.data,
    // chats: users.chat,
    // activeuser: 1,
  },

  getters: {
    getSelectedmessageTeam: (state) => state.selectedmessageTeam,
    getSelectedmessageTeamRoom: (state) => state.selectedmessageTeamRoom,
    getSelectedPatient: (state) => state.selectedPatient,
    getSelectedPatientRoom: (state) => state.selectedPatientRoom,

    // // Added chat-related getter
    // currentChat: (state) => {
    //   const chats = state.chats.find((chat) => chat.id === state.activeuser);
    //   const user = state.users.find((user) => user.id === state.activeuser);
    //   return { ...user, chat: chats };
    // },
  },

  mutations: {
    SET_SELECTED_MESSAGE_TEAM(state, selectedmessageTeam) {
      Vue.set(state, "selectedmessageTeam", selectedmessageTeam);
    },
    SET_SELECTED_MESSAGE_TEAM_ROOM(state, selectedmessageTeamRoom) {
      Vue.set(state, "selectedmessageTeamRoom", selectedmessageTeamRoom);
    },
    SET_SELECTED_PATIENT(state, selectedPatient) {
      Vue.set(state, "selectedPatient", selectedPatient);
    },
    SET_SELECTED_PATIENT_ROOM(state, selectedPatientRoom) {
      Vue.set(state, "selectedPatientRoom", selectedPatientRoom);
    },

    // // Chat-related mutations
    // addChat(state, payload) {
    //   const now = new Date().toLocaleString("en-US", {
    //     hour: "numeric",
    //     minute: "numeric",
    //     hour12: true,
    //   });

    //   const chat = state.chats.find((chat) => chat.id === state.activeuser);
    //   if (chat) {
    //     chat.messages.push({
    //       sender: 0,
    //       time: now.toLowerCase(),
    //       text: payload.text || "",
    //       file: payload.file || null, // support file object
    //     });
    //   }
    // },

    // addChatResponce(state) {
    //   const now = new Date().toLocaleString("en-US", {
    //     hour: "numeric",
    //     minute: "numeric",
    //     hour12: true,
    //   });

    //   const chat = state.chats.find((chat) => chat.id === state.activeuser);
    //   if (chat) {
    //     chat.messages.push({
    //       sender: state.activeuser,
    //       time: now.toLowerCase(),
    //       text: "I will text you later....",
    //       file: null,
    //     });
    //   }
    // },

    // setActiveuser(state, payload) {
    //   state.activeuser = payload;
    //   const chat = state.chats.find((chat) => chat.id === payload);
    //   if (!chat) {
    //     const user = state.users.find((user) => user.id === payload);
    //     if (user) {
    //       user.active = "active";
    //     }
    //     state.chats.push({
    //       id: payload,
    //       users: [0, payload],
    //       lastMessageTime: "Last seen yesterday 14:14",
    //       messages: [],
    //     });
    //   }
    // },

    // setSerchUsers(state, payload) {
    //   state.serchUser = state.all.filter(
    //     (user) =>
    //       user.name.toLowerCase().includes(payload.toLowerCase()) &&
    //       user.id !== 0
    //   );
    // },
  },

  actions: {
    setSelectedMessageTeam({ commit }, data) {
      commit("SET_SELECTED_MESSAGE_TEAM", data);
    },
    setSelectedMessageTeamRoom({ commit }, data) {
      commit("SET_SELECTED_MESSAGE_TEAM_ROOM", data);
    },
    setSelectedPatient({ commit }, data) {
      commit("SET_SELECTED_PATIENT", data);
    },
    setSelectedPatientRoom({ commit }, data) {
      commit("SET_SELECTED_PATIENT_ROOM", data);
    },

    // // Chat-related actions
    // addChat({ commit }, payload) {
    //   commit("addChat", payload);

    //   // Auto reply for demo
    //   setTimeout(() => {
    //     commit("addChatResponce");
    //   }, 3000);
    // },
    // setActiveuser({ commit }, payload) {
    //   commit("setActiveuser", payload);
    // },

    // searchUser({ commit }, payload) {
    //   commit("setSerchUsers", payload);
    // },

    // setSerchUsers({ commit }, payload) {
    //   commit("setSerchUsers", payload);
    // },
  },
};
