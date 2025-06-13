importScripts('https://www.gstatic.com/firebasejs/8.2.7/firebase-app.js')
importScripts('https://www.gstatic.com/firebasejs/8.2.7/firebase-messaging.js')

var firebaseConfig = {
    apiKey: "AIzaSyCVkPBaPZn1OcvS0aqJhhqMhqwtor25jLs",
    authDomain: "almoosa-b64e4.firebaseapp.com",
    databaseURL: "https://almoosa-b64e4.firebaseio.com",
    projectId: "almoosa-b64e4",
    storageBucket: "almoosa-b64e4.appspot.com",
    messagingSenderId: "292865223692",
    appId: "1:292865223692:web:5ab1c346a5400779a15229",
    measurementId: "G-CD2D46ZN1E"
};

const app = firebase.initializeApp(firebaseConfig)
const messaging = firebase.messaging();

console.log('serviceworkerinitialized');

// messaging.onBackgroundMessage((payload) => {
//     console.log('Background Notification ', payload.notification);

//     self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
//         clients.forEach((client) => {
//             client.postMessage({
//                 type: 'NOTIFICATION_RECEIVED',
//                 payload: payload.notification
//             });
//         });
//     });

//     // Customize notification here
//     // const notificationTitle = 'Background Message Title';
//     // const notificationOptions = {
//     //     body: 'Background Message body.',
//     //     icon: './profile.png'
//     // };
//     // self.registration.showNotification(notificationTitle,
//     //     notificationOptions);
// });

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

  const notificationTitle = payload.notification?.title || 'Notification';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: payload.notification?.image,
    data: {
      metadata: payload.data?.metadata || '{}',
    }
  };

  self.registration.showNotification(notificationTitle, notificationOptions);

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

  if (event.notification.data) {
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