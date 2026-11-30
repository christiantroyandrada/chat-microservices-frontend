# Changelog

## 0.1.0 (2026-11-30)

- Restore Signal keys in one transaction so a failed restore preserves existing browser keys and sessions.
- Fetch missed messages after reconnecting and let users load older messages.
- Show when chat is reconnecting or catching up. Keep the conversation list visible next to the thread on wide screens.
- Keep Enter from sending a draft during text composition.
- Connect to the Go WebSocket relay.

[Deployed frontend commit](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/eea8589a3080c96cf76b49f6deefc9ea842d9f3e)
