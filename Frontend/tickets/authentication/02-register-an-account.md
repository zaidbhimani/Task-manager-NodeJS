# 02: Register an account

**What to build:** A visitor can create an account from the authentication page and then sign in through the existing Login flow.

**Blocked by:** 01 — Sign in to the task workspace.

**Status:** done

- [x] The authentication page provides a Register tab alongside Login.
- [x] Registration requires name, email, and password and uses browser email-format validation without imposing a password minimum.
- [x] Submitting registration sends `POST /api/auth/register` with `{ name, email, password }`.
- [x] Successful registration returns the visitor to Login and shows a success message without automatically signing them in.
- [x] Registration failures, including a duplicate email, show the backend message in an accessible inline error.
- [x] Browser tests with mocked HTTP verify the registration request, success-to-login flow, validation, and error behavior.
