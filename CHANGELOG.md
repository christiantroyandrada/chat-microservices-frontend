# Changelog

## Unreleased

- Apply Debian’s OpenSSL security fix to the production image.

- Verify the VPS host key before sending frontend deployment credentials.
- Stop loading production Infisical secrets during frontend image builds. Use the GitHub token for registry access.
- Run the frontend SonarCloud quality gate before merging same-repository pull requests to `master`.
- Limit production WebSocket connections to the chat origin. Keep existing theme styles working under a stricter browser policy.
- CI scans Git history and checked-out files for secrets before builds. It stops if Gitleaks finds a secret or cannot finish reading Git history.
- The isolated HTTPS release test now checks security headers, CORS, session cookie flags, and access to private routes.
- Generate a passive ZAP report from recorded fixture responses on pull requests that change the release fixture and before deployment.

## 0.1.0 (2026-11-30)

- Restore Signal keys in one transaction so a failed restore preserves existing browser keys and sessions.
- Fetch missed messages after reconnecting and let users load older messages.
- Show when chat is reconnecting or catching up. Keep the conversation list visible next to the thread on wide screens.
- Keep Enter from sending a draft during text composition.
- Connect to the Go WebSocket relay.

[Deployed frontend commit](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/eea8589a3080c96cf76b49f6deefc9ea842d9f3e)

## Before 0.1.0

Milestones use Git author dates. Several early commits have a later committer date.

- **2026-10 to 2026-11.** Saved encrypted sends in the browser so they could be retried after a reload. Added an end-to-end check for the flow. [Retry after reload](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/4a16acb92ff3c1a9009976db9bbb61efb025bebf) · [Encrypted chat test](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/d421c8a766939e899daecfdf8f3bf9139c60a5cd)
- **2026-09 to 2026-10.** Added deployment rollback and pinned the generated API client to a verified backend contract snapshot. [Deployment rollback](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/8a3e45cb982f82a22bea5445864ceb901967bc7a) · [Contract snapshot](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/8b4928daff7e2b9468a7cfa3913548e3c38f4f6f)
- **2026-07.** Renamed the app to Secret and redesigned it around private correspondence. [Secret redesign](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/40ce862115daad4c3e7cc35bb6db4acabcc4588e)
- **2026-05.** Showed delivery and read receipts in conversations. [Receipt indicators](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/8490d8404b0c6d561737c158c4ea5e9f83ecbda3)
- **2025-11 to 2025-12.** Added light and dark themes, then introduced Signal encryption and password-protected key backups. [Themes](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/4a322ffc9f2307f08c4e73af51012a52a27f59de) · [Signal encryption](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/ab40aaec7236a4e8b06c881759d713edaa70d6c6) · [Key backups](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/d89fd77ab32f2c2568501901ebf7030a110d88bd)
- **2025-11.** Added a container build and automated VPS deployment. [Frontend deployment](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/37ed94cfd854fba11cdcddc6811a042cb136c658)
- **2025-11-07.** Started the SvelteKit app with sign-in, live chat, and notifications. Git records March 15, 2026 as its commit date. [First frontend commit](https://github.com/christiantroyandrada/chat-microservices-frontend/commit/9f300467961c79357ba3235ac4aab3142f50028c)
