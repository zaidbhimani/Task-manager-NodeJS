# 01: Sign in to the task workspace

**What to build:** A returning user can sign in and enter the existing Tasks workspace, while visitors without an authenticated session see the Login page.

**Blocked by:** None (can start immediately).

**Status:** done

- [x] An unauthenticated visitor sees the Login form instead of task content.
- [x] Submitting valid email and password sends `POST /api/auth/login` with `{ email, password }`.
- [x] Authentication requests and protected task requests include browser credentials so the backend cookie is used.
- [x] The login cookie is scoped to `/`, allowing protected task routes to receive it and matching the logout clear-cookie path.
- [x] A successful login opens the existing task workspace and displays the user's name.
- [x] Login failures show the backend message in an accessible inline error; required fields and browser email validation prevent invalid submissions.
- [x] Browser tests with mocked HTTP verify the login request, unauthenticated gate, successful transition, and error behavior.
- [x] Existing task CRUD and listing browser tests continue to pass with authenticated task API responses.
- [x] A backend API regression test verifies the login cookie can access a protected task route and logout clears the same path.
