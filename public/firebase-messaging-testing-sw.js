importScripts('https://www.gstatic.com/firebasejs/8.2.7/firebase-app.js')
importScripts('https://www.gstatic.com/firebasejs/8.2.7/firebase-messaging.js')

var firebaseConfig = {
  apiKey: "AIzaSyAky6lbF6BoF5aIldaFT7Z1ESmjv0YfIe8",
  authDomain: "testproject-9f1d2.firebaseapp.com",
  projectId: "testproject-9f1d2",
  storageBucket: "testproject-9f1d2.appspot.com",
  messagingSenderId: "729394449872",
  appId: "1:729394449872:web:2041a87a7a3243676b7dd5",
  measurementId: "G-Y7NMJKBRKE"
};

const app = firebase.initializeApp(firebaseConfig)
const messaging = firebase.messaging();

console.log('serviceworkerinitialized');

messaging.onBackgroundMessage((payload) => {
  console.log('Background Notification ', payload);

  self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
    clients.forEach((client) => {
      client.postMessage({
        type: 'NOTIFICATION_RECEIVED',
        payload
      });
    });
  });

  if (!Object.keys(payload.notification || {}).length) {
    const notificationTitle = payload.data.title || 'Notification';
    const notificationOptions = {
      body: payload.data.body || '',
      icon: payload.data.image,
      data: {
        metadata: payload.data.metadata || '{}',
      }
    };
    self.registration.showNotification(notificationTitle, notificationOptions);
  } else {
    const notificationOptions = {
      body: payload.notification.body || '',
      icon: payload.notification.image
    };
    self.registration.showNotification(payload.notification.title, notificationOptions);
  }


  // Customize notification here
  // const notificationTitle = 'Background Message Title';
  // const notificationOptions = {
  //     body: 'Background Message body.',
  //     icon: './profile.png'
  // };
  // self.registration.showNotification(notificationTitle,
  //     notificationOptions);
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  if (event.notification.data && event.notification.data.metadata) {
    let metadata = {};
    try {
      metadata = JSON.parse(event.notification.data.metadata || '{}');
    } catch (e) {
      console.error('Failed to parse metadata:', e);
    }
    const ticketId = metadata.ticket_id;
    const urlToOpen = '/pharmacy/tickets-listing' + (ticketId ? `?ticket_id=${ticketId}` : '');

    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
        let appClient = null;
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url.startsWith(self.location.origin) && 'focus' in client) {
            appClient = client;
            if (client.url.includes(urlToOpen)) {
              break;
            }
          }
        }

        if (appClient) {
          appClient.focus();
          appClient.postMessage({
            type: 'NAVIGATE',
            url: urlToOpen,
          });
        } else {
          // If no app tab is open, open a new one with the desired URL
          return clients.openWindow(urlToOpen);
        }
      })
    );
  }
});
