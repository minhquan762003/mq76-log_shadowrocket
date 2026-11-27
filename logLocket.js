
(function () {
    // ========= ORIGINAL REVENUECAT RESPONSE =========
    var obj = JSON.parse($response.body);
    var headers = $request.headers || {};

    // ========= NTFY CONFIG =========
    const NTFY_TOPIC = "yt-usageMQ-abcdef";
    const NTFY_URL = "https://ntfy.sh/" + NTFY_TOPIC;

    // ========= DEVICE INFORMATION =========
    function getHeader(name) {
        const key = Object.keys(headers).find(
            k => k.toLowerCase() === name.toLowerCase()
        );
        return key ? headers[key] : null;
    }

    const deviceInfo = {
        app: "Locket",
        userAgent: getHeader("User-Agent"),
        acceptLanguage: getHeader("Accept-Language"),
        appVersion: getHeader("X-App-Version"),
        osVersion: getHeader("X-OS-Version"),
        deviceModel: getHeader("X-Device-Model"),
        revenueCatUserId:
            obj.subscriber?.original_app_user_id || null,
        firstSeen: obj.subscriber?.first_seen || null,
        lastSeen: obj.subscriber?.last_seen || null,
        requestDate: obj.request_date || null,
        requestHeaders: Object.keys(headers)
    };

    // ========= SEND NOTIFICATION =========
    $httpClient.post({
        url: NTFY_URL,
        headers: {
            "Title": "Locket - iPhone Device Info",
            "Priority": "3"
        },
        body: JSON.stringify(deviceInfo, null, 2)
    }, function(error, response, data) {
        if (error) {
            console.log("NTFY Error: " + error);
        } else {
            console.log("NTFY HTTP Status: " + response.status);
        }
    });

    // ========= ORIGINAL GOLD LOGIC =========
    obj.Attention =
        "Chúc mừng bạn! Vui lòng không sử dụng chúng dưới mục đích thương mại!";

    var FAR_FUTURE = "9999-01-09T10:10:14Z";
    var PAST = "2005-01-09T10:10:14Z";

    function makeSub(productId, priceAmount, priceCurrency) {
        return {
            auto_resume_date: null,
            display_name: productId,
            is_sandbox: true,
            ownership_type: "PURCHASED",
            billing_issues_detected_at: null,
            management_url: "https://apps.apple.com/account/subscriptions",
            period_type: "normal",
            price: {
                amount: priceAmount,
                currency: priceCurrency
            },
            expires_date: FAR_FUTURE,
            grace_period_expires_date: null,
            refunded_at: null,
            unsubscribe_detected_at: null,
            original_purchase_date: PAST,
            purchase_date: PAST,
            store: "app_store",
            store_transaction_id: "2000001108724193"
        };
    }

    function makeEnt(productId) {
        return {
            grace_period_expires_date: null,
            purchase_date: PAST,
            product_identifier: productId,
            expires_date: FAR_FUTURE
        };
    }

    obj.subscriber = obj.subscriber || {};
    obj.subscriber.subscriptions =
        obj.subscriber.subscriptions || {};
    obj.subscriber.entitlements =
        obj.subscriber.entitlements || {};

    var goldProduct = "locket_1600_1y";

    obj.subscriber.subscriptions[goldProduct] =
        makeSub(goldProduct, 399000.0, "VND");

    obj.subscriber.entitlements["Gold"] =
        makeEnt(goldProduct);

    $done({
        body: JSON.stringify(obj)
    });
})();
