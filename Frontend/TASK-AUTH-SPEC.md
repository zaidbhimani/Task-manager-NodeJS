## Problem Statement

The task workspace has no login or registration experience, while task API routes require an authenticated session. Users need a way to create an account or log in before managing tasks, and to end their session when finished.

## Solution

Add a single authentication page with Login and Register tabs, opening on Login. Gate the existing task workspace behind authentication. Use the existing auth API and its HttpOnly cookie to establish and restore a session. Show the signed-in user's name and a Logout action at the top right of the workspace.

## User Stories

1. As a visitor, I want to see a Login page when I open the task manager without a valid session, so that I know how to access my task workspace.
2. As a visitor, I want Login and Register on one page, so that I can switch between signing in and creating an account without navigating elsewhere.
3. As a returning user, I want Login to be selected by default, so that I can sign in directly.
4. As a visitor, I want to register with my name, email, and password, so that I can create an account.
5. As a visitor, I want to log in with my email and password, so that I can access my account.
6. As a visitor, I want required fields and a valid email format enforced by the browser, so that incomplete or malformed form data is not submitted.
7. As a visitor, I want the form to avoid an arbitrary password-length rule, so that its validation matches the current API contract.
8. As a visitor, I want to see the API's error message beside the form when registration or login fails, so that I understand what went wrong.
9. As a visitor, I want duplicate-email feedback when registration is rejected, so that I know the address is already associated with an account.
10. As a visitor, I want invalid-credentials feedback when login is rejected, so that I can correct my sign-in details.
11. As a new user, I want successful registration to return me to Login with a confirmation message, so that I know my account was created and can sign in.
12. As a new user, I want registration not to silently sign me in, so that the app follows the existing register and login API behavior.
13. As a signed-in user, I want to see the existing Tasks workspace after login, so that I can manage tasks without losing the current task-manager experience.
14. As a signed-in user, I want my name and a Logout button at the top right, so that I can identify the account in use and end the session.
15. As a signed-in user, I want my session to survive a page reload while the server cookie remains valid, so that I do not have to log in again unnecessarily.
16. As a signed-in user, I want the task workspace to verify my session when the app opens, so that an expired or invalid session does not expose authenticated views.
17. As a signed-in user, I want a protected API response indicating an expired session to return me to Login with an explanation, so that I know why I can no longer use the workspace.
18. As a signed-in user, I want successful logout to return me to Login, so that I can clearly see that I have left the workspace.
19. As a signed-in user, I want a logout network failure to leave the workspace available and show an error, so that the app does not claim the server session ended when it could not confirm that.
20. As a keyboard user, I want to switch tabs and submit authentication forms using keyboard-operable controls, so that I can use the authentication page without a pointer.
21. As a user who relies on assistive technology, I want labeled fields, clear status messages, and announced errors, so that I can understand and operate the authentication flow.
22. As a task manager user, I want the authentication page and signed-in controls to use the existing dark visual style and responsive layout, so that authentication feels like part of the task manager.

## Implementation Decisions

- Add one authentication page with Login and Register tabs; Login is selected initially.
- Keep the existing task workspace as the authenticated experience. Visitors without a valid session see the authentication page instead of task content.
- Use `POST /api/auth/register` with `{ name, email, password }` and `POST /api/auth/login` with `{ email, password }`.
- On successful registration, return to Login and show a success message. Do not automatically call Login or establish an authenticated frontend state after registration.
- Use `POST /api/auth/logout` to end the session.
- The login API sets an HttpOnly cookie with a one-hour lifetime. The frontend must send credentialed requests for authentication and protected task APIs; it must not read or store the auth token.
- Scope the login cookie to `/` so protected task routes receive it and logout clears the same cookie path.
- Restore a session by loading the protected task list when the app opens. A 401 means the visitor is unauthenticated and should see Login. Do not add a separate current-user endpoint as part of this feature.
- If the initial protected task-list verification fails for a reason other than 401, keep it retryable and do not interpret it as either authenticated or unauthenticated; it must not grant a successful session or expose the task workspace.
- The login response supplies the user's name. Keep only that non-secret display name in per-tab session storage so it remains visible after a page reload; clear it after logout or a protected-request 401.
- Show the user's name and a Logout button in the task workspace's top-right area.
- A 401 from a protected task request returns the app to Login and displays a session-expired message.
- On successful logout, return to Login. If the logout request fails, retain the authenticated workspace and display an error rather than showing a success-shaped logged-out state.
- Use required fields and native email-format validation. Do not impose a password minimum not present in the current API contract.
- Display authentication API error messages inline in an accessible alert. Show successful registration and logout/session feedback as status messages.
- Preserve the current task workspace's behavior and visual style; authentication should gate it rather than replace or redesign it.

## Testing Decisions

- Good tests exercise externally observable behavior through the rendered app and its accessible controls. They should not assert React internals or depend on a particular state-management implementation.
- Use the existing browser-level Playwright seam with mocked HTTP responses as the primary test boundary. This exercises the full frontend flow without requiring a live database or real account credentials.
- Test that an unauthenticated app load shows Login, and that a valid session allows the existing Tasks workspace to render.
- Test the register and login request methods, endpoint paths, and JSON payloads; verify successful registration returns to Login and does not enter the task workspace.
- Test invalid credentials and duplicate-email responses as accessible inline errors, and verify required fields and email format prevent invalid submissions.
- Test successful login displays the returned user's name and Logout control; reload the page with a valid mocked session and verify the authenticated experience is restored.
- Test successful logout returns to Login. Test logout failure leaves the workspace visible and announces the error.
- Test a protected task request returning 401 after login returns to Login and announces that the session expired.
- Re-run the existing task CRUD and task-listing browser tests to verify that adding authentication preserves the task workspace behavior when the mocked task API represents an authenticated session.
- Existing task CRUD and task-listing Playwright tests provide prior art for mocked HTTP, accessible assertions, and end-to-end verification of the rendered task workspace.

## Out of Scope

- Changes to the backend registration, login, logout, or task API behavior, except scoping the login cookie to `/` so it is sent to protected task routes and can be cleared by logout.
- A new current-user endpoint or changes to the authentication token format or lifetime.
- Password reset, forgot-password, email verification, multi-factor authentication, social login, or account-profile management.
- Remember-me controls, cross-tab session synchronization, or persistent storage of credentials or auth tokens.
- Changes to task ownership, task data modeling, or task CRUD/listing behavior beyond sending the existing session cookie and responding to authentication failures.
- New routes or a separate URL for Login and Register.

## Further Notes

- The backend currently returns the created user from registration without setting a login cookie. Login returns user data and sets the HttpOnly cookie; logout clears it.
- The backend's task routes are protected, and its CORS configuration allows credentialed requests from the frontend development origin.
- No separate domain glossary or ADRs were found. This spec uses the existing product terms Tasks, task workspace, Login, Register, and Logout.
- The project issue-tracker configuration and triage-label vocabulary were not available in the session, so this spec is saved locally and has not been published or labeled.
