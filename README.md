# 📲 BAYOWA — Neon Air Hockey

A real-time 2-player air hockey game with **6-digit PIN private rooms** — no sign-up, no public matchmaking. Installable as a web app (**BAYOWA**) on Android, iOS and desktop.

**🎮 Play now:** https://bobbykesh.github.io/for_you/

## How to play

1. **Create Room** → you get a random 6-digit code. Tap *Copy Code* or *Share* and send it to your friend.
2. Your friend opens the same link, taps **Join Room**, and enters the 6-digit code.
3. Drag your mallet with mouse or finger. Your goal is always at the bottom of your screen.
4. **First to 7 goals wins.** Fast swipes shoot harder. Rematch only starts when both players accept.

No code found? The room may have expired because the host left — create a new room.
You can also practise solo against the computer (Easy / Normal / Hard).

## Install BAYOWA as an app

Tap **📲 Install BAYOWA app** on the home screen (Android/desktop browsers show the install prompt automatically).

- **Android / Chrome:** tap *Install BAYOWA app* → *Install*.
- **iPhone / iPad (Safari):** tap *Install BAYOWA app* → Share → **Add to Home Screen**.
- **Desktop Chrome/Edge:** install icon in the address bar, or *Install BAYOWA app*.

- **Updates:** installed BAYOWA automatically checks for a new version on launch, every minute while open, and whenever you return to the app. When one is ready it shows an **“✨ New version of BAYOWA is available”** banner — tap **↻ Refresh** to activate it and reload into the newest build (or **Later** to stay on the current version; note refreshing restarts the app).

BAYOWA is a PWA (`manifest.webmanifest` + `sw.js` service-worker app-shell cache + `icons/`). It runs full-screen, portrait, with its own home-screen icon — while 2-player PIN rooms still need an internet connection (Supabase Realtime).

## Friendly UI, low latency & anti-stuck puck

- **Bigger board:** the table fills the screen width (up to 500px, height-fit to the viewport with compact score chrome), so **both goals are always fully visible** — cyan **YOUR GOAL** at the bottom, pink **OPPONENT GOAL** with a crease arc at the top, solid white goal posts. The **opponent's mallet is drawn bigger** (34px vs your 30px; shared 32px physics hitbox) and the puck is larger too.
- **Direct peer-to-peer link (WebRTC) + ~60Hz sync:** the Supabase relay node sits in US-East, so relayed ping measures >300ms from West Africa. BAYOWA negotiates a direct browser-to-browser WebRTC DataChannel between the two players (signalling only rides Supabase; automatic renegotiation retries on failure; expanded STUN + a free public TURN fallback cover strict mobile CGNAT). Game traffic then travels player-to-player — on a shared Wi-Fi the badge reads **LAN** with single-digit/low ping. The host broadcasts state every frame and the guest streams mallet/velocity every frame, with velocity extrapolation by ~ping/2 cancelling most remaining transit delay. The **PING badge shows the transport** (`· LAN` / `· DIRECT` / `· TURN` / `· RELAY`) next to the measured round-trip (green <120ms, amber <250ms, red above), so it is always obvious whether you are truly local or still on the relay.
- **No false disconnects:** the guest's every-frame stream doubles as a heartbeat (a still finger/mouse is never mistaken for leaving), presence "leave" events get a 5-second grace check, watchdogs only fire after 9s of true silence, and play auto-recovers if traffic resumes.
- The puck can **never get stuck in a corner**: while in play it keeps a minimum speed, motion is sub-stepped (no tunnelling through walls/posts), goal posts are solid round posts, and a watchdog rescues the puck to free ice toward centre play if it is ever pinned (e.g. between a mallet and a wall) for ~0.9s.

## Local Bluetooth mode (nearby) + Online mode

The lobby has a connection selector:

- **🌐 Online (default):** create/join with a 6-digit PIN from anywhere. Signalling rides Supabase Realtime, then gameplay prefers a direct WebRTC peer-to-peer DataChannel (relay fallback).
- **📶 Bluetooth Local:** for players in the same room. The host **advertises** `BAYOWA-<PIN>` over Bluetooth with the PIN in its manufacturer data; the guest **scans** (Chrome/Edge on Android/Windows) and taps the room — or just enters the code manually. Once a nearby player is found/paired, BAYOWA automatically renegotiates onto a direct LAN link over the shared Wi-Fi (watch the badge switch to `· LAN` with a tiny ping); if a first attempt fails it retries with fresh ICE/TURN candidates instead of silently staying on the relay.

Honest browser limits: Web Bluetooth only lets a browser act as a BLE *scanner/client* — a browser tab cannot be a connectable Bluetooth game peripheral for another browser, and Safari/Firefox/iOS have no Web Bluetooth at all. Bluetooth therefore handles nearby room discovery, while the direct WebRTC link carries gameplay (one internet signalling exchange is still needed when joining). Where advertise/scan is unsupported, manual code entry on the same Wi-Fi gives the same direct performance.

## Multiplayer & database

- Transport: [Supabase Realtime](https://supabase.com/realtime) Broadcast + Presence (one channel per PIN: `air-hockey-{pin}`).
- The room creator (host) is authoritative: clients send only mallet position/velocity; the host computes puck physics and score and broadcasts state. No database tables are needed — rooms are ephemeral.
- This game uses its **own dedicated Supabase project** (`neon-air-hockey-game`). The publishable anon key in `index.html` is safe to ship in the browser; it only grants Realtime access to that project.
- To point the game at a different Supabase project, edit `DEFAULT_SB_URL` / `DEFAULT_SB_KEY` in `index.html`, or override with `?sb_url=…&sb_key=…` in the URL.

## Tech

Static files served by GitHub Pages — Canvas rendering, Pointer Events for mouse/touch, Web Audio API synth sound effects, PWA manifest + service worker, no build step.
