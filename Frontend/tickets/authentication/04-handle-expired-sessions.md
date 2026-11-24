# 04: Handle expired sessions

**What to build:** When an authenticated user's session expires, the app returns them to Login with a clear explanation.

**Blocked by:** 03 — Restore authenticated sessions.

**Status:** done

- [x] A 401 from a protected task request after authentication returns the user to Login.
- [x] The Login page explains that the session expired.
- [x] The in-app authenticated state and stored display name are cleared after the 401.
- [x] Browser tests with mocked HTTP verify the expired-session transition and accessible message.
