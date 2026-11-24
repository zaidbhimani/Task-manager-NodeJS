# 05: Log out of the task workspace

**What to build:** A signed-in user can end their session from the task workspace and return to Login.

**Blocked by:** 03 — Restore authenticated sessions.

**Status:** done

- [x] A Logout button is available beside the user's name at the top right of the workspace.
- [x] Selecting Logout sends `POST /api/auth/logout` with browser credentials and prevents duplicate submissions while pending.
- [x] Successful logout returns the user to Login and clears the stored display name.
- [x] If the logout request fails, the user remains in the workspace and sees an accessible error instead of a false success state.
- [x] Browser tests with mocked HTTP verify successful logout, stored-name cleanup, and failure recovery.
