(() => {
    const config = document.getElementById("push-config");
    const form = document.getElementById("push-notifications-form");
    if (!config || !form) {
        return;
    }

    const enableButton = document.getElementById("push-enable");
    const disableButton = document.getElementById("push-disable");
    const testButton = document.getElementById("push-test");
    const status = document.getElementById("push-status");
    const csrfToken = form.querySelector("[name=csrfmiddlewaretoken]").value;
    const publicKey = config.dataset.publicKey;

    function setSubscribed(subscribed) {
        enableButton.hidden = subscribed;
        disableButton.hidden = !subscribed;
        testButton.disabled = !subscribed;
    }

    function decodeApplicationServerKey(key) {
        const base64 = key.replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(base64.length + (4 - base64.length % 4) % 4, "=");
        const decoded = atob(padded);
        const bytes = new Uint8Array(decoded.length);
        for (let index = 0; index < decoded.length; index += 1) {
            bytes[index] = decoded.charCodeAt(index);
        }
        return bytes;
    }

    async function postJson(url, payload) {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": csrfToken
            },
            body: JSON.stringify(payload)
        });
        if (!response.headers.get("content-type")?.includes("application/json")) {
            throw new Error("Your session may have expired. Reload and sign in again.");
        }
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || "The request could not be completed.");
        }
        return result;
    }

    async function getRegistration() {
        if (!window.isSecureContext || !("serviceWorker" in navigator) ||
            !("PushManager" in window) || !("Notification" in window)) {
            throw new Error("Push notifications require a supported browser and HTTPS.");
        }
        return navigator.serviceWorker.ready;
    }

    async function run(action) {
        status.textContent = "";
        try {
            await action();
        } catch (error) {
            status.textContent = error.message;
        }
    }

    enableButton.addEventListener("click", () => run(async () => {
        if (!publicKey) {
            throw new Error("Push notifications are not configured on the server.");
        }
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
            throw new Error("Allow notifications in your browser to enable push.");
        }
        const registration = await getRegistration();
        let subscription = await registration.pushManager.getSubscription();
        if (!subscription) {
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: decodeApplicationServerKey(publicKey)
            });
        }
        await postJson(config.dataset.subscribeUrl, subscription.toJSON());
        setSubscribed(true);
        status.textContent = "Notifications are enabled on this device.";
    }));

    disableButton.addEventListener("click", () => run(async () => {
        const registration = await getRegistration();
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
            await postJson(config.dataset.unsubscribeUrl, {
                endpoint: subscription.endpoint
            });
            await subscription.unsubscribe();
        }
        setSubscribed(false);
        status.textContent = "Notifications are disabled on this device.";
    }));

    testButton.addEventListener("click", () => run(async () => {
        await postJson(config.dataset.testUrl, {});
        status.textContent = "Test notification sent.";
    }));

    run(async () => {
        const registration = await getRegistration();
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
            await postJson(config.dataset.subscribeUrl, subscription.toJSON());
        }
        setSubscribed(Boolean(subscription));
        if (!publicKey) {
            status.textContent = "Push notifications are not configured on the server.";
        }
    });
})();
