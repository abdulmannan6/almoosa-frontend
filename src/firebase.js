import firebase from 'firebase/app'
import 'firebase/firebase-messaging'

var firebaseConfig = {
    apiKey: process.env.VUE_APP_FIREBASE_API_KEY,
    authDomain: process.env.VUE_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.VUE_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.VUE_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.VUE_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.VUE_APP_FIREBASE_APP_ID,
    measurementId: process.env.VUE_APP_FIREBASE_MEASUREMENT_ID
};

firebase.initializeApp(firebaseConfig);

const initializeMessaging = async () => {
    if (!('serviceWorker' in navigator) || !firebase.messaging.isSupported()) {
        console.log('Firebase messaging not supported');
        return null;
    }

    const mode = process.env.NODE_ENV === 'production' ? 'prod' : 'testing';
    console.log('Registering service worker for mode:', mode);

    try {
        const registration = await navigator.serviceWorker.register('/firebase-messaging-' + mode + '-sw.js');
        firebase.messaging().useServiceWorker(registration);
        const messaging = firebase.messaging();

        messaging.onMessage((payload) => {
            const { data = null, notification = {} } = payload || {};
            if (Notification.permission === 'granted') {
                window.dispatchEvent(new CustomEvent('foreground-message', { detail: payload }));
                const notificationData = Object.keys(notification).length ? notification : data;
                new Notification(notificationData.title, {
                    body: notificationData.body || '',
                    icon: notificationData.image
                });
            }
        });

        return messaging;
    } catch (error) {
        console.error('Service worker registration failed:', error);
        return null;
    }
};

console.log('firebase sdk supported', firebase.messaging.isSupported());

export default initializeMessaging()