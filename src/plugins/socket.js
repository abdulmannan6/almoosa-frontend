import io from "socket.io-client";

const socket = io(process.env.VUE_APP_SERVER);
const chatSocket = io(`${process.env.VUE_APP_SERVER}chat`, {
  autoConnect: false,
});

export default {
  install(Vue) {
    Vue.prototype.$socket = socket;
    Vue.prototype.$chatSocket = chatSocket;
  },
};
