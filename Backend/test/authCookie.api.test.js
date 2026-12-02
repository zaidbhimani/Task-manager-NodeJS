import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import app from "../src/app.js";
import pool from "../src/config/db.js";

let server;
let baseUrl;

before(async () => {
    server = app.listen(0);
    await once(server, "listening");
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    if (server) {
        server.close();
        await once(server, "close");
    }
    await pool.end();
});

test("login cookie covers protected task routes and logout clears the same path", async () => {
    const email = `auth-cookie-${Date.now()}@example.com`;
    try {
        const registerResponse = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Auth Cookie Test",
                email,
                password: "test-password",
            }),
        });
        assert.equal(registerResponse.status, 201);

        const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password: "test-password" }),
        });
        assert.equal(loginResponse.status, 200);

        const setCookie = loginResponse.headers.get("set-cookie");
        assert.ok(setCookie);
        assert.match(setCookie, /(?:^|;\s*)Path=\/(?:;|$)/);
        const cookie = setCookie.split(";")[0];

        const tasksResponse = await fetch(
            `${baseUrl}/tasks?page=1&offset=1`,
            { headers: { Cookie: cookie } },
        );
        assert.equal(tasksResponse.status, 200);

        const logoutResponse = await fetch(`${baseUrl}/api/auth/logout`, {
            method: "POST",
            headers: { Cookie: cookie },
        });
        assert.equal(logoutResponse.status, 200);
        assert.match(
            logoutResponse.headers.get("set-cookie") || "",
            /(?:^|;\s*)Path=\/(?:;|$)/,
        );
    } finally {
        await pool.query("DELETE FROM users WHERE email = $1", [email]);
    }
});
