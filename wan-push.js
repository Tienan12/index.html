import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const VAPID_KEY = "BIeXvs4cFwA5BNUNpRuIgfhz7McH5wBaFSCdFQ3lvXCS-eGcFARW3oWUl2H_n8tQFGxia90n_gLLMVVRWvUr7oI";

async function hashToken(token) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 24);
}

export async function enableWanPush(app, db, uid) {
  if (!("serviceWorker" in navigator) || !("Notification" in window)) {
    throw new Error("Trình duyệt không hỗ trợ thông báo đẩy.");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Bạn chưa cấp quyền thông báo.");
  }

  const swRegistration = await navigator.serviceWorker.register("./firebase-messaging-sw.js");
  const messaging = getMessaging(app);
  const token = await getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: swRegistration
  });

  if (!token) {
    throw new Error("Không lấy được FCM token.");
  }

  const deviceId = await hashToken(token);
  await setDoc(
    doc(db, "users", uid, "devices", deviceId),
    {
      token,
      platform: navigator.userAgentData?.platform || navigator.platform || "web",
      updatedAt: new Date().toISOString()
    },
    { merge: true }
  );

  onMessage(messaging, (payload) => {
    if (Notification.permission === "granted") {
      new Notification(payload.notification?.title || "Wan", {
        body: payload.notification?.body || "Có cập nhật công việc mới.",
        icon: "./icon-192.png"
      });
    }
  });

  return token;
}
