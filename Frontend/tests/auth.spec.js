import { expect, test } from '@playwright/test'

const apiUrl = 'http://localhost:3000'
const corsHeaders = {
  'Access-Control-Allow-Origin': 'http://127.0.0.1:4173',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
}

async function respondJson(route, body, status = 200, extraHeaders = {}) {
  await route.fulfill({
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  })
}

async function respondToPreflight(route) {
  if (route.request().method() !== 'OPTIONS') {
    return false
  }
  await route.fulfill({ status: 204, headers: corsHeaders })
  return true
}

async function respondToTaskList(route, authenticated, {
  data = [],
  page = 1,
  totalCount = data.length,
  expire = false,
} = {}) {
  if (!authenticated || expire) {
    await respondJson(route, { success: false, message: 'Please login first' }, 401)
    return
  }
  await respondJson(route, {
    success: true,
    data,
    meta: { page, offset: 5, totalCount },
  })
}

test('gates the task workspace behind login and reports authentication errors', async ({ page }) => {
  let authenticated = false
  const loginRequests = []
  await page.route(`${apiUrl}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())

    if (await respondToPreflight(route)) {
      return
    }

    if (request.method() === 'GET' && url.pathname === '/tasks') {
      await respondToTaskList(route, authenticated)
      return
    }

    if (request.method() === 'POST' && url.pathname === '/api/auth/login') {
      const body = request.postDataJSON()
      loginRequests.push(body)
      if (body.password === 'wrong-password') {
        await respondJson(
          route,
          { success: false, message: 'Invalid email or password' },
          401,
        )
        return
      }
      authenticated = true
      await respondJson(
        route,
        {
          success: true,
          message: 'Login successful',
          data: { id: 1, name: 'Ada Lovelace' },
        },
        200,
        { 'Set-Cookie': 'token=mock-token; Path=/; HttpOnly; SameSite=Lax' },
      )
      return
    }

    await route.continue()
  })

  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveCount(0)

  await page.getByLabel('Email').fill('not-an-email')
  await page.getByLabel('Password').fill('some-password')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByLabel('Email')).toHaveJSProperty('validity.valid', false)
  expect(loginRequests).toHaveLength(0)

  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByLabel('Password').fill('wrong-password')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password')
  await expect(page.getByLabel('Email')).toHaveValue('ada@example.com')

  await page.getByLabel('Password').fill('correct-password')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('heading', { name: 'Tasks', exact: true })).toBeVisible()
  await expect(page.getByText('Ada Lovelace')).toBeVisible()
  expect(loginRequests).toEqual([
    { email: 'ada@example.com', password: 'wrong-password' },
    { email: 'ada@example.com', password: 'correct-password' },
  ])

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Tasks', exact: true })).toBeVisible()
  await expect(page.getByText('Ada Lovelace')).toBeVisible()
})

test('registers an account, then returns to login without signing in automatically', async ({ page }) => {
  let authenticated = false
  const registrationRequests = []
  const loginRequests = []
  await page.route(`${apiUrl}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())

    if (await respondToPreflight(route)) {
      return
    }

    if (request.method() === 'GET' && url.pathname === '/tasks') {
      await respondToTaskList(route, authenticated)
      return
    }

    if (request.method() === 'POST' && url.pathname === '/api/auth/register') {
      const body = request.postDataJSON()
      registrationRequests.push(body)
      if (body.email === 'taken@example.com') {
        await respondJson(
          route,
          { success: false, message: 'Email already registered' },
          409,
        )
        return
      }
      await respondJson(
        route,
        {
          success: true,
          message: 'User registered successfully',
          data: { id: 2, name: body.name, email: body.email },
        },
        201,
      )
      return
    }

    if (request.method() === 'POST' && url.pathname === '/api/auth/login') {
      loginRequests.push(request.postDataJSON())
      authenticated = true
      await respondJson(
        route,
        {
          success: true,
          data: { id: 2, name: 'Ada Lovelace', email: 'ada@example.com' },
        },
        200,
        { 'Set-Cookie': 'token=mock-token; Path=/; HttpOnly; SameSite=Lax' },
      )
      return
    }

    await route.continue()
  })

  await page.goto('/')
  await page.getByRole('tab', { name: 'Register' }).click()
  await page.getByLabel('Name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('not-an-email')
  await page.getByLabel('Password').fill('some-password')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByLabel('Email')).toHaveJSProperty('validity.valid', false)
  expect(registrationRequests).toHaveLength(0)

  await page.getByLabel('Email').fill('taken@example.com')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('alert')).toHaveText('Email already registered')

  await page.getByLabel('Email').fill('ada@example.com')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('status')).toHaveText(
    'Account created successfully. Please log in.',
  )
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  expect(registrationRequests).toEqual([
    { name: 'Ada Lovelace', email: 'taken@example.com', password: 'some-password' },
    { name: 'Ada Lovelace', email: 'ada@example.com', password: 'some-password' },
  ])
  expect(loginRequests).toHaveLength(0)

  await page.getByLabel('Password').fill('some-password')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('heading', { name: 'Tasks', exact: true })).toBeVisible()
  expect(loginRequests).toEqual([
    { email: 'ada@example.com', password: 'some-password' },
  ])
})

test('returns to login when a protected task request reports an expired session', async ({ page }) => {
  let authenticated = false
  let expireNextTaskRequest = false
  const tasks = Array.from({ length: 5 }, (_, index) => ({
    id: index + 1,
    title: `Task ${index + 1}`,
    completed: false,
    created_at: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
  }))

  await page.route(`${apiUrl}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())

    if (await respondToPreflight(route)) {
      return
    }

    if (request.method() === 'GET' && url.pathname === '/tasks') {
      if (!authenticated || expireNextTaskRequest) {
        expireNextTaskRequest = false
        await respondToTaskList(route, authenticated, { expire: true })
        return
      }

      const pageNumber = Number(url.searchParams.get('page'))
      await respondJson(route, {
        success: true,
        data: pageNumber === 1 ? tasks : tasks.slice(0, 0),
        meta: { page: pageNumber, offset: 5, totalCount: 10 },
      })
      return
    }

    if (request.method() === 'POST' && url.pathname === '/api/auth/login') {
      authenticated = true
      await respondJson(
        route,
        {
          success: true,
          data: { id: 3, name: 'Grace Hopper', email: 'grace@example.com' },
        },
        200,
        { 'Set-Cookie': 'token=mock-token; Path=/; HttpOnly; SameSite=Lax' },
      )
      return
    }

    await route.continue()
  })

  await page.goto('/')
  await page.getByLabel('Email').fill('grace@example.com')
  await page.getByLabel('Password').fill('some-password')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('row').filter({ hasText: 'Task 1' })).toBeVisible()

  expireNextTaskRequest = true
  await page.getByRole('button', { name: 'Page 2' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  await expect(page.getByRole('status')).toHaveText(
    'Your session has expired. Please log in again.',
  )
})

test('logs out successfully and preserves the workspace when logout fails', async ({ page }) => {
  let authenticated = false
  let releaseLogout
  let logoutCount = 0
  await page.route(`${apiUrl}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())

    if (await respondToPreflight(route)) {
      return
    }

    if (request.method() === 'GET' && url.pathname === '/tasks') {
      await respondToTaskList(route, authenticated)
      return
    }

    if (request.method() === 'POST' && url.pathname === '/api/auth/login') {
      authenticated = true
      await respondJson(
        route,
        {
          success: true,
          data: { id: 4, name: 'Katherine Johnson', email: 'kat@example.com' },
        },
        200,
        { 'Set-Cookie': 'token=mock-token; Path=/; HttpOnly; SameSite=Lax' },
      )
      return
    }

    if (request.method() === 'POST' && url.pathname === '/api/auth/logout') {
      logoutCount += 1
      if (logoutCount === 1) {
        await new Promise((resolve) => {
          releaseLogout = resolve
        })
        await respondJson(
          route,
          { success: false, message: 'Service unavailable' },
          503,
        )
        return
      }
      if (logoutCount === 2) {
        await respondJson(
          route,
          { success: false, message: 'Logout rejected' },
          401,
        )
        return
      }
      authenticated = false
      await respondJson(
        route,
        { success: true, message: 'Logged out successfully' },
        200,
        { 'Set-Cookie': 'token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' },
      )
      return
    }

    await route.continue()
  })

  await page.goto('/')
  await page.getByLabel('Email').fill('kat@example.com')
  await page.getByLabel('Password').fill('some-password')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible()
  await expect(page.getByText('Katherine Johnson')).toBeVisible()

  await page.getByRole('button', { name: 'Logout' }).click()
  const pendingLogout = page.getByRole('button', { name: 'Logging out…' })
  await expect(pendingLogout).toBeDisabled()
  expect(logoutCount).toBe(1)
  releaseLogout()

  await expect(page.getByRole('alert')).toHaveText('Service unavailable')
  await expect(page.getByRole('heading', { name: 'Tasks', exact: true })).toBeVisible()
  await expect(page.getByText('Katherine Johnson')).toBeVisible()

  await page.getByRole('button', { name: 'Logout' }).click()
  await expect(page.getByRole('alert')).toHaveText('Logout rejected')
  await expect(page.getByRole('heading', { name: 'Tasks', exact: true })).toBeVisible()
  await expect(page.getByText('Katherine Johnson')).toBeVisible()

  await page.getByRole('button', { name: 'Logout' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('You have been logged out.')
  expect(logoutCount).toBe(3)
})
