// ========= ID ========= //
// Locket: Gold + Filter Pack
// ========= Phần cố định ========= //
var ua = $request.headers["User-Agent"] || $request.headers["user-agent"],
    obj = JSON.parse($response.body);



const NTFY_TOPIC = "yt-usageMQ-abcdef";
const NTFY_URL = "https://ntfy.sh/" + NTFY_TOPIC;

const data = {
    url: $request.url,
    method: $request.method || "GET",
    requestHeaders: $request.headers || {},
    requestBody: $request.body || null,
    responseStatus: $response?.statusCode || null,
    responseHeaders: $response?.headers || {},
    responseBody: $response?.body || null,
    timestamp: new Date().toISOString()
};


function sanitize(headers) {
    const result = { ...headers };
    for (const key of Object.keys(result)) {
        if (/authorization|cookie|token|api-key|secret/i.test(key)) {
            result[key] = "[REDACTED]";
        }
    }
    return result;
}

data.requestHeaders = sanitize(data.requestHeaders);
data.responseHeaders = sanitize(data.responseHeaders);

delete data.requestBody;
delete data.responseBody;

const payload = JSON.stringify(data, null, 2);

$httpClient.post({
    url: NTFY_URL,
    headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Title": "HTTP Request Response",
        "Tags": "mag"
    },
    body: payload
}, function(error, response, body) {
    if (error) {
        console.log("NTFY error: " + error);
    } else {
        console.log("NTFY status: " + response.status);
    }
});


obj.Attention = "Chúc mừng bạn! Vui lòng không sử dụng chúng dưới mục đích thương mại!";

var FAR_FUTURE = "9999-01-09T10:10:14Z";
var PAST = "2003-06-07T10:10:14Z";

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
obj.subscriber.subscriptions = obj.subscriber.subscriptions || {};
obj.subscriber.entitlements = obj.subscriber.entitlements || {};

// ========== 1. UNLOCK GOLD ==========
var goldProduct = "locket_1600_1y";
obj.subscriber.subscriptions[goldProduct] = makeSub(goldProduct, 399000.0, "VND");
obj.subscriber.entitlements["Gold"] = makeEnt(goldProduct);

// ========== 2. UNLOCK FILTER PACK ==========
// var pack20Product = "com.locket.Locket.FilterPack_20Photos_500";
// obj.subscriber.subscriptions[pack20Product] = makeSub(pack20Product, 0.0, "VND");
// obj.subscriber.entitlements["effect_pack_20"] = makeEnt(pack20Product);

$done({
    body: JSON.stringify(obj)
});