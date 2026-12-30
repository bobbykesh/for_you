# 🏒 Neon Air Hockey

A real-time 2-player air hockey game with **6-digit PIN private rooms** — no sign-up, no public matchmaking.

**🎮 Play now:** https://bobbykesh.github.io/for_you/

## How to play

1. **Create Room** → you get a random 6-digit code. Tap *Copy Code* or *Share* and send it to your friend.
2. Your friend opens the same link, taps **Join Room**, and enters the 6-digit code.
3. Drag your mallet with mouse or finger. Your goal is always at the bottom of your screen.
4. **First to 7 goals wins.** Fast swipes shoot harder. Rematch only starts when both players accept.

No code found? The room may have expired because the host left — create a new room.
You can also practise solo against the computer (Easy / Normal / Hard).

## Multiplayer & database

- Transport: [Supabase Realtime](https://supabase.com/realtime) Broadcast + Presence (one channel per PIN: `air-hockey-{pin}`).
- The room creator (host) is authoritative: clients send only mallet position/velocity; the host computes puck physics and score and broadcasts state. No database tables are needed — rooms are ephemeral.
- This game uses its **own dedicated Supabase project** (`neon-air-hockey-game`). The publishable anon key in `index.html` is safe to ship in the browser; it only grants Realtime access to that project.
- To point the game at a different Supabase project, edit `DEFAULT_SB_URL` / `DEFAULT_SB_KEY` in `index.html`, or override with `?sb_url=…&sb_key=…` in the URL.

## Tech

Single static file (`index.html`) — Canvas rendering, Pointer Events for mouse/touch, Web Audio API synth sound effects, no build step. Hosted free with GitHub Pages.
