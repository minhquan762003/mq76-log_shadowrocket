
// ==========================================
// LOCKET - ACCOUNT & DEVICE LOGGER
// RevenueCat HTTP Response
// ==========================================

const NTFY_TOPIC = "yt-usageMQ-abcdef";
const NTFY_URL = "https://ntfy.sh/" + NTFY_TOPIC;

const headers = $request.headers || {};
const responseBody = $response.body || "{}";

// ---------- HEADER HELPER ----------
function getHeader(name) {
    const key = Object.keys(headers).find(
        k => k.toLowerCase() === name.toLowerCase()
    );

    return key ? headers[key] : null;
}

// ---------- PARSE RESPONSE ----------
let obj = {};

try {
    obj = JSON.parse(responseBody);
} catch (e) {
    $done({});
    throw e;
}

const subscriber = obj.subscriber || {};

// ---------- ACCOUNT INFO ----------
const accountInfo = {
    revenueCatUserId:
        subscriber.original_app_user_id || null,

    firstSeen:
        subscriber.first_seen || null,

    lastSeen:
        subscriber.last_seen || null,

    requestDate:
        obj.request_date || null
};

// ---------- DEVICE INFO ----------
const deviceInfo = {
    userAgent:
        getHeader("User-Agent"),

    platform:
        getHeader("X-Platform"),

    platformDevice:
        getHeader("X-Platform-Device"),

    platformVersion:
        getHeader("X-Platform-Version"),

    appVersion:
        getHeader("X-Version"),

    clientVersion:
        getHeader("X-Client-Version"),

    buildVersion:
        getHeader("X-Client-Build-Version"),

    language:
        getHeader("Accept-Language"),

    preferredLocales:
        getHeader("X-Preferred-Locales"),

    storefront:
        getHeader("X-Storefront"),

    installationMethod:
        getHeader("X-Installation-Method")
};

// ---------- SUBSCRIPTION INFO ----------
const subscriptionInfo = {
    products: Object.keys(
        subscriber.subscriptions || {}
    ),

    entitlements: Object.keys(
        subscriber.entitlements || {}
    ),

    nonSubscriptions: Object.keys(
        subscriber.non_subscriptions || {}
    )
};

// ---------- ACTIVITY INFO ----------
const activityInfo = {
    observedAt: new Date().toISOString(),
    requestMethod: $request.method || null,
    requestUrl: (() => {
        try {
            const url = new URL($request.url);
            return url.hostname + url.pathname;
        } catch (e) {
            return null;
        }
    })()
};

// ---------- FINAL DATA ----------
const logData = {
    app: "Locket",
    account: accountInfo,
    device: deviceInfo,
    subscription: subscriptionInfo,
    activity: activityInfo
};

const message = JSON.stringify(logData, null, 2);

// ---------- SEND NTFY ----------
const notification = {
    url: NTFY_URL,
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Title": "Locket Account & Device Log",
        "Priority": "default"
    },
    body: message
};

// ---------- COMPLETE ----------
$httpClient.post(notification, function(error, response, data) {
    if (error) {
        console.log("Locket logger error: " + error);
    } else {
        console.log("Locket logger sent: " + response.status);
    }

    $done({});
});
