importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "API_KEY_CUA_BAN",
  authDomain: "wfan1-9e8f6.firebaseapp.com",
  projectId: "wfan1-9e8f6",
  storageBucket: "wfan1-9e8f6.firebasestorage.app",
  messagingSenderId: "MESSAGING_SENDER_ID_CUA_BAN",
  appId: "APP_ID_CUA_BAN"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || "Wan";
  const body = payload.notification?.body || payload.data?.body || "Bạn có công việc cần kiểm tra.";

  self.registration.showNotification(title, {
    body,
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    data: payload.data || {}
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "./";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          return client.focus();
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});
