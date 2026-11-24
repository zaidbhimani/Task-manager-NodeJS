# 03: Restore authenticated sessions

**What to build:** A user with a valid backend session can reload the app and continue using the task workspace without signing in again.

**Blocked by:** 01 — Sign in to the task workspace.

**Status:** done

- [x] On app startup, the protected task list is requested with browser credentials to validate the existing cookie.
- [x] A valid session restores the Tasks workspace after a page reload.
- [x] The user's display name remains visible after a reload using per-tab session storage.
- [x] The auth cookie or token is never read by or stored in frontend storage.
- [x] Browser tests with mocked HTTP verify session restoration and display-name continuity across reloads.
