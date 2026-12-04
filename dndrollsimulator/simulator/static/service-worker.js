const CACHE_NAME = "django-pwa-v2";

const STATIC_FILES = [
    "/offline/",
    "/static/icons/small_icon.png",
    "/static/icons/big_icon.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_FILES))
    );
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key =>
                        key.startsWith("django-pwa-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            )
        )
    );
    event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
    if (
        event.request.method !== "GET" ||
        event.request.mode !== "navigate"
    ) {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .catch(() => caches.match("/offline/"))
    );
});

self.addEventListener("push", event => {
    const payload = event.data ? event.data.json() : {};
    const notification = {
        body: payload.body,
        icon: "/static/icons/small_icon.png",
        badge: "/static/icons/small_icon.png",
        data: { url: payload.url || "/" }
    };

    event.waitUntil(
        self.registration.showNotification(
            payload.title || "D&D Simulator",
            notification
        )
    );
});

self.addEventListener("notificationclick", event => {
    event.notification.close();
    const target = new URL(
        event.notification.data.url || "/",
        self.location.origin
    );
    if (target.origin !== self.location.origin) {
        target.href = new URL("/", self.location.origin).href;
    }

    event.waitUntil(
        self.clients.matchAll({ type: "window", includeUncontrolled: true })
            .then(clients => {
                const existing = clients.find(client => client.url === target.href);
                if (existing) {
                    return existing.focus();
                }
                return self.clients.openWindow(target.href);
            })
    );
});