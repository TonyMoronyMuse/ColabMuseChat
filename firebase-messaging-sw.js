/* Service worker de Chat ColabMuse — copia para la RAÍZ del repositorio
   de GitHub Pages (junto a chat-colabmuse.html, manifest.json y los iconos).
   - Notificaciones push con Firebase Cloud Messaging (SDK compat 10.12.2,
     la misma versión que carga la página).
   - Handler de fetch mínimo para que Chrome pueda instalar la PWA.
   Al vivir en la raíz, su ámbito cubre todo el sitio y las rutas de los
   iconos y de la página son relativas a esa raíz. */

importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBAmIEYRuFM17EK1CXhNNRSxolx08fYcQ8",
  projectId: "colabmuse",
  messagingSenderId: "851358989860",
  appId: "1:851358989860:web:262bf4260f4aa91c4462b1"
});

var messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  var n = (payload && payload.notification) || {};
  var d = (payload && payload.data) || {};
  var title = n.title || (d.author ? d.author + " · ColabMuse" : "Chat ColabMuse");
  var options = {
    body: n.body || d.text || "Tienes un mensaje nuevo",
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: "colabmuse-mensaje",
    data: { url: "./chat-colabmuse.html" }
  };
  return self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || "./chat-colabmuse.html";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ("focus" in list[i]) return list[i].focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (event) { event.waitUntil(self.clients.claim()); });

/* El chat es en tiempo real: no se cachea nada, todo pasa directo a la red. */
self.addEventListener("fetch", function (event) {
  event.respondWith(fetch(event.request));
});
