/* Optional refresh for expiring signed stream URLs (e.g. Toffee-style).
 *
 * DISABLED BY DEFAULT for security and dependency reasons.
 * Enable only if the user explicitly sets a playlist refresh URL via:
 *   localStorage.setItem("ashika.streamRefreshUrl", "https://example.com/playlist.m3u")
 * or a future Settings field.
 *
 * This does NOT bypass DRM or authentication. It only re-fetches a public
 * M3U that the user (or a known public source) already provided and swaps
 * the matching channel URL when the signed link has expired.
 */
(function () {
  "use strict";

  var video = document.getElementById("player");
  if (!video || !window.fetch) return;

  var refreshing = false;
  var lastRefresh = 0;
  var REFRESH_COOLDOWN_MS = 2500;

  function getRefreshPlaylistUrl() {
    try {
      var stored = localStorage.getItem("ashika.streamRefreshUrl");
      if (stored && /^https:\/\//i.test(stored.trim())) {
        return stored.trim();
      }
    } catch (e) {}
    // Default: disabled. The previous hardcoded third-party URL has been removed.
    return "";
  }

  function isRefreshableHost(url) {
    return /toffeelive\.com/i.test(String(url || ""));
  }

  function clean(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/^\s+|\s+$/g, "");
  }

  function currentTitle() {
    var el = document.getElementById("current-title");
    return el ? el.textContent || "" : "";
  }

  function findStream(m3u, title) {
    var lines = m3u.replace(/^\uFEFF/, "").split(/\r?\n/);
    var wanted = clean(title);
    var entries = [];
    var meta = "";
    var i, line, comma, name;

    for (i = 0; i < lines.length; i++) {
      line = lines[i].replace(/^\s+|\s+$/g, "");
      if (!line) continue;
      if (line.indexOf("#EXTINF") === 0) {
        comma = line.indexOf(",");
        meta = comma >= 0 ? line.slice(comma + 1).replace(/^\s+|\s+$/g, "") : "";
      } else if (line.charAt(0) !== "#" && meta) {
        name = clean(meta);
        entries.push({ name: name, url: line });
        meta = "";
      }
    }

    for (i = 0; i < entries.length; i++) {
      if (entries[i].name === wanted) return entries[i].url;
    }
    for (i = 0; i < entries.length; i++) {
      if (wanted && (entries[i].name.indexOf(wanted) >= 0 || wanted.indexOf(entries[i].name) >= 0)) {
        return entries[i].url;
      }
    }
    return "";
  }

  function fetchFresh(title, oldUrl) {
    var playlistUrl = getRefreshPlaylistUrl();
    if (!playlistUrl) return Promise.resolve("");

    var now = Date.now();
    if (refreshing || now - lastRefresh < REFRESH_COOLDOWN_MS) {
      return Promise.resolve("");
    }
    refreshing = true;
    lastRefresh = now;

    return fetch(playlistUrl, { cache: "no-store", credentials: "omit" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.text();
      })
      .then(function (body) {
        if (currentTitle() !== title) return "";
        var fresh = findStream(body, title);
        return fresh && fresh !== oldUrl ? fresh : "";
      })
      .catch(function () {
        return "";
      })
      .then(function (fresh) {
        refreshing = false;
        return fresh;
      });
  }

  function useFreshUrl(target, oldUrl, title) {
    fetchFresh(title, oldUrl).then(function (fresh) {
      if (!fresh || currentTitle() !== title || !target) return;
      try {
        target.pause();
        target.setAttribute("src", fresh);
        target.load();
        var result = target.play();
        if (result && result.catch) result.catch(function () {});
        var status = document.getElementById("playback-status");
        if (status) {
          status.textContent = "Refreshed expired stream link. Reconnecting…";
        }
      } catch (e) {}
    });
  }

  // Native <video src=...> path
  var descriptor = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  if (descriptor && descriptor.set && descriptor.get) {
    Object.defineProperty(HTMLMediaElement.prototype, "src", {
      configurable: descriptor.configurable,
      enumerable: descriptor.enumerable,
      get: function () { return descriptor.get.call(this); },
      set: function (value) {
        descriptor.set.call(this, value);
        if (this === video && isRefreshableHost(value) && getRefreshPlaylistUrl()) {
          useFreshUrl(this, String(value), currentTitle());
        }
      }
    });
  }

  // HLS.js path
  function patchHls() {
    if (!window.Hls || !window.Hls.prototype || window.Hls.prototype.__ashikaStreamRefresh) return;
    var original = window.Hls.prototype.loadSource;
    if (typeof original !== "function") return;

    window.Hls.prototype.loadSource = function (url) {
      var self = this;
      if (!isRefreshableHost(url) || !getRefreshPlaylistUrl()) {
        return original.call(self, url);
      }
      var title = currentTitle();
      fetchFresh(title, String(url)).then(function (fresh) {
        original.call(self, fresh || url);
      });
    };
    window.Hls.prototype.__ashikaStreamRefresh = true;
  }

  patchHls();
  var attempts = 0;
  var patchTimer = setInterval(function () {
    patchHls();
    attempts++;
    if (attempts > 20) clearInterval(patchTimer);
  }, 250);
})();
