# Ashika Live TV — Roadmap to Best-in-Class

Goal: best **Android APK + webOS IPK** playlist player for users who want one clean brand across phone, Android TV, and LG.

## Competitive targets
- Android TV: match TiviMate on zap speed + EPG grid (long term)
- Cross-device: match IPTV Smarters on "one app everywhere"
- webOS: match Smart IPTV / Orca on zero-typing setup + Magic Remote

## Phase 0 — Trust (in progress)
- [x] Remove hardcoded third-party playlist refresh URL
- [x] Tighten WebView settings (MainActivity)
- [ ] Full index.html CSP restore
- [ ] Parental PIN hashing (app.js)
- [ ] Replace test AdMob IDs before public release
- [ ] Privacy policy contact details

## Phase 1 — Parity (next)
- [ ] **Xtream Codes** login (server URL + username + password)
- [ ] Multi-playlist free (no artificial limits)
- [ ] EPG **grid** view (not list-only)
- [ ] Android TV / leanback remote-first navigation
- [ ] Phone → TV playlist add (QR or short code) for webOS + Android TV
- [ ] Native ExoPlayer path on Android (replace pure WebView for playback)

## Phase 2 — Differentiation
- [ ] One account / synced playlists across APK + IPK
- [ ] Bangla UI + regional EPG helpers
- [ ] Catch-up when provider supports it
- [ ] Large playlist performance (10k–20k channels)
- [ ] LG Content Store quality IPK (spatial nav, Magic Remote)

## Phase 3 — Premium tier (optional later)
- [ ] Local recording / timeshift
- [ ] Multi-view
- [ ] Optional paid unlock (lifetime preferred over subscription)

## Architecture direction
- **Android APK:** Kotlin + Compose + ExoPlayer (`Ashika-tv` native project is the long-term target)
- **webOS IPK:** TV-first web UI + media pipeline tuned for webOS
- **Shared:** same playlist/EPG model; user-owned playlists only (no channel sales)

## Non-goals
- Bundling or selling channel packages
- Bypassing DRM or provider authentication
