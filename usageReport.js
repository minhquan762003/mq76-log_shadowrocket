// Usage Aggregator — LOCAL ONLY plus one push to your own ntfy.sh topic.
// Reads raw per-app timestamps logged by logUsage.js, folds them into
// daily totals per app using session-gap logic, clears the raw log,
// then shows a local notification AND posts the same summary to ntfy.sh
// so it also reaches your other phone.

(function () {
  const RAW_KEY = "UsageRaw";       // { "youtube": [ts...], "locket": [ts...] }
  const DAILY_KEY = "UsageDaily";   // { "youtube": {"2026-11-26": ms}, ... }
  const SESSION_GAP_MS = 5 * 60 * 1000; // >5 min idle = new session
  const KEEP_DAYS = 30;

  // ===== Your ntfy.sh topic =====
  const NTFY_TOPIC = "yt-usageMQ-abcdef";
  const NTFY_URL = `https://ntfy.sh/${NTFY_TOPIC}`;

  const APP_LABELS = { youtube: "YouTube", locket: "Locket" };

  function loadJSON(key, fallback) {
    try {
      const v = $persistentStore.read(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function pushToOtherPhone(title, body) {
    try {
      $httpClient.post(
        { url: NTFY_URL, headers: { Title: title }, body: body },
        function () {
          // fire-and-forget; ignore network result
        }
      );
    } catch (e) {
      // ignore push failures, local notification still fires
    }
  }

  function finish(title, body) {
    $notification.post(title, body, "");
    pushToOtherPhone(title, body);
    $done();
  }

  const raw = loadJSON(RAW_KEY, {});
  const daily = loadJSON(DAILY_KEY, {});
  const apps = Object.keys(raw).filter((a) => Array.isArray(raw[a]) && raw[a].length);

  if (!apps.length) {
    finish("Usage Report", "No new activity since last check.");
    return;
  }

  const summaryLines = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const app of apps) {
    const timestamps = raw[app].slice().sort((a, b) => a - b);
    if (!daily[app]) daily[app] = {};

    let sessionStart = timestamps[0];
    let last = timestamps[0];

    const flush = (start, end) => {
      const day = new Date(start).toISOString().slice(0, 10);
      daily[app][day] = (daily[app][day] || 0) + (end - start);
    };

    for (let i = 1; i < timestamps.length; i++) {
      const t = timestamps[i];
      if (t - last > SESSION_GAP_MS) {
        flush(sessionStart, last);
        sessionStart = t;
      }
      last = t;
    }
    flush(sessionStart, last);

    // trim history so storage stays small
    const days = Object.keys(daily[app]).sort();
    while (days.length > KEEP_DAYS) delete daily[app][days.shift()];

    raw[app] = []; // folded into daily totals, clear the raw log

    const todayMs = daily[app][today] || 0;
    const mins = Math.round(todayMs / 60000);
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    const label = hrs > 0 ? `${hrs}h ${remMins}m` : `${remMins}m`;
    summaryLines.push(`${APP_LABELS[app] || app}: ~${label}`);
  }

  $persistentStore.write(JSON.stringify(daily), DAILY_KEY);
  $persistentStore.write(JSON.stringify(raw), RAW_KEY);

  finish("Usage Today", summaryLines.join("\n"));
})();
