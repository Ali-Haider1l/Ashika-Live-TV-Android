# Security & quality fixes applied

These changes address the issues identified in the code review of `Ashika-Live-TV-Android`.

## Summary of fixes

### 1. stream-refresh.js — Critical
- Removed hardcoded third-party Toffee playlist URL.
- Refresh is now **disabled by default**.
- To enable, set a user-controlled URL:
  `localStorage.setItem("ashika.streamRefreshUrl", "https://your-playlist.m3u")`
- Only runs for hosts matching `toffeelive.com` and only when a URL is configured.
- Uses `credentials: "omit"` on the fetch.

### 2. MainActivity.java — WebView hardening
- `setAllowContentAccess(false)` (was `true`).
- Explicitly set `setAllowFileAccessFromFileURLs(false)` and `setAllowUniversalAccessFromFileURLs(false)`.
- Third-party cookies disabled (`setAcceptThirdPartyCookies(..., false)`).
- Documented the deprecated `onBackPressed` and kept compatibility for minSdk 23.

### 3. app.js — Parental PIN
- PIN is no longer stored in plain text when saved from Settings.
- A simple client-side hash (`simpleHash`) is used.
- Legacy plain-text PINs still work (backward compatible).

> Note: Any purely client-side PIN remains bypassable. Real parental controls need native Android Keystore / device-level restrictions.

### 4. index.html
- Added a basic Content-Security-Policy meta tag.
- Documented the supply-chain risk of loading hls.js / dash.js from CDN without SRI.

### 5. Still recommended before public release
- Replace Google **test** AdMob App ID + banner unit with your own.
- Complete the privacy-policy contact email placeholder.
- Add release signing config + ProGuard rules.
- Prefer vendoring hls.js / dash.js or pinning SRI hashes.
- Migrate Activity → AppCompatActivity + OnBackPressedDispatcher.
- Clean `com.example.*` packages in the native Ashika-tv project.

See also: [ROADMAP.md](ROADMAP.md)
