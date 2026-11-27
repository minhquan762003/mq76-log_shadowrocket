// Usage Logger — LOCAL ONLY on-device storage, no video/photo content read.
// Shared by multiple apps: each [Script] entry using this file passes a
// different `argument=` (e.g. "youtube" or "locket") so hits get bucketed
// separately in $persistentStore.

(function () {
  const APP = (typeof $argument === "string" && $argument.trim()) || "unknown";
  const KEY = "UsageRaw"; // { "youtube": [ts...], "locket": [ts...] }
  const MAX_PER_APP = 5000; // cap so storage never grows unbounded

  try {
    const now = Date.now();
    let raw = {};
    try {
      const stored = $persistentStore.read(KEY);
      if (stored) raw = JSON.parse(stored);
    } catch (e) {
      raw = {};
    }
    if (!Array.isArray(raw[APP])) raw[APP] = [];
    raw[APP].push(now);
    if (raw[APP].length > MAX_PER_APP) {
      raw[APP] = raw[APP].slice(raw[APP].length - MAX_PER_APP);
    }
    $persistentStore.write(JSON.stringify(raw), KEY);
  } catch (e) {
    // never block the actual request if logging fails
  }

  $done({});
})();
